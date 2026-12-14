import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { requireRole } from '@/lib/guard';
import { getAnalytics } from '@/lib/analytics';
import { PageHeader } from '@/components/layout/PageHeader';
import { AnalyticsView, QuickStats } from '@/components/dashboard/AnalyticsView';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { buttonClass } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Super Admin dashboard', description: 'Platform-wide analytics.', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function SuperAdminDashboard() {
  const user = await requireRole(['super-admin']);
  let data;
  try {
    data = await getAnalytics({ role: 'super-admin', userId: user.id });
  } catch (e) {
    console.error(e);
    return <EmptyState title="Could not load analytics" description="Check your database connection and refresh." />;
  }
  return (
    <>
      <PageHeader
        title="Platform"
        emphasis="overview"
        actions={
          <Link href="/super-admin/admins" className={buttonClass('dark', 'md')}>
            <ShieldCheck className="h-[18px] w-[18px]" /> Manage admins
          </Link>
        }
      />
      <section className="grid gap-4 sm:grid-cols-2">
        <StatsCard label="Admins" value={data.admins?.total ?? 0} icon={ShieldCheck} note={`${data.admins?.banned ?? 0} banned`} tone={data.admins?.banned ? 'danger' : 'neutral'} />
        <StatsCard label="Platform halls" value={data.totals.halls} icon={ShieldCheck} note="Across all admins" tone="mauve" />
      </section>
      <QuickStats data={data} />
      <AnalyticsView data={data} bookingsHref="/super-admin/bookings" />
    </>
  );
}
