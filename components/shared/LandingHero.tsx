'use client';

import Link from 'next/link';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { HeroArch, RingBadge } from '@/components/shared/HeroArch';
import { HeroSearch } from '@/components/halls/HeroSearch';
import { buttonClass } from '@/components/ui/button';
import { useLang } from '@/components/providers/Providers';

interface Props {
  cities: string[];
  stats: { halls: number; cities: number; bookings: number };
}

export function LandingHero({ cities, stats }: Props) {
  const { t } = useLang();
  return (
    <>
      <section aria-labelledby="hero-title" className="flex flex-wrap items-stretch">
        <div className="flex min-w-0 flex-[1_1_440px] flex-col justify-center gap-5 px-5 pb-14 pt-6 sm:px-12 sm:pb-16 sm:pt-8">
          <span className="text-sm font-medium uppercase tracking-[0.26em] text-muted">{t('hero.eyebrow')}</span>
          <h1
            id="hero-title"
            className="font-serif font-light leading-[1.02] tracking-[-0.035em]"
            style={{ fontSize: 'clamp(38px,4.6vw,68px)' }}
          >
            <span className="block">{t('hero.title1')}</span>
            <em className="block font-light text-mauve">{t('hero.title2')}</em>
          </h1>
          <p className="max-w-[440px] text-lg leading-relaxed text-muted">{t('hero.sub')}</p>

          <div className="relative flex flex-wrap items-center gap-4 pt-3">
            <span aria-hidden="true" className="orb orb-pink -left-1.5 top-0 h-[56px] w-[56px]" />
            <span aria-hidden="true" className="orb orb-violet bottom-[-12px] left-[220px] hidden h-[44px] w-[44px] sm:block" />
            <Link href="/halls" className={buttonClass('primary', 'lg', 'relative')}>
              {t('hero.cta')}
              <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
            </Link>
            <Link href="#how" aria-label={t('hero.cta2')} className="btn btn-glass btn-icon relative h-[62px] w-[62px]">
              <ChevronRight className="h-5 w-5 rtl:rotate-180" />
            </Link>
          </div>
        </div>

        <div className="relative min-h-[470px] min-w-0 flex-[1_1_440px] lg:min-h-[500px]">
          <RingBadge />
          <HeroArch />
          <div
            className="glass absolute inset-x-[6%] bottom-8 z-[2] mx-auto flex max-w-[460px] flex-wrap rounded-[28px] sm:rounded-full"
            style={{ background: 'rgba(255,246,240,.6)' }}
          >
            {[
              { v: stats.halls, l: 'Verified halls' },
              { v: stats.cities, l: 'Cities' },
              { v: stats.bookings, l: 'Bookings' },
            ].map((s, i) => (
              <div key={s.l} className={`flex min-w-0 flex-[1_1_90px] flex-col px-5 py-3 ${i > 0 ? 'border-line sm:border-s' : ''}`}>
                <span className="text-[24px] font-normal leading-tight text-[#2B2124]">{s.v}</span>
                <span className="text-[13px] text-[#5A4A4F]">{s.l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Search bar straddles the bottom edge of the hero */}
      <div className="relative z-[3] mt-8 px-5 pb-2 sm:mt-10 sm:px-12">
        <div className="mx-auto max-w-[920px]">
          <HeroSearch cities={cities} />
        </div>
      </div>
    </>
  );
}
