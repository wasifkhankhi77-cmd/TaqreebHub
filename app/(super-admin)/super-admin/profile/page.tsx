import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/PageHeader';
import { ProfileForm } from '@/components/forms/ProfileForm';

export const metadata: Metadata = { title: 'Profile', description: 'Edit your profile and password.', robots: { index: false, follow: false } };

export default function SuperAdminProfilePage() {
  return (
    <>
      <PageHeader title="My" emphasis="profile" />
      <ProfileForm />
    </>
  );
}
