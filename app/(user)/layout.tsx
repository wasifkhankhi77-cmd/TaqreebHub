import { DashboardShell } from '@/components/layout/DashboardShell';
import { requireRole } from '@/lib/guard';

export default async function UserLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(['user']);
  return (
    <DashboardShell role="user" name={user.name} email={user.email}>
      {children}
    </DashboardShell>
  );
}
