import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { CalendarCheck, Clock, Hourglass, Receipt, Search } from 'lucide-react';
import { requireRole } from '@/lib/guard';
import { connectDB } from '@/lib/db';
import Booking from '@/models/Booking';
import Waitlist from '@/models/Waitlist';
import Invoice from '@/models/Invoice';
import { autoCompleteBookings } from '@/lib/booking-service';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Card, CardHeader } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { buttonClass } from '@/components/ui/button';
import { formatDate, formatPKR } from '@/lib/utils';

export const metadata: Metadata = { title: 'My dashboard', description: 'Your bookings, waitlists and invoices.', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

interface Row {
  _id: unknown;
  bookingId: string;
  startDate: Date;
  endDate: Date;
  status: string;
  finalPrice: number;
  hallId: { name: string; slug: string; city: string; images: string[] } | null;
}

export default async function UserDashboard() {
  const user = await requireRole(['user']);
  let data: { total: number; upcoming: Row[]; pending: number; waiting: number; invoices: number; recent: Row[] };
  try {
    await connectDB();
    await autoCompleteBookings();
    const [total, pending, waiting, invoices, upcoming, recent] = await Promise.all([
      Booking.countDocuments({ userId: user.id }),
      Booking.countDocuments({ userId: user.id, status: 'pending' }),
      Waitlist.countDocuments({ userId: user.id, status: 'waiting' }),
      Invoice.countDocuments({ userId: user.id }),
      Booking.find({ userId: user.id, status: 'approved', endDate: { $gte: new Date() } }).sort({ startDate: 1 }).limit(3).populate('hallId', 'name slug city images').lean(),
      Booking.find({ userId: user.id }).sort({ createdAt: -1 }).limit(5).populate('hallId', 'name slug city images').lean(),
    ]);
    data = { total, pending, waiting, invoices, upcoming: upcoming as unknown as Row[], recent: recent as unknown as Row[] };
  } catch (e) {
    console.error(e);
    return <EmptyState title="Could not load your dashboard" description="Please refresh in a moment." />;
  }
  const next = data.upcoming[0];

  return (
    <>
      <PageHeader
        title={`Hello, ${user.name.split(' ')[0]}`}
        emphasis="welcome back"
        actions={
          <Link href="/halls" className={buttonClass('primary', 'md')}>
            <Search className="h-[18px] w-[18px]" /> Find a hall
          </Link>
        }
      />

      <section aria-label="Summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label="Total bookings" value={data.total} icon={CalendarCheck} tone="mauve" note="All time" />
        <StatsCard label="Awaiting approval" value={data.pending} icon={Clock} tone={data.pending ? 'warning' : 'neutral'} note={data.pending ? 'Pending' : 'All clear'} />
        <StatsCard label="On waitlist" value={data.waiting} icon={Hourglass} tone="mauve" note="Active queues" />
        <StatsCard label="Invoices" value={data.invoices} icon={Receipt} tone="success" note="Ready to download" />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Recent bookings"
            action={
              <Link href="/bookings" className="text-sm font-bold text-mauve-deep hover:underline">
                View all
              </Link>
            }
          />
          {data.recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">You have no bookings yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {data.recent.map((b) => (
                <li key={String(b._id)} className="flex flex-wrap items-center gap-4 rounded-3xl bg-sand p-3.5">
                  <span className="relative h-14 w-16 shrink-0 overflow-hidden rounded-2xl bg-card">
                    {b.hallId?.images?.[0] && <Image src={b.hallId.images[0]} alt={b.hallId.name} fill sizes="64px" className="object-cover" />}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <strong className="truncate text-[15px]">{b.hallId?.name ?? 'Hall'}</strong>
                    <span className="text-[13px] font-semibold text-muted">
                      {formatDate(b.startDate)} · {formatPKR(b.finalPrice)}
                    </span>
                  </span>
                  <StatusBadge status={b.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="flex flex-col gap-4">
          <CardHeader title="Next event" className="mb-0" />
          {next ? (
            <div className="flex flex-col gap-3">
              <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-sand">
                {next.hallId?.images?.[0] && <Image src={next.hallId.images[0]} alt={next.hallId.name} fill sizes="320px" className="object-cover" />}
              </div>
              <h3 className="font-serif text-2xl">{next.hallId?.name}</h3>
              <p className="text-sm text-muted">
                {formatDate(next.startDate, 'EEEE, d MMMM yyyy')} · {next.hallId?.city}
              </p>
              <Link href="/bookings" className={buttonClass('glass', 'sm', 'self-start')}>
                Manage booking
              </Link>
            </div>
          ) : (
            <p className="rounded-3xl bg-sand p-5 text-sm text-muted">No approved upcoming events. Book a hall to see it here.</p>
          )}
        </Card>
      </section>
    </>
  );
}
