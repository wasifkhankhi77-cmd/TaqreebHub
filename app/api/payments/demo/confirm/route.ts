import { connectDB } from '@/lib/db';
import Booking from '@/models/Booking';
import { demoPaymentSchema } from '@/lib/validators';
import { fail, handleError, ok, parseBody, requireUser } from '@/lib/api';
import { isDemoMode } from '@/lib/jazzcash';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** DEMO MODE ONLY (JAZZCASH_DEMO=true and no real credentials): simulate the result of a payment for presentations. */
export async function POST(req: Request) {
  try {
    if (!isDemoMode()) return fail('Demo payments are disabled', 403);
    const auth = await requireUser(['user']);
    if ('error' in auth) return auth.error;
    const parsed = await parseBody(req, demoPaymentSchema);
    if ('error' in parsed) return parsed.error;

    await connectDB();
    const booking = await Booking.findById(parsed.data.bookingId);
    if (!booking || String(booking.userId) !== auth.user.id) return fail('Booking not found', 404);
    if (booking.paymentStatus !== 'pending' || booking.paymentMethod !== 'demo') return fail('No demo payment is waiting for this booking', 409);

    if (parsed.data.result === 'success') {
      booking.paymentStatus = 'paid';
      booking.paidAmount = booking.advancePaid;
      booking.paidAt = new Date();
    } else {
      booking.paymentStatus = 'failed';
    }
    await booking.save();
    return ok({ paymentStatus: booking.paymentStatus });
  } catch (err) {
    return handleError(err);
  }
}
