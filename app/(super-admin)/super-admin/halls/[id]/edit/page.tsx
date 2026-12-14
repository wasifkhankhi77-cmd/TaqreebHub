import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/PageHeader';
import { EditHallLoader } from '@/components/forms/EditHallLoader';

export const metadata: Metadata = { title: 'Edit hall', description: 'Edit hall details.', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default function EditHallPage({ params }: { params: { id: string } }) {
  return (
    <>
      <PageHeader title="Edit" emphasis="hall" />
      <EditHallLoader id={params.id} redirectTo="/super-admin/halls" />
    </>
  );
}
