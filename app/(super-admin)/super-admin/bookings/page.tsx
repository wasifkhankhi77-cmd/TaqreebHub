import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/PageHeader';
import { BookingTable } from '@/components/bookings/BookingTable';

export const metadata: Metadata = { title: 'All bookings', description: 'Every booking across the platform.', robots: { index: false, follow: false } };

export default function SuperAdminBookingsPage() {
  return (
    <>
      <PageHeader title="All" emphasis="bookings" />
      <BookingTable role="super-admin" />
    </>
  );
}
