import type { Metadata } from 'next';
import { requireRole } from '@/lib/guard';
import { PageHeader } from '@/components/layout/PageHeader';
import { BookingTable } from '@/components/bookings/BookingTable';

export const metadata: Metadata = { title: 'Bookings', description: 'Approve, reject and manage bookings for your halls.', robots: { index: false, follow: false } };

export default async function AdminBookingsPage() {
  const user = await requireRole(['admin', 'super-admin']);
  return (
    <>
      <PageHeader title="Hall" emphasis="bookings" />
      <BookingTable role={user.role} />
    </>
  );
}
