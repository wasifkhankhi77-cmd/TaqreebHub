import { DashboardShell } from '@/components/layout/DashboardShell';
import { requireRole } from '@/lib/guard';

export default async function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(['super-admin']);
  return (
    <DashboardShell role="super-admin" name={user.name} email={user.email}>
      {children}
    </DashboardShell>
  );
}
