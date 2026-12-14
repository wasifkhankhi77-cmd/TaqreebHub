import 'server-only';
import { redirect } from 'next/navigation';
import { getSessionUser, type SessionUser } from '@/lib/auth';

type Role = SessionUser['role'];

const HOME: Record<Role, string> = { 'super-admin': '/super-admin/dashboard', admin: '/admin/dashboard', user: '/dashboard' };

/**
 * Server-side role check for layouts and pages (defence in depth next to middleware).
 * Redirects to /login when signed out, or to the user's own dashboard when the role is wrong.
 */
export async function requireRole(roles: Role[]): Promise<SessionUser & { name: string; email: string }> {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (!roles.includes(user.role)) redirect(HOME[user.role]);
  return { ...user, name: user.name ?? 'User', email: user.email ?? '' };
}
