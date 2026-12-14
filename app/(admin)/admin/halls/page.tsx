import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { HallsManager } from '@/components/halls/HallsManager';
import { buttonClass } from '@/components/ui/button';

export const metadata: Metadata = { title: 'My halls', description: 'Manage your halls.', robots: { index: false, follow: false } };

export default function AdminHallsPage() {
  return (
    <>
      <PageHeader
        title="My"
        emphasis="halls"
        actions={
          <Link href="/admin/halls/new" className={buttonClass('primary', 'md')}>
            <Plus className="h-[18px] w-[18px]" /> Add hall
          </Link>
        }
      />
      <HallsManager basePath="/admin/halls" />
    </>
  );
}
