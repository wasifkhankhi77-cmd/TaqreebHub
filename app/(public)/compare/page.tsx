import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { CompareTable } from '@/components/halls/CompareTable';

export const metadata: Metadata = {
  title: 'Compare halls side by side',
  description: 'Compare up to three event halls by price, capacity, city, facilities and rating. The best value hall is highlighted for you.',
  keywords: ['compare banquet halls', 'hall comparison', 'best value wedding hall'],
  alternates: { canonical: '/compare' },
  openGraph: { title: 'Compare halls · TaqreebHub', url: '/compare' },
  twitter: { card: 'summary', title: 'Compare halls · TaqreebHub' },
};

export default function ComparePage() {
  return (
    <div className="px-5 pb-16 pt-2 sm:px-12">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Compare' }]} />
      <header className="mb-10 flex flex-col gap-3">
        <h1 className="font-serif font-light leading-[1.02] tracking-[-0.03em]" style={{ fontSize: 'clamp(38px,5vw,64px)' }}>
          Compare <em className="font-light text-mauve">halls</em>
        </h1>
        <p className="max-w-xl text-[17px] leading-relaxed text-muted">See price, capacity, facilities and ratings side by side, then book with confidence.</p>
      </header>
      <CompareTable />
    </div>
  );
}
