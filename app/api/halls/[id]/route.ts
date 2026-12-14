import { connectDB } from '@/lib/db';
import Hall from '@/models/Hall';
import Booking from '@/models/Booking';
import Waitlist from '@/models/Waitlist';
import Review from '@/models/Review';
import { hallSchema } from '@/lib/validators';
import { fail, handleError, isObjectId, ok, parseBody, requireUser } from '@/lib/api';
import { getSessionUser } from '@/lib/auth';

export const runtime = 'nodejs';
type Ctx = { params: { id: string } };

async function findByIdOrSlug(id: string) {
  return isObjectId(id) ? Hall.findById(id) : Hall.findOne({ slug: id });
}

export async function GET(_req: Request, { params }: Ctx) {
  try {
    await connectDB();
    const hall = await (isObjectId(params.id) ? Hall.findById(params.id) : Hall.findOne({ slug: params.id })).lean();
    if (!hall) return fail('Hall not found', 404);
    if (!hall.isActive) {
      const user = await getSessionUser();
      const canSee = user && (user.role === 'super-admin' || String(hall.ownerId) === user.id);
      if (!canSee) return fail('Hall not found', 404);
    }
    return ok(hall);
  } catch (e) {
    return handleError(e);
  }
}

export async function PUT(req: Request, { params }: Ctx) {
  try {
    const auth = await requireUser(['admin', 'super-admin']);
    if ('error' in auth) return auth.error;
    const body = await parseBody(req, hallSchema);
    if ('error' in body) return body.error;
    await connectDB();
    const hall = await findByIdOrSlug(params.id);
    if (!hall) return fail('Hall not found', 404);
    if (auth.user.role === 'admin' && String(hall.ownerId) !== auth.user.id) return fail('You can only edit your own halls', 403);
    hall.set(body.data);
    await hall.save();
    return ok(hall.toObject());
  } catch (e) {
    return handleError(e);
  }
}

/** PATCH: quick toggle of availability (isActive). */
export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const auth = await requireUser(['admin', 'super-admin']);
    if ('error' in auth) return auth.error;
    const json = (await req.json().catch(() => ({}))) as { isActive?: boolean };
    if (typeof json.isActive !== 'boolean') return fail('isActive must be true or false', 422);
    await connectDB();
    const hall = await findByIdOrSlug(params.id);
    if (!hall) return fail('Hall not found', 404);
    if (auth.user.role === 'admin' && String(hall.ownerId) !== auth.user.id) return fail('You can only edit your own halls', 403);
    hall.isActive = json.isActive;
    await hall.save();
    return ok(hall.toObject());
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const auth = await requireUser(['admin', 'super-admin']);
    if ('error' in auth) return auth.error;
    await connectDB();
    const hall = await findByIdOrSlug(params.id);
    if (!hall) return fail('Hall not found', 404);
    if (auth.user.role === 'admin' && String(hall.ownerId) !== auth.user.id) return fail('You can only delete your own halls', 403);
    const active = await Booking.countDocuments({ hallId: hall._id, status: { $in: ['pending', 'approved'] }, endDate: { $gte: new Date() } });
    if (active > 0) return fail('This hall has upcoming bookings. Cancel or complete them first, or mark the hall unavailable.', 409);
    await Promise.all([
      Waitlist.deleteMany({ hallId: hall._id }),
      Review.deleteMany({ hallId: hall._id }),
      hall.deleteOne(),
    ]);
    return ok({ deleted: true });
  } catch (e) {
    return handleError(e);
  }
}
