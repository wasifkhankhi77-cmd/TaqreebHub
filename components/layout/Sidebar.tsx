'use client';

import { Logo } from '@/components/shared/Logo';
import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
  LayoutDashboard,
  CalendarCheck,
  Hourglass,
  Receipt,
  UserRound,
  Building2,
  Star,
  Users,
  ShieldCheck,
  Tags,
  Settings,
  Search,
  LogOut,
  Menu,
  X,
  type LucideIcon,
} from 'lucide-react';
import { cn, initials } from '@/lib/utils';
import { useLang } from '@/components/providers/Providers';
import type { TKey } from '@/lib/i18n';

type Role = 'super-admin' | 'admin' | 'user';
interface NavItem {
  href: string;
  label: TKey | string;
  icon: LucideIcon;
}

const NAV: Record<Role, { heading: string; items: NavItem[] }> = {
  user: {
    heading: 'My space',
    items: [
      { href: '/dashboard', label: 'dash.overview', icon: LayoutDashboard },
      { href: '/bookings', label: 'dash.bookings', icon: CalendarCheck },
      { href: '/waitlist', label: 'dash.waitlist', icon: Hourglass },
      { href: '/invoices', label: 'dash.invoices', icon: Receipt },
      { href: '/profile', label: 'dash.profile', icon: UserRound },
      { href: '/halls', label: 'Browse halls', icon: Search },
    ],
  },
  admin: {
    heading: 'Hall owner',
    items: [
      { href: '/admin/dashboard', label: 'dash.overview', icon: LayoutDashboard },
      { href: '/admin/halls', label: 'dash.halls', icon: Building2 },
      { href: '/admin/bookings', label: 'dash.bookings', icon: CalendarCheck },
      { href: '/admin/waitlist', label: 'dash.waitlist', icon: Hourglass },
      { href: '/admin/reviews', label: 'dash.reviews', icon: Star },
      { href: '/admin/invoices', label: 'dash.invoices', icon: Receipt },
      { href: '/admin/customers', label: 'Customers', icon: Users },
      { href: '/admin/profile', label: 'dash.profile', icon: UserRound },
    ],
  },
  'super-admin': {
    heading: 'Platform',
    items: [
      { href: '/super-admin/dashboard', label: 'dash.overview', icon: LayoutDashboard },
      { href: '/super-admin/admins', label: 'dash.admins', icon: ShieldCheck },
      { href: '/super-admin/halls', label: 'dash.halls', icon: Building2 },
      { href: '/super-admin/bookings', label: 'dash.bookings', icon: CalendarCheck },
      { href: '/super-admin/users', label: 'dash.users', icon: Users },
      { href: '/super-admin/pricing-rules', label: 'dash.pricing', icon: Tags },
      { href: '/super-admin/settings', label: 'dash.settings', icon: Settings },
      { href: '/super-admin/profile', label: 'dash.profile', icon: UserRound },
    ],
  },
};

const ROLE_LABEL: Record<Role, string> = { 'super-admin': 'Super Admin', admin: 'Admin', user: 'Customer' };

export function Sidebar({ role, name, email }: { role: Role; name: string; email: string }) {
  const pathname = usePathname();
  const { t } = useLang();
  const [open, setOpen] = React.useState(false);
  const nav = NAV[role];

  React.useEffect(() => setOpen(false), [pathname]);

  const label = (l: string) => (l.startsWith('dash.') ? t(l as TKey) : l);

  return (
    <aside
      className="flex min-w-0 flex-col gap-5 rounded-[32px] border border-line bg-card p-4 shadow-soft lg:sticky lg:top-5 lg:max-h-[calc(100vh-40px)] lg:w-[264px] lg:shrink-0 lg:gap-6 lg:overflow-y-auto lg:px-[18px] lg:py-[22px]"
      aria-label="Dashboard sidebar"
    >
      <div className="flex items-center justify-between gap-3 px-1.5">
        <Link href="/" className="text-[19px] font-semibold uppercase tracking-[0.32em]" aria-label="TaqreebHub home">
          <Logo markClassName="h-8 w-8" />
        </Link>
        <button
          type="button"
          className="btn btn-glass btn-icon-sm lg:hidden"
          aria-expanded={open}
          aria-controls="sidebar-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-[18px] w-[18px]" /> : <Menu className="h-[18px] w-[18px]" />}
        </button>
      </div>

      <div id="sidebar-nav" className={cn('flex flex-col gap-6', !open && 'hidden lg:flex')}>
        <nav aria-label={`${ROLE_LABEL[role]} menu`} className="flex flex-col gap-1">
          <span className="px-3.5 pb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-muted">{nav.heading}</span>
          {nav.items.map((n) => {
            const active = pathname === n.href || (n.href.split('/').length > 2 && pathname.startsWith(n.href + '/'));
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-[46px] items-center gap-3 rounded-2xl px-3.5 text-[15px] transition',
                  active ? 'bg-card font-bold shadow-[inset_0_1px_0_rgb(255_255_255/.6),0_10px_22px_-12px_rgba(90,50,60,.45)] ring-1 ring-line' : 'font-semibold text-muted hover:bg-ink/5 hover:text-ink'
                )}
              >
                <n.icon className={cn('h-5 w-5', active && 'text-mauve')} strokeWidth={1.9} aria-hidden="true" />
                {label(n.label as string)}
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-col gap-3 rounded-3xl border border-card bg-sand p-4">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#C48A92] to-[#6E3F49] text-sm font-extrabold text-white">
              {initials(name)}
            </span>
            <div className="flex min-w-0 flex-col">
              <strong className="truncate text-sm">{name}</strong>
              <span className="truncate text-xs text-muted">{email}</span>
            </div>
          </div>
          <span className="w-fit rounded-full bg-card px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-mauve-deep">{ROLE_LABEL[role]}</span>
          <button type="button" onClick={() => signOut({ callbackUrl: '/' })} className="btn btn-glass btn-sm w-full">
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {t('nav.logout')}
          </button>
        </div>
      </div>
    </aside>
  );
}
