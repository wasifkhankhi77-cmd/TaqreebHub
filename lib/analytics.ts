import 'server-only';
import { Types } from 'mongoose';
import { subMonths, startOfMonth, format } from 'date-fns';
import { connectDB } from '@/lib/db';
import Booking from '@/models/Booking';
import Hall from '@/models/Hall';
import User from '@/models/User';
import Waitlist from '@/models/Waitlist';
import { autoCompleteBookings } from '@/lib/booking-service';

export interface AnalyticsData {
  totals: { bookings: number; revenue: number; customers: number; halls: number; pending: number; waitlist: number };
  revenueByMonth: { month: string; revenue: number; bookings: number }[];
  popularHalls: { name: string; bookings: number; revenue: number }[];
  statusBreakdown: { status: string; count: number }[];
  occupancyRate: number;
  pricingImpact: { month: string; base: number; final: number; impact: number }[];
  pricingImpactTotal: { base: number; final: number; diff: number; percent: number };
  recent: {
    _id: string;
    bookingId: string;
    hallName: string;
    customer: string;
    startDate: string;
    endDate: string;
    finalPrice: number;
    status: string;
  }[];
  admins?: { total: number; banned: number };
}

/** Revenue counts approved + completed bookings. Admins get only their own halls' data. */
export async function getAnalytics(scope: { role: 'admin' | 'super-admin'; userId: string }): Promise<AnalyticsData> {
  await connectDB();
  await autoCompleteBookings();

  const hallFilter = scope.role === 'admin' ? { ownerId: new Types.ObjectId(scope.userId) } : {};
  const halls = await Hall.find(hallFilter).select('_id name').lean();
  const hallIds = halls.map((h) => h._id);
  const bookingMatch = { hallId: { $in: hallIds } };
  const paid = { ...bookingMatch, status: { $in: ['approved', 'completed'] } };

  const since = startOfMonth(subMonths(new Date(), 5));

  const [totalBookings, revenueAgg, customers, pending, waitlist, monthly, popular, statuses, recent, occupied] = await Promise.all([
    Booking.countDocuments(bookingMatch),
    Booking.aggregate([{ $match: paid }, { $group: { _id: null, revenue: { $sum: '$finalPrice' }, base: { $sum: '$basePrice' } } }]),
    Booking.distinct('userId', bookingMatch),
    Booking.countDocuments({ ...bookingMatch, status: 'pending' }),
    Waitlist.countDocuments({ hallId: { $in: hallIds }, status: 'waiting' }),
    Booking.aggregate([
      { $match: { ...paid, startDate: { $gte: since } } },
      {
        $group: {
          _id: { y: { $year: '$startDate' }, m: { $month: '$startDate' } },
          revenue: { $sum: '$finalPrice' },
          base: { $sum: '$basePrice' },
          bookings: { $sum: 1 },
        },
      },
    ]),
    Booking.aggregate([
      { $match: paid },
      { $group: { _id: '$hallId', bookings: { $sum: 1 }, revenue: { $sum: '$finalPrice' } } },
      { $sort: { bookings: -1, revenue: -1 } },
      { $limit: 6 },
    ]),
    Booking.aggregate([{ $match: bookingMatch }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Booking.find(bookingMatch).sort({ createdAt: -1 }).limit(6).populate('hallId', 'name').populate('userId', 'name').lean(),
    // booked days in the next 30 days → occupancy
    Booking.find({
      ...paid,
      endDate: { $gte: new Date() },
      startDate: { $lte: new Date(Date.now() + 30 * 86_400_000) },
    })
      .select('startDate endDate')
      .lean(),
  ]);

  // Last 6 months, zero-filled
  const months: { key: string; label: string }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = subMonths(new Date(), i);
    months.push({ key: `${d.getFullYear()}-${d.getMonth() + 1}`, label: format(d, 'MMM') });
  }
  const mMap = new Map(monthly.map((m) => [`${m._id.y}-${m._id.m}`, m]));
  const revenueByMonth = months.map((m) => ({
    month: m.label,
    revenue: mMap.get(m.key)?.revenue ?? 0,
    bookings: mMap.get(m.key)?.bookings ?? 0,
  }));
  const pricingImpact = months.map((m) => {
    const x = mMap.get(m.key);
    const base = x?.base ?? 0;
    const final = x?.revenue ?? 0;
    return { month: m.label, base, final, impact: final - base };
  });

  const nameById = new Map(halls.map((h) => [String(h._id), h.name]));
  const popularHalls = popular.map((p) => ({ name: nameById.get(String(p._id)) ?? 'Hall', bookings: p.bookings, revenue: p.revenue }));

  // Occupancy = booked hall-days / (halls × 30) over the next 30 days
  const windowStart = new Date();
  windowStart.setHours(0, 0, 0, 0);
  const windowEnd = new Date(windowStart.getTime() + 30 * 86_400_000);
  let bookedDays = 0;
  for (const b of occupied) {
    const s = Math.max(new Date(b.startDate).getTime(), windowStart.getTime());
    const e = Math.min(new Date(b.endDate).getTime(), windowEnd.getTime());
    if (e >= s) bookedDays += Math.round((e - s) / 86_400_000) + 1;
  }
  const occupancyRate = halls.length ? Math.min(100, Math.round((bookedDays / (halls.length * 30)) * 100)) : 0;

  const totalBase = revenueAgg[0]?.base ?? 0;
  const totalFinal = revenueAgg[0]?.revenue ?? 0;

  const data: AnalyticsData = {
    totals: { bookings: totalBookings, revenue: totalFinal, customers: customers.length, halls: halls.length, pending, waitlist },
    revenueByMonth,
    popularHalls,
    statusBreakdown: statuses.map((s) => ({ status: s._id as string, count: s.count as number })),
    occupancyRate,
    pricingImpact,
    pricingImpactTotal: {
      base: totalBase,
      final: totalFinal,
      diff: totalFinal - totalBase,
      percent: totalBase ? Math.round(((totalFinal - totalBase) / totalBase) * 1000) / 10 : 0,
    },
    recent: recent.map((r) => ({
      _id: String(r._id),
      bookingId: r.bookingId,
      hallName: (r.hallId as unknown as { name?: string })?.name ?? '—',
      customer: (r.userId as unknown as { name?: string })?.name ?? '—',
      startDate: new Date(r.startDate).toISOString(),
      endDate: new Date(r.endDate).toISOString(),
      finalPrice: r.finalPrice,
      status: r.status,
    })),
  };

  if (scope.role === 'super-admin') {
    const [total, banned] = await Promise.all([User.countDocuments({ role: 'admin' }), User.countDocuments({ role: 'admin', isBanned: true })]);
    data.admins = { total, banned };
  }
  return data;
}
