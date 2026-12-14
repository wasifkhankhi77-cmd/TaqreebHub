import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/PageHeader';
import { SettingsForm } from '@/components/forms/SettingsForm';

export const metadata: Metadata = { title: 'Settings', description: 'Platform settings.', robots: { index: false, follow: false } };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="System" emphasis="settings" />
      <SettingsForm />
    </>
  );
}
