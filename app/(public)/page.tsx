import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Check, Scale, Hourglass, Receipt, Tags, Search, CalendarCheck, PartyPopper } from 'lucide-react';
import { connectDB } from '@/lib/db';
import Hall from '@/models/Hall';
import Booking from '@/models/Booking';
import { getCities } from '@/lib/queries';
import { serialize } from '@/lib/utils';
import { HallCard, type HallCardData } from '@/components/halls/HallCard';
import { LandingHero } from '@/components/shared/LandingHero';
import { buttonClass } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'TaqreebHub · Book wedding, corporate & birthday halls online',
  description:
    'Find and book banquet halls across Pakistan. Compare halls side by side, see live dynamic pricing, join waitlists and get your invoice instantly.',
  keywords: ['book wedding hall', 'banquet hall', 'event venue booking', 'marquee booking', 'hall comparison', 'TaqreebHub'],
  alternates: { canonical: '/' },
};

async function loadHome() {
  try {
    await connectDB();
    const [featured, halls, bookings, cities] = await Promise.all([
      Hall.find({ isActive: true }).sort({ avgRating: -1, totalReviews: -1 }).limit(6).lean(),
      Hall.countDocuments({ isActive: true }),
      Booking.countDocuments({ status: { $in: ['approved', 'completed'] } }),
      getCities(),
    ]);
    return { featured: serialize(featured) as unknown as HallCardData[], halls, bookings, cities };
  } catch (e) {
    console.error('[home] database unavailable:', e);
    return { featured: [] as HallCardData[], halls: 0, bookings: 0, cities: [] as string[] };
  }
}

const steps = [
  { icon: Search, title: 'Search & compare', text: 'Filter by city, date, guests and budget. Put up to three halls side by side.' },
  { icon: CalendarCheck, title: 'Book with a live price', text: 'Pick your dates and see the exact price with every surcharge explained.' },
  { icon: PartyPopper, title: 'Celebrate', text: 'Get approval by email, download your invoice and enjoy the day.' },
];

const moments = [
  { src: '/images/aisle.jpg', w: 236, h: 354, title: 'Weddings', type: 'Wedding', text: 'Grand aisles and garden ceremonies.' },
  { src: '/images/garden-tent.jpg', w: 326, h: 450, title: 'Receptions', type: 'Walima', text: 'Long tables, chandeliers, warm evenings.' },
  { src: '/images/floral-arch.jpg', w: 365, h: 547, title: 'Mehndi & Engagements', type: 'Mehndi', text: 'Flowers, colour and open-air joy.' },
];

const features = [
  { icon: Scale, title: 'Compare halls', text: 'Price, capacity, facilities and rating side by side, with the best value highlighted.' },
  { icon: Hourglass, title: 'Smart waitlist', text: 'Date taken? Join the queue and get emailed the moment it frees up.' },
  { icon: Tags, title: 'Dynamic pricing', text: 'Fair seasonal, weekend and last-minute pricing, always shown as a clear breakdown.' },
  { icon: Receipt, title: 'Instant invoices', text: 'A professional PDF invoice is generated the moment your booking is approved.' },
];

