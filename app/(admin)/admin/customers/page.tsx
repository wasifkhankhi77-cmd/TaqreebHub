import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/PageHeader';
import { UsersTable } from '@/components/dashboard/UsersTable';

export const metadata: Metadata = { title: 'Customers', description: 'People who booked your halls.', robots: { index: false, follow: false } };

export default function AdminCustomersPage() {
  return (
    <>
      <PageHeader title="My" emphasis="customers" />
      <UsersTable mode="customers" />
    </>
  );
}
