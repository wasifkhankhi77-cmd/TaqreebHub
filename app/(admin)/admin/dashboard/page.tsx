import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { requireRole } from '@/lib/guard';
import { getAnalytics } from '@/lib/analytics';
import { PageHeader } from '@/components/layout/PageHeader';
import { AnalyticsView, QuickStats } from '@/components/dashboard/AnalyticsView';
import { buttonClass } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';

export const metadata: Metadata = { title: 'Admin dashboard', description: 'Revenue, bookings and occupancy for your halls.', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const user = await requireRole(['admin', 'super-admin']);
  let data;
  try {
    data = await getAnalytics({ role: user.role === 'super-admin' ? 'super-admin' : 'admin', userId: user.id });
  } catch (e) {
    console.error(e);
    return <EmptyState title="Could not load analytics" description="Check your database connection and refresh." />;
  }
  return (
    <>
      <PageHeader
        title="Hall"
        emphasis="overview"
        actions={
          <Link href="/admin/halls/new" className={buttonClass('primary', 'md')}>
            <Plus className="h-[18px] w-[18px]" /> Add hall
          </Link>
        }
      />
      <QuickStats data={data} />
      <AnalyticsView data={data} bookingsHref="/admin/bookings" />
    </>
  );
}
