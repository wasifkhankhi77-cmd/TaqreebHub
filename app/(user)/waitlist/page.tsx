import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/PageHeader';
import { WaitlistList } from '@/components/bookings/WaitlistList';

export const metadata: Metadata = { title: 'My waitlist', description: 'Your position in each hall queue.', robots: { index: false, follow: false } };

export default function UserWaitlistPage() {
  return (
    <>
      <PageHeader title="My" emphasis="waitlist" />
      <WaitlistList role="user" />
    </>
  );
}
