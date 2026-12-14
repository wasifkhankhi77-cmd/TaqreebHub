import { DashboardShell } from '@/components/layout/DashboardShell';
import { requireRole } from '@/lib/guard';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(['admin', 'super-admin']);
  return (
    <DashboardShell role={user.role === 'super-admin' ? 'super-admin' : 'admin'} name={user.name} email={user.email}>
      {children}
    </DashboardShell>
  );
}
