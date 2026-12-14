'use client';

import { Logo } from '@/components/shared/Logo';
import Link from 'next/link';
import { useLang } from '@/components/providers/Providers';

export function Footer() {
  const { t } = useLang();
  return (
    <footer className="flex flex-wrap items-center justify-between gap-4 px-5 py-10 text-sm text-muted sm:px-12">
      <div className="flex flex-col gap-2">
        <span className="text-[18px] font-medium uppercase tracking-[0.32em] text-ink">
          <Logo markClassName="h-8 w-8" />
        </span>
        <span>{t('footer.tagline')}</span>
      </div>
      <nav aria-label="Footer" className="flex flex-wrap gap-x-7 gap-y-2 font-medium">
        <Link href="/halls" className="hover:text-mauve-deep">
          {t('nav.halls')}
        </Link>
        <Link href="/compare" className="hover:text-mauve-deep">
          {t('nav.compare')}
        </Link>
        <Link href="/about" className="hover:text-mauve-deep">
          {t('nav.about')}
        </Link>
        <Link href="/login" className="hover:text-mauve-deep">
          {t('nav.login')}
        </Link>
      </nav>
      <span>© {new Date().getFullYear()} TaqreebHub</span>
    </footer>
  );
}
