import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/PageHeader';
import { BookingTable } from '@/components/bookings/BookingTable';

export const metadata: Metadata = { title: 'My bookings', description: 'Track, cancel and review your hall bookings.', robots: { index: false, follow: false } };

export default function UserBookingsPage() {
  return (
    <>
      <PageHeader title="My" emphasis="bookings" />
      <BookingTable role="user" />
    </>
  );
}
