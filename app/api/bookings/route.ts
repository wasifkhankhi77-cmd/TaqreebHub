import { connectDB } from '@/lib/db';
import Booking from '@/models/Booking';
import Hall from '@/models/Hall';
import User from '@/models/User';
import { bookingSchema } from '@/lib/validators';
import { fail, handleError, ok, parseBody, requireUser } from '@/lib/api';
import { calculatePrice, advanceAmount } from '@/lib/pricing';
import { autoCompleteBookings, ensureInvoice, findConflict, getActiveRules, getSettings } from '@/lib/booking-service';
import { generateBookingId, startOfDay } from '@/lib/utils';
import { sendBookingConfirmation } from '@/lib/email';

export const runtime = 'nodejs';

/** GET /api/bookings : user → own, admin → bookings of own halls, super-admin → all. Optional ?status= & ?hallId= */
export async function GET(req: Request) {
  try {
    const auth = await requireUser();
    if ('error' in auth) return auth.error;
    const { user } = auth;
    await autoCompleteBookings();
    const url = new URL(req.url);
    const filter: Record<string, unknown> = {};
    const status = url.searchParams.get('status');
    if (status) filter.status = status;
    const hallId = url.searchParams.get('hallId');
    if (hallId) filter.hallId = hallId;

    if (user.role === 'user') filter.userId = user.id;
    else if (user.role === 'admin') {
      const ids = await Hall.find({ ownerId: user.id }).distinct('_id');
      filter.hallId = hallId ? { $in: ids.filter((i) => String(i) === hallId) } : { $in: ids };
    }

    const bookings = await Booking.find(filter)
      .sort({ createdAt: -1 })
      .limit(500)
      .populate('hallId', 'name slug city images ownerId')
      .populate('userId', 'name email phone')
      .lean();
    return ok(bookings);
  } catch (e) {
    return handleError(e);
  }
}

/** POST /api/bookings : create a booking (customers). Server recalculates the price and checks conflicts. */
export async function POST(req: Request) {
  try {
    const auth = await requireUser(['user']);
    if ('error' in auth) return auth.error;
    const body = await parseBody(req, bookingSchema);
    if ('error' in body) return body.error;
    const d = body.data;
    await connectDB();

    const hall = await Hall.findById(d.hallId).lean();
    if (!hall || !hall.isActive) return fail('This hall is not available for booking', 404);

    const start = startOfDay(new Date(d.startDate));
    const end = startOfDay(new Date(d.endDate));
    if (start < startOfDay(new Date())) return fail('You cannot book a date in the past', 422);
    if (!hall.eventTypes.includes(d.eventType)) return fail(`This hall does not host ${d.eventType} events`, 422);
    if (d.guestCount < hall.capacityMin || d.guestCount > hall.capacityMax)
      return fail(`Guest count must be between ${hall.capacityMin} and ${hall.capacityMax} for this hall`, 422);

    const conflict = await findConflict(hall._id, start, end);
    if (conflict) return fail('Sorry, this hall is already booked for those dates. You can join the waitlist.', 409, { code: 'CONFLICT' });

    const [rules, settings] = await Promise.all([getActiveRules(), getSettings()]);
    const price = calculatePrice({ basePrice: hall.basePrice, startDate: start, endDate: end, rules });

    const booking = await Booking.create({
      bookingId: generateBookingId(),
      userId: auth.user.id,
      hallId: hall._id,
      startDate: start,
      endDate: end,
      eventType: d.eventType,
      guestCount: d.guestCount,
      specialRequests: d.specialRequests || '',
      basePrice: price.subtotal,
      finalPrice: price.finalPrice,
      priceBreakdown: {
        base: price.subtotal,
        surcharges: price.surcharges,
        discount: price.discount,
        discounts: price.discounts,
        days: price.days,
      },
      advancePaid: advanceAmount(price.finalPrice, settings.advancePercent),
      status: settings.autoApprove ? 'approved' : 'pending',
    });
    if (booking.status === 'approved') await ensureInvoice(booking);

    const user = await User.findById(auth.user.id).lean();
    if (user) {
      void sendBookingConfirmation({
        to: user.email,
        name: user.name,
        bookingId: booking.bookingId,
        hallName: hall.name,
        startDate: start,
        endDate: end,
        eventType: d.eventType,
        guestCount: d.guestCount,
        finalPrice: price.finalPrice,
        advancePaid: booking.advancePaid,
      });
    }
    return ok(booking.toObject(), 201);
  } catch (e) {
    return handleError(e);
  }
}
