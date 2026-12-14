import 'server-only';
import { Types } from 'mongoose';
import Booking from '@/models/Booking';
import Waitlist from '@/models/Waitlist';
import Hall from '@/models/Hall';
import User from '@/models/User';
import Review from '@/models/Review';
import Setting from '@/models/Setting';
import PricingRule from '@/models/PricingRule';
import Invoice from '@/models/Invoice';
import { sendWaitlistPromotion } from '@/lib/email';
import { generateInvoiceNumber, startOfDay } from '@/lib/utils';
import type { PricingRuleLike } from '@/lib/pricing';

/** Statuses that block a hall's calendar. */
export const BLOCKING_STATUSES = ['pending', 'approved'] as const;

function dayRange(start: Date | string, end: Date | string) {
  const s = startOfDay(new Date(start));
  const e = new Date(end);
  e.setHours(23, 59, 59, 999);
  return { s, e };
}

/** Returns the conflicting booking (if any) for a hall and date range. */
export async function findConflict(hallId: string | Types.ObjectId, start: Date | string, end: Date | string, excludeId?: string) {
  const { s, e } = dayRange(start, end);
  const q: Record<string, unknown> = {
    hallId,
    status: { $in: BLOCKING_STATUSES },
    startDate: { $lte: e },
    endDate: { $gte: s },
  };
  if (excludeId) q._id = { $ne: excludeId };
  return Booking.findOne(q).lean();
}

/** Hall ids that are NOT free on the given range (used by the search filter). */
export async function bookedHallIds(start: Date | string, end: Date | string): Promise<string[]> {
  const { s, e } = dayRange(start, end);
  const ids = await Booking.distinct('hallId', {
    status: { $in: BLOCKING_STATUSES },
    startDate: { $lte: e },
    endDate: { $gte: s },
  });
  return ids.map(String);
}

export async function getSettings() {
  let s = await Setting.findOne({ key: 'platform' }).lean();
  if (!s) {
    const created = await Setting.create({ key: 'platform' });
    s = created.toObject();
  }
  return s;
}

export async function getActiveRules(): Promise<PricingRuleLike[]> {
  const rules = await PricingRule.find({ isActive: true }).lean();
  return rules.map((r) => ({
    name: r.name,
    type: r.type,
    adjustment: r.adjustment,
    isActive: r.isActive,
    condition: {
      months: r.condition?.months ?? [],
      days: r.condition?.days ?? [],
      daysBefore: r.condition?.daysBefore ?? 0,
    },
  }));
}

/** Recompute avgRating/totalReviews for a hall. */
export async function recalcHallRating(hallId: string | Types.ObjectId) {
  const agg = await Review.aggregate([
    { $match: { hallId: new Types.ObjectId(String(hallId)) } },
    { $group: { _id: '$hallId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const avg = agg[0] ? Math.round(agg[0].avg * 10) / 10 : 0;
  const count = agg[0]?.count ?? 0;
  await Hall.updateOne({ _id: hallId }, { avgRating: avg, totalReviews: count });
}

/** Re-number positions of the waiting list for a hall (oldest first). */
export async function renumberWaitlist(hallId: string | Types.ObjectId) {
  const waiting = await Waitlist.find({ hallId, status: 'waiting' }).sort({ createdAt: 1 });
  let i = 1;
  for (const w of waiting) {
    if (w.position !== i) {
      w.position = i;
      await w.save();
    }
    i++;
  }
}

/**
 * Called whenever a booking is cancelled / rejected: its dates are free again.
 * The first waiting person whose dates are now fully free is promoted and emailed.
 */
export async function promoteWaitlist(hallId: string | Types.ObjectId): Promise<number> {
  const hall = await Hall.findById(hallId).lean();
  if (!hall) return 0;
  const waiting = await Waitlist.find({ hallId, status: 'waiting' }).sort({ createdAt: 1 });
  let promoted = 0;
  for (const w of waiting) {
    const conflict = await findConflict(hallId, w.startDate, w.endDate);
    if (conflict) continue;
    // Stale entries (dates already in the past) expire instead
    if (new Date(w.endDate) < new Date()) {
      w.status = 'expired';
      await w.save();
      continue;
    }
    w.status = 'promoted';
    await w.save();
    promoted++;
    const user = await User.findById(w.userId).lean();
    if (user) {
      void sendWaitlistPromotion({
        to: user.email,
        name: user.name,
        hallName: hall.name,
        hallSlug: hall.slug,
        startDate: w.startDate,
        endDate: w.endDate,
      });
    }
    break; // one promotion per freed slot, strictly first-come-first-served
  }
  await renumberWaitlist(hallId);
  return promoted;
}

/** Create the invoice for a booking if missing (called when a booking is approved). */
export async function ensureInvoice(booking: {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  hallId: Types.ObjectId;
  finalPrice: number;
}) {
  const existing = await Invoice.findOne({ bookingId: booking._id });
  if (existing) return existing;
  return Invoice.create({
    invoiceNumber: generateInvoiceNumber(),
    bookingId: booking._id,
    userId: booking.userId,
    hallId: booking.hallId,
    amount: booking.finalPrice,
    status: 'unpaid',
    pdfUrl: '',
  });
}

/** Mark finished events as completed. Called lazily from listings. */
export async function autoCompleteBookings() {
  await Booking.updateMany({ status: 'approved', endDate: { $lt: startOfDay(new Date()) } }, { status: 'completed' });
}
