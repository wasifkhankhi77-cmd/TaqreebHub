import type { Metadata } from 'next';
import { Scale, Hourglass, Tags, Receipt, ShieldCheck, Languages } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { LinkButton } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'About TaqreebHub',
  description: 'TaqreebHub makes booking wedding and event halls simple, transparent and fair for customers and hall owners across Pakistan.',
  keywords: ['about TaqreebHub', 'hall booking platform Pakistan'],
  alternates: { canonical: '/about' },
  openGraph: { title: 'About TaqreebHub', url: '/about' },
  twitter: { card: 'summary', title: 'About TaqreebHub' },
};

const values = [
  { icon: Scale, title: 'Honest comparison', text: 'Halls are compared on the same facts: price, capacity, facilities and real guest ratings.' },
  { icon: Tags, title: 'Transparent pricing', text: 'Seasonal, weekend and last-minute adjustments are always shown as a clear breakdown, never hidden.' },
  { icon: Hourglass, title: 'Fair waitlists', text: 'Date taken? Join the queue. When it frees up, the first person in line is emailed automatically.' },
  { icon: Receipt, title: 'Instant invoices', text: 'Every approved booking gets a professional PDF invoice you can download or print.' },
  { icon: ShieldCheck, title: 'No double bookings', text: 'Conflict detection guarantees a hall can never be booked twice for the same dates.' },
  { icon: Languages, title: 'English and Urdu', text: 'Switch language and dark mode anytime. The app remembers your choice.' },
];

export default function AboutPage() {
  return (
    <div className="px-5 pb-16 pt-2 sm:px-12">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'About' }]} />
      <header className="mb-14 flex max-w-3xl flex-col gap-5">
        <span className="text-sm font-medium uppercase tracking-[0.26em] text-muted">Our story</span>
        <h1 className="font-serif font-light leading-[1.02] tracking-[-0.03em]" style={{ fontSize: 'clamp(40px,5.4vw,72px)' }}>
          Making every <em className="font-light text-mauve">taqreeb</em> easier to plan
        </h1>
        <p className="text-lg leading-relaxed text-muted">
          Finding a hall used to mean phone calls, unclear prices and uncertain dates. TaqreebHub puts hall owners and families on one calm platform where availability, pricing and approvals are visible to everyone.
        </p>
      </header>

      <section aria-labelledby="values-h" className="mb-14">
        <h2 id="values-h" className="sr-only">
          What we believe in
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {values.map((v) => (
            <article key={v.title} className="surface-sand flex flex-col gap-4 p-7">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-card text-mauve">
                <v.icon className="h-[22px] w-[22px]" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <h3 className="font-serif text-2xl font-normal">{v.title}</h3>
              <p className="text-[15px] leading-relaxed text-muted">{v.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-6 rounded-[32px] bg-blush p-8 sm:p-12" aria-labelledby="about-cta">
        <h2 id="about-cta" className="max-w-md font-serif text-4xl font-light leading-tight tracking-tight">
          Ready to find your <em className="text-mauve">venue</em>?
        </h2>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/halls" variant="dark" size="lg">
            Browse halls
          </LinkButton>
          <LinkButton href="/register" variant="glass" size="lg">
            Create account
          </LinkButton>
        </div>
      </section>
    </div>
  );
}
