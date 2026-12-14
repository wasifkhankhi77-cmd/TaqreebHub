import { connectDB } from '@/lib/db';
import Booking from '@/models/Booking';
import Hall from '@/models/Hall';
import User from '@/models/User';
import { bookingStatusSchema } from '@/lib/validators';
import { fail, handleError, isObjectId, ok, parseBody, requireUser } from '@/lib/api';
import { ensureInvoice, findConflict, promoteWaitlist } from '@/lib/booking-service';
import { sendBookingStatusEmail } from '@/lib/email';

export const runtime = 'nodejs';
type Ctx = { params: { id: string } };

async function load(id: string, user: { id: string; role: string }) {
  if (!isObjectId(id)) return { error: fail('Booking not found', 404) } as const;
  const booking = await Booking.findById(id);
  if (!booking) return { error: fail('Booking not found', 404) } as const;
  const hall = await Hall.findById(booking.hallId).lean();
  if (!hall) return { error: fail('Hall not found', 404) } as const;
  const isOwner = String(hall.ownerId) === user.id;
  const isCustomer = String(booking.userId) === user.id;
  const allowed = user.role === 'super-admin' || (user.role === 'admin' && isOwner) || (user.role === 'user' && isCustomer);
  if (!allowed) return { error: fail('You do not have access to this booking', 403) } as const;
  return { booking, hall, isCustomer } as const;
}

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const auth = await requireUser();
    if ('error' in auth) return auth.error;
    await connectDB();
    const r = await load(params.id, auth.user);
    if ('error' in r) return r.error;
    const populated = await Booking.findById(r.booking._id)
      .populate('hallId', 'name slug city images address')
      .populate('userId', 'name email phone')
      .lean();
    return ok(populated);
  } catch (e) {
    return handleError(e);
  }
}

/**
 * PATCH /api/bookings/:id  { status, rejectionReason? }
 *  - admin / super-admin: approve | reject | complete | cancel
 *  - customer: cancel only (their own pending/approved booking)
 */
export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const auth = await requireUser();
    if ('error' in auth) return auth.error;
    const body = await parseBody(req, bookingStatusSchema);
    if ('error' in body) return body.error;
    await connectDB();
    const r = await load(params.id, auth.user);
    if ('error' in r) return r.error;
    const { booking, hall } = r;
    const next = body.data.status;
    const prev = booking.status;

    if (auth.user.role === 'user' && next !== 'cancelled') return fail('Customers can only cancel their bookings', 403);
    if (['rejected', 'cancelled', 'completed'].includes(prev)) return fail(`This booking is already ${prev}`, 409);
    if (next === 'approved' && prev !== 'pending') return fail('Only pending bookings can be approved', 409);
    if (next === 'rejected' && prev !== 'pending') return fail('Only pending bookings can be rejected', 409);
    if (next === 'completed' && prev !== 'approved') return fail('Only approved bookings can be completed', 409);

    if (next === 'approved') {
      // Re-check conflicts against other blocking bookings before confirming
      const conflict = await findConflict(booking.hallId, booking.startDate, booking.endDate, String(booking._id));
      if (conflict) return fail('Another booking now overlaps these dates', 409);
    }

    booking.status = next;
    booking.rejectionReason = next === 'rejected' ? body.data.rejectionReason ?? '' : '';
    await booking.save();

    if (next === 'approved') await ensureInvoice(booking);
    // Dates are free again → promote the first person on the waitlist
    if (next === 'cancelled' || next === 'rejected') await promoteWaitlist(booking.hallId);

    const customer = await User.findById(booking.userId).lean();
    if (customer) {
      void sendBookingStatusEmail({
        to: customer.email,
        name: customer.name,
        bookingId: booking.bookingId,
        hallName: hall.name,
        startDate: booking.startDate,
        endDate: booking.endDate,
        eventType: booking.eventType,
        guestCount: booking.guestCount,
        finalPrice: booking.finalPrice,
        status: next,
        reason: booking.rejectionReason || undefined,
      });
    }
    return ok(booking.toObject());
  } catch (e) {
    return handleError(e);
  }
}

/** DELETE = cancel (kept for REST completeness). */
export async function DELETE(req: Request, ctx: Ctx) {
  const patched = new Request(req.url, {
    method: 'PATCH',
    headers: req.headers,
    body: JSON.stringify({ status: 'cancelled' }),
  });
  return PATCH(patched, ctx);
}
