import { connectDB } from '@/lib/db';
import Review from '@/models/Review';
import Booking from '@/models/Booking';
import Hall from '@/models/Hall';
import { reviewSchema, replySchema } from '@/lib/validators';
import { fail, handleError, isObjectId, ok, parseBody, requireUser } from '@/lib/api';
import { recalcHallRating } from '@/lib/booking-service';

export const runtime = 'nodejs';

/** GET ?hallId= (public) | ?mine=1 (admin: reviews of own halls, super-admin: all, user: own). */
export async function GET(req: Request) {
  try {
    await connectDB();
    const url = new URL(req.url);
    const hallId = url.searchParams.get('hallId');
    if (hallId) {
      if (!isObjectId(hallId)) return fail('Invalid hall id', 422);
      const reviews = await Review.find({ hallId }).sort({ createdAt: -1 }).limit(100).populate('userId', 'name avatar').lean();
      return ok(reviews);
    }
    const auth = await requireUser();
    if ('error' in auth) return auth.error;
    const { user } = auth;
    const filter: Record<string, unknown> = {};
    if (user.role === 'user') filter.userId = user.id;
    else if (user.role === 'admin') filter.hallId = { $in: await Hall.find({ ownerId: user.id }).distinct('_id') };
    const reviews = await Review.find(filter)
      .sort({ createdAt: -1 })
      .limit(300)
      .populate('userId', 'name avatar')
      .populate('hallId', 'name slug')
      .lean();
    return ok(reviews);
  } catch (e) {
    return handleError(e);
  }
}

/** POST: customer reviews a COMPLETED booking (once). */
export async function POST(req: Request) {
  try {
    const auth = await requireUser(['user']);
    if ('error' in auth) return auth.error;
    const body = await parseBody(req, reviewSchema);
    if ('error' in body) return body.error;
    await connectDB();
    const booking = await Booking.findById(body.data.bookingId);
    if (!booking || String(booking.userId) !== auth.user.id) return fail('Booking not found', 404);
    if (booking.status !== 'completed') return fail('You can review a hall only after your event is completed', 403);
    if (await Review.exists({ bookingId: booking._id })) return fail('You have already reviewed this booking', 409);
    const review = await Review.create({
      userId: auth.user.id,
      hallId: booking.hallId,
      bookingId: booking._id,
      rating: body.data.rating,
      comment: body.data.comment,
    });
    await recalcHallRating(booking.hallId);
    return ok(review.toObject(), 201);
  } catch (e) {
    return handleError(e);
  }
}

/** PATCH: hall owner (or super admin) replies to a review. */
export async function PATCH(req: Request) {
  try {
    const auth = await requireUser(['admin', 'super-admin']);
    if ('error' in auth) return auth.error;
    const body = await parseBody(req, replySchema);
    if ('error' in body) return body.error;
    await connectDB();
    const review = await Review.findById(body.data.reviewId);
    if (!review) return fail('Review not found', 404);
    const hall = await Hall.findById(review.hallId).lean();
    if (!hall) return fail('Hall not found', 404);
    if (auth.user.role === 'admin' && String(hall.ownerId) !== auth.user.id) return fail('You can only reply to reviews of your own halls', 403);
    review.adminReply = body.data.adminReply;
    await review.save();
    return ok(review.toObject());
  } catch (e) {
    return handleError(e);
  }
}
