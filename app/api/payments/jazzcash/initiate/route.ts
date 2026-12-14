import { connectDB } from '@/lib/db';
import Booking from '@/models/Booking';
import { paymentInitSchema } from '@/lib/validators';
import { fail, handleError, ok, parseBody, requireUser } from '@/lib/api';
import { buildPaymentRequest, getJazzCashConfig, isDemoMode, newTxnRef } from '@/lib/jazzcash';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** POST { bookingId } → starts an advance payment. Returns the JazzCash form to submit, or a demo-mode flag. */
export async function POST(req: Request) {
  try {
    const auth = await requireUser(['user']);
    if ('error' in auth) return auth.error;
    const parsed = await parseBody(req, paymentInitSchema);
    if ('error' in parsed) return parsed.error;

    await connectDB();
    const booking = await Booking.findById(parsed.data.bookingId);
    if (!booking || String(booking.userId) !== auth.user.id) return fail('Booking not found', 404);
    if (booking.status !== 'pending' && booking.status !== 'approved') return fail('Payment is only available for pending or approved bookings', 409);
    if (booking.paymentStatus === 'paid') return fail('The advance for this booking is already paid', 409);
    if (!(booking.advancePaid > 0)) return fail('No advance amount is due for this booking', 409);

    const cfg = getJazzCashConfig();
    const demo = isDemoMode();
    if (!cfg.configured && !demo) return fail('Online payment is not set up yet. Please pay the hall directly.', 503);

    const txnRef = newTxnRef();
    booking.paymentStatus = 'pending';
    booking.paymentMethod = cfg.configured ? 'jazzcash' : 'demo';
    booking.paymentRef = txnRef;
    await booking.save();

    if (!cfg.configured) {
      return ok({ mode: 'demo' as const, bookingId: String(booking._id), amount: booking.advancePaid, txnRef });
    }
    const { action, fields } = buildPaymentRequest({
      txnRef,
      amountPkr: booking.advancePaid,
      bookingId: booking.bookingId,
      description: `Advance for ${booking.bookingId}`,
    });
    return ok({ mode: 'jazzcash' as const, action, fields, amount: booking.advancePaid, txnRef });
  } catch (err) {
    return handleError(err);
  }
}