export default async function HomePage() {
  const { featured, halls, bookings, cities } = await loadHome();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'TaqreebHub',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/halls?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <LandingHero cities={cities} stats={{ halls, cities: cities.length, bookings }} />

      {/* How it works */}
      <section id="how" className="flex flex-col gap-11 px-5 pb-6 pt-20 sm:px-12 sm:pt-[88px]" aria-labelledby="how-title">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex max-w-[640px] flex-col gap-4">
            <span className="text-sm font-medium uppercase tracking-[0.26em] text-muted">How it works</span>
            <h2 id="how-title" className="font-serif font-light leading-none tracking-[-0.03em]" style={{ fontSize: 'clamp(36px,5vw,64px)' }}>
              Three steps to your <em className="font-light text-mauve">perfect</em> venue
            </h2>
          </div>
          <p className="max-w-[380px] text-[17px] leading-relaxed text-muted">No phone calls, no back and forth. Everything happens in one calm place.</p>
        </div>
        <ol className="flex flex-wrap gap-5">
          {steps.map((s, i) => (
            <li key={s.title} className="surface flex min-w-0 flex-[1_1_280px] flex-col gap-5 p-8">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#F3E1DD] text-mauve dark:bg-mauve/20">
                <s.icon className="h-[26px] w-[26px]" strokeWidth={1.6} aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">Step {i + 1}</span>
                <h3 className="font-serif text-[30px] font-normal tracking-tight">{s.title}</h3>
                <p className="text-base leading-relaxed text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Featured halls */}
      <section className="flex flex-col gap-10 px-5 pb-6 pt-16 sm:px-12" aria-labelledby="featured-title">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-4">
            <span className="text-sm font-medium uppercase tracking-[0.26em] text-muted">Top rated</span>
            <h2 id="featured-title" className="font-serif font-light leading-none tracking-[-0.03em]" style={{ fontSize: 'clamp(36px,5vw,64px)' }}>
              Featured <em className="font-light text-mauve">halls</em>
            </h2>
          </div>
          <Link href="/halls" className={buttonClass('glass', 'md')}>
            Browse all halls
            <ArrowRight className="h-[18px] w-[18px] rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>
        {featured.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((h, i) => (
              <HallCard key={h._id} hall={h} index={i} />
            ))}
          </div>
        ) : (
          <p className="rounded-[28px] bg-sand p-8 text-muted">
            No halls yet. Run <code className="rounded bg-ink/10 px-1.5 py-0.5">npm run seed</code> to add sample data, or sign in as an admin to add a hall.
          </p>
        )}
      </section>

      {/* Moments */}
      <section className="flex flex-col gap-10 px-5 pb-6 pt-16 sm:px-12" aria-labelledby="moments-title">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex max-w-[640px] flex-col gap-4">
            <span className="text-sm font-medium uppercase tracking-[0.26em] text-muted">Every celebration</span>
            <h2 id="moments-title" className="font-serif font-light leading-none tracking-[-0.03em]" style={{ fontSize: 'clamp(36px,5vw,64px)' }}>
              Moments worth <em className="font-light text-mauve">remembering</em>
            </h2>
          </div>
          <p className="max-w-[380px] text-[17px] leading-relaxed text-muted">From intimate nikahs to grand receptions, find the setting that fits your story.</p>
        </div>
        <div className="flex flex-wrap items-start justify-center gap-5 sm:gap-6">
          {moments.map((m, i) => (
            <Link
              key={m.title}
              href={`/halls?eventType=${encodeURIComponent(m.type)}`}
              className={`group relative block w-full max-w-[300px] flex-[1_1_240px] overflow-hidden rounded-[28px] shadow-soft transition hover:-translate-y-1 hover:shadow-lift ${i === 1 ? 'lg:mt-0' : 'lg:mt-10'}`}
            >
              <Image src={m.src} alt={`${m.title} setting`} width={m.w} height={m.h} sizes="300px" className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-105" />
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 p-5 text-white">
                <span className="font-serif text-2xl leading-tight">{m.title}</span>
                <span className="text-sm text-white/85">{m.text}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Unique features */}
      <section id="features" className="flex flex-col gap-10 px-5 pb-6 pt-16 sm:px-12" aria-labelledby="features-title">
        <div className="flex max-w-[720px] flex-col gap-4">
          <span className="text-sm font-medium uppercase tracking-[0.26em] text-muted">Why TaqreebHub</span>
          <h2 id="features-title" className="font-serif font-light leading-none tracking-[-0.03em]" style={{ fontSize: 'clamp(36px,5vw,64px)' }}>
            Built to feel <em className="font-light text-mauve">effortless</em>
          </h2>
        </div>
        <div className="flex flex-wrap gap-5">
          {features.map((f) => (
            <article key={f.title} className="surface-sand flex min-w-0 flex-[1_1_240px] flex-col gap-4 p-7">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-card text-mauve">
                <f.icon className="h-[22px] w-[22px]" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <h3 className="font-serif text-2xl font-normal leading-tight">{f.title}</h3>
              <p className="text-[15px] leading-relaxed text-muted">{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative mx-5 mt-16 flex flex-wrap items-center justify-between gap-8 overflow-hidden rounded-[32px] bg-blush p-8 sm:mx-12 sm:p-14" aria-labelledby="cta-title">
        <span aria-hidden="true" className="orb orb-pink right-[300px] top-[-24px] hidden h-[72px] w-[72px] sm:block" />
        <span aria-hidden="true" className="orb orb-violet bottom-[-22px] right-[120px] hidden h-[58px] w-[58px] sm:block" />
        <div className="relative flex min-w-0 flex-[1_1_380px] flex-col gap-3.5">
          <h2 id="cta-title" className="font-serif font-light leading-[1.04] tracking-[-0.03em]" style={{ fontSize: 'clamp(32px,4.4vw,54px)' }}>
            Own a hall? <em className="font-light text-mauve">List it</em> today
          </h2>
          <p className="max-w-[460px] text-[17px] leading-relaxed text-muted">
            Manage bookings, waitlists, pricing and invoices from one beautiful dashboard.
          </p>
          <ul className="mt-1 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
            {['Approve in one tap', 'Revenue analytics', 'Automatic emails'].map((x) => (
              <li key={x} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-mauve" aria-hidden="true" /> {x}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative flex flex-wrap gap-3">
          <Link href="/register" className={buttonClass('dark', 'lg')}>
            Create free account
          </Link>
          <Link href="/halls" className={buttonClass('glass', 'lg')}>
            Explore halls
          </Link>
        </div>
      </section>
    </>
  );
}
