import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/PageHeader';
import { UsersTable } from '@/components/dashboard/UsersTable';

export const metadata: Metadata = { title: 'Manage admins', description: 'Create, ban and remove hall admins.', robots: { index: false, follow: false } };

export default function AdminsPage() {
  return (
    <>
      <PageHeader title="Manage" emphasis="admins" />
      <UsersTable mode="admins" />
    </>
  );
}
