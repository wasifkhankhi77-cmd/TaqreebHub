import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/PageHeader';
import { UsersTable } from '@/components/dashboard/UsersTable';

export const metadata: Metadata = { title: 'All users', description: 'Every customer account on the platform.', robots: { index: false, follow: false } };

export default function UsersPage() {
  return (
    <>
      <PageHeader title="All" emphasis="customers" />
      <UsersTable mode="users" />
    </>
  );
}
