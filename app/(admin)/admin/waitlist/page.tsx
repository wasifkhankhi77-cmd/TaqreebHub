import type { Metadata } from 'next';
import { requireRole } from '@/lib/guard';
import { PageHeader } from '@/components/layout/PageHeader';
import { WaitlistList } from '@/components/bookings/WaitlistList';

export const metadata: Metadata = { title: 'Waitlist', description: 'People waiting for dates at your halls.', robots: { index: false, follow: false } };

export default async function AdminWaitlistPage() {
  const user = await requireRole(['admin', 'super-admin']);
  return (
    <>
      <PageHeader title="Hall" emphasis="waitlist" />
      <WaitlistList role={user.role} />
    </>
  );
}
