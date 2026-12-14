import NextAuth from 'next-auth';
import { NextResponse } from 'next/server';
import { authConfig } from '@/lib/auth.config';

const { auth } = NextAuth(authConfig);

const USER_PATHS = ['/dashboard', '/bookings', '/waitlist', '/invoices', '/profile'];

export function homeFor(role?: string) {
  if (role === 'super-admin') return '/super-admin/dashboard';
  if (role === 'admin') return '/admin/dashboard';
  return '/dashboard';
}

/**
 * RBAC:
 *  /super-admin/**  → super-admin only
 *  /admin/**        → admin + super-admin
 *  user pages       → any signed-in user
 *  /login, /register→ redirect away when already signed in
 */
export default auth((req) => {
  const { nextUrl } = req;
  const path = nextUrl.pathname;
  const user = req.auth?.user as { role?: string } | undefined;
  const role = user?.role;

  const isAuthPage = ['/login', '/register'].includes(path);
  if (isAuthPage && user) return NextResponse.redirect(new URL(homeFor(role), nextUrl));

  const isSuper = path.startsWith('/super-admin');
  const isAdmin = path.startsWith('/admin');
  const isUserArea = USER_PATHS.some((p) => path === p || path.startsWith(p + '/'));

  if (isSuper || isAdmin || isUserArea) {
    if (!user) {
      const url = new URL('/login', nextUrl);
      url.searchParams.set('callbackUrl', path);
      return NextResponse.redirect(url);
    }
    if (isSuper && role !== 'super-admin') return NextResponse.redirect(new URL(homeFor(role), nextUrl));
    if (isAdmin && role !== 'admin' && role !== 'super-admin') return NextResponse.redirect(new URL(homeFor(role), nextUrl));
    // Admins use their own panel; keep customers' pages for customers
    if (isUserArea && role !== 'user') return NextResponse.redirect(new URL(homeFor(role), nextUrl));
  }
  return NextResponse.next();
});

export const config = {
  matcher: ['/dashboard/:path*', '/bookings/:path*', '/waitlist/:path*', '/invoices/:path*', '/profile/:path*', '/admin/:path*', '/super-admin/:path*', '/login', '/register'],
};
