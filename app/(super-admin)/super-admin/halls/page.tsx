import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { HallsManager } from '@/components/halls/HallsManager';
import { buttonClass } from '@/components/ui/button';

export const metadata: Metadata = { title: 'All halls', description: 'Manage every hall on the platform.', robots: { index: false, follow: false } };

export default function SuperAdminHallsPage() {
  return (
    <>
      <PageHeader
        title="All"
        emphasis="halls"
        actions={
          <Link href="/super-admin/halls/new" className={buttonClass('primary', 'md')}>
            <Plus className="h-[18px] w-[18px]" /> Add hall
          </Link>
        }
      />
      <HallsManager basePath="/super-admin/halls" />
    </>
  );
}
