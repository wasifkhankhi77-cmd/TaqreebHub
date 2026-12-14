import { connectDB } from '@/lib/db';
import Waitlist from '@/models/Waitlist';
import Hall from '@/models/Hall';
import { waitlistSchema } from '@/lib/validators';
import { fail, handleError, isObjectId, ok, parseBody, requireUser } from '@/lib/api';
import { findConflict, renumberWaitlist } from '@/lib/booking-service';
import { startOfDay } from '@/lib/utils';

export const runtime = 'nodejs';

/** GET: user → own entries, admin → entries for own halls, super-admin → all. */
export async function GET() {
  try {
    const auth = await requireUser();
    if ('error' in auth) return auth.error;
    const { user } = auth;
    const filter: Record<string, unknown> = {};
    if (user.role === 'user') filter.userId = user.id;
    else if (user.role === 'admin') filter.hallId = { $in: await Hall.find({ ownerId: user.id }).distinct('_id') };
    const items = await Waitlist.find(filter)
      .sort({ status: 1, position: 1, createdAt: -1 })
      .limit(300)
      .populate('hallId', 'name slug city images')
      .populate('userId', 'name email phone')
      .lean();
    return ok(items);
  } catch (e) {
    return handleError(e);
  }
}

/** POST: join the waitlist (only allowed when the dates are actually taken). */
export async function POST(req: Request) {
  try {
    const auth = await requireUser(['user']);
    if ('error' in auth) return auth.error;
    const body = await parseBody(req, waitlistSchema);
    if ('error' in body) return body.error;
    const d = body.data;
    await connectDB();
    const hall = await Hall.findById(d.hallId).lean();
    if (!hall || !hall.isActive) return fail('Hall not found', 404);

    const start = startOfDay(new Date(d.startDate));
    const end = startOfDay(new Date(d.endDate));
    if (start < startOfDay(new Date())) return fail('You cannot join the waitlist for a past date', 422);

    const conflict = await findConflict(hall._id, start, end);
    if (!conflict) return fail('These dates are free. You can book the hall directly.', 409, { code: 'AVAILABLE' });

    const dup = await Waitlist.findOne({
      userId: auth.user.id,
      hallId: hall._id,
      status: 'waiting',
      startDate: { $lte: end },
      endDate: { $gte: start },
    });
    if (dup) return fail('You are already on the waitlist for these dates', 409);

    const count = await Waitlist.countDocuments({ hallId: hall._id, status: 'waiting' });
    const entry = await Waitlist.create({
      userId: auth.user.id,
      hallId: hall._id,
      startDate: start,
      endDate: end,
      eventType: d.eventType,
      guestCount: d.guestCount,
      position: count + 1,
      status: 'waiting',
    });
    return ok(entry.toObject(), 201);
  } catch (e) {
    return handleError(e);
  }
}

/** DELETE ?id= : leave the waitlist. */
export async function DELETE(req: Request) {
  try {
    const auth = await requireUser();
    if ('error' in auth) return auth.error;
    const id = new URL(req.url).searchParams.get('id');
    if (!isObjectId(id)) return fail('Invalid id', 422);
    await connectDB();
    const entry = await Waitlist.findById(id);
    if (!entry) return fail('Entry not found', 404);
    if (auth.user.role === 'user' && String(entry.userId) !== auth.user.id) return fail('Not allowed', 403);
    if (auth.user.role === 'admin') {
      const hall = await Hall.findById(entry.hallId).lean();
      if (!hall || String(hall.ownerId) !== auth.user.id) return fail('Not allowed', 403);
    }
    await entry.deleteOne();
    await renumberWaitlist(entry.hallId);
    return ok({ deleted: true });
  } catch (e) {
    return handleError(e);
  }
}
