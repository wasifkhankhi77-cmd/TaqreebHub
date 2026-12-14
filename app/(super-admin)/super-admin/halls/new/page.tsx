import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/PageHeader';
import { HallForm } from '@/components/forms/HallForm';

export const metadata: Metadata = { title: 'Add a hall', description: 'List a new hall.', robots: { index: false, follow: false } };

export default function NewHallPage() {
  return (
    <>
      <PageHeader title="Add a" emphasis="hall" />
      <HallForm redirectTo="/super-admin/halls" />
    </>
  );
}
