import Link from 'next/link';
import { Building2, CalendarCheck, Clock, Gauge, Hourglass, TrendingUp, Users, Wallet } from 'lucide-react';
import type { AnalyticsData } from '@/lib/analytics';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { PopularHallsChart, PricingImpactChart, RevenueChart, StatusPieChart } from '@/components/dashboard/RevenueChart';
import { Card, CardHeader } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/badge';
import { compactPKR, formatDate, formatPKR } from '@/lib/utils';

/** Full analytics layout shared by the Admin and Super Admin dashboards. */
export function AnalyticsView({ data, bookingsHref }: { data: AnalyticsData; bookingsHref: string }) {
  const { totals, pricingImpactTotal: pi } = data;
  return (
    <>
      <section aria-label="Summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label="Revenue" value={compactPKR(totals.revenue)} icon={Wallet} note={formatPKR(totals.revenue)} tone="success" />
        <StatsCard label="Total bookings" value={totals.bookings} icon={CalendarCheck} note={`${totals.pending} pending`} tone={totals.pending ? 'warning' : 'neutral'} />
        <StatsCard label="Customers" value={totals.customers} icon={Users} note="Unique bookers" tone="mauve" />
        <StatsCard label="Occupancy (30 days)" value={`${data.occupancyRate}%`} icon={Gauge} note={`${totals.halls} halls`} tone="mauve" />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Revenue" subtitle="Last 6 months" />
          <RevenueChart data={data.revenueByMonth} />
        </Card>
        <Card>
          <CardHeader title="Booking status" subtitle="All time" />
          <StatusPieChart data={data.statusBreakdown} />
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Popular halls" subtitle="Most booked" />
          {data.popularHalls.length ? <PopularHallsChart data={data.popularHalls} /> : <p className="py-16 text-center text-sm text-muted">No bookings yet.</p>}
        </Card>
        <Card className="flex flex-col gap-4">
          <CardHeader title="Pricing impact" subtitle="Dynamic pricing vs. base" className="mb-0" />
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-sand text-mauve">
              <TrendingUp className="h-5 w-5" />
            </span>
            <div className="flex flex-col">
              <span className="font-serif text-3xl leading-none">
                {pi.diff >= 0 ? '+' : ''}
                {compactPKR(Math.abs(pi.diff)).replace('Rs ', pi.diff < 0 ? '−Rs ' : 'Rs ')}
              </span>
              <span className="text-xs font-semibold text-muted">
                {pi.percent >= 0 ? '+' : ''}
                {pi.percent}% versus base prices
              </span>
            </div>
          </div>
          <PricingImpactChart data={data.pricingImpact} />
        </Card>
      </section>

      <Card>
        <CardHeader
          title="Recent bookings"
          action={
            <Link href={bookingsHref} className="text-sm font-bold text-mauve-deep hover:underline">
              View all
            </Link>
          }
        />
        {data.recent.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No bookings yet.</p>
        ) : (
          <div className="-mx-2 overflow-x-auto px-2">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="text-start text-xs font-extrabold uppercase tracking-wider text-muted">
                  <th className="pb-3 text-start">Booking</th>
                  <th className="pb-3 text-start">Hall</th>
                  <th className="pb-3 text-start">Customer</th>
                  <th className="pb-3 text-start">Dates</th>
                  <th className="pb-3 text-end">Amount</th>
                  <th className="pb-3 text-end">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recent.map((r) => (
                  <tr key={r._id} className="border-t border-line">
                    <td className="py-3.5 font-bold">{r.bookingId}</td>
                    <td className="py-3.5">{r.hallName}</td>
                    <td className="py-3.5 text-muted">{r.customer}</td>
                    <td className="py-3.5 text-muted">{formatDate(r.startDate, 'dd MMM')}</td>
                    <td className="py-3.5 text-end font-semibold">{formatPKR(r.finalPrice)}</td>
                    <td className="py-3.5 text-end">
                      <StatusBadge status={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

export function QuickStats({ data }: { data: AnalyticsData }) {
  return (
    <section className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      <StatsCard label="Halls" value={data.totals.halls} icon={Building2} tone="neutral" />
      <StatsCard label="Pending approval" value={data.totals.pending} icon={Clock} tone={data.totals.pending ? 'warning' : 'neutral'} note={data.totals.pending ? 'Needs action' : 'All clear'} />
      <StatsCard label="On waitlists" value={data.totals.waitlist} icon={Hourglass} tone="mauve" />
    </section>
  );
}
