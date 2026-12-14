'use client';

import { Logo } from '@/components/shared/Logo';
import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { ArrowRight, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { buttonClass } from '@/components/ui/button';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { useLang } from '@/components/providers/Providers';
import { cn } from '@/lib/utils';

function dashboardFor(role?: string) {
  if (role === 'super-admin') return '/super-admin/dashboard';
  if (role === 'admin') return '/admin/dashboard';
  return '/dashboard';
}

/** Public site header: wide-tracked wordmark, links, glass pill CTAs. */
export function Navbar() {
  const { t } = useLang();
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => setOpen(false), [pathname]);

  const links = [
    { href: '/', label: t('nav.home') },
    { href: '/halls', label: t('nav.halls') },
    { href: '/compare', label: t('nav.compare') },
    { href: '/about', label: t('nav.about') },
  ];
  const user = session?.user;

  return (
    <header className="relative z-30 px-5 py-6 sm:px-12 sm:py-7">
      <div className="flex items-center justify-between gap-4">
        <Link href="/" className="text-[20px] font-medium uppercase tracking-[0.32em] sm:text-[22px]" aria-label="TaqreebHub home">
          <Logo markClassName="h-9 w-9" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-9 text-[15px] font-medium lg:flex">
          {links.map((l) => {
            const active = l.href === '/' ? pathname === '/' : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? 'page' : undefined}
                className={cn('relative py-1 transition hover:text-mauve-deep', active && 'text-mauve-deep')}
              >
                {l.label}
                {active && <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-mauve" />}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <LanguageToggle />
          <ThemeToggle />
          {status === 'authenticated' && user ? (
            <>
              <Link href={dashboardFor(user.role)} className={buttonClass('dark', 'md')}>
                <LayoutDashboard className="h-[18px] w-[18px]" aria-hidden="true" />
                {t('nav.dashboard')}
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: '/' })}
                aria-label={t('nav.logout')}
                title={t('nav.logout')}
                className="btn btn-glass btn-icon"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={buttonClass('glass', 'md')}>
                {t('nav.login')}
              </Link>
              <Link href="/register" className={buttonClass('dark', 'md')}>
                {t('nav.register')}
                <ArrowRight className="h-[18px] w-[18px] rtl:rotate-180" aria-hidden="true" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="btn btn-glass btn-icon lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="glass mt-5 flex flex-col gap-1 rounded-[28px] p-4 lg:hidden">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-2xl px-4 py-3 text-[15px] font-semibold hover:bg-ink/5">
              {l.label}
            </Link>
          ))}
          <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-line pt-4">
            <LanguageToggle />
            <ThemeToggle />
          </div>
          <div className="mt-2 flex flex-col gap-2">
            {status === 'authenticated' && user ? (
              <>
                <Link href={dashboardFor(user.role)} className={buttonClass('dark', 'md')}>
                  {t('nav.dashboard')}
                </Link>
                <button type="button" onClick={() => signOut({ callbackUrl: '/' })} className={buttonClass('glass', 'md')}>
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className={buttonClass('glass', 'md')}>
                  {t('nav.login')}
                </Link>
                <Link href="/register" className={buttonClass('dark', 'md')}>
                  {t('nav.register')}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
