import type { Metadata } from 'next';
import { getCities, getHallPriceBounds, parseHallSearch, searchHalls } from '@/lib/queries';
import { serialize } from '@/lib/utils';
import { HallFilter } from '@/components/halls/HallFilter';
import { SortSelect } from '@/components/halls/SortSelect';
import { HallCard, type HallCardData } from '@/components/halls/HallCard';
import { Pagination } from '@/components/ui/pagination';
import { EmptyState } from '@/components/ui/empty-state';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { LinkButton } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

type SP = Record<string, string | string[] | undefined>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const city = typeof searchParams.city === 'string' ? searchParams.city : '';
  const event = typeof searchParams.eventType === 'string' ? searchParams.eventType : '';
  const title = `${event ? event + ' ' : ''}Halls${city ? ' in ' + city : ''} · Compare & Book`;
  return {
    title,
    description: `Browse and compare ${event ? event.toLowerCase() + ' ' : ''}banquet halls${city ? ' in ' + city : ' across Pakistan'}. Filter by date, capacity, budget and facilities, then book instantly.`,
    keywords: ['banquet halls', 'wedding venues', 'event halls', city, event].filter(Boolean),
    alternates: { canonical: '/halls' },
    openGraph: { title, url: '/halls', type: 'website' },
    twitter: { card: 'summary_large_image', title },
  };
}

export default async function HallsPage({ searchParams }: { searchParams: SP }) {
  const params = parseHallSearch(searchParams);
  let data: Awaited<ReturnType<typeof searchHalls>> | null = null;
  let cities: string[] = [];
  let bounds = { minPrice: 0, maxPrice: 500000, minCap: 0, maxCap: 1000 };
  let dbError = false;
  try {
    [data, cities, bounds] = await Promise.all([searchHalls(params), getCities(), getHallPriceBounds()]);
  } catch (e) {
    console.error('[halls] database error:', e);
    dbError = true;
  }

  const halls = data ? (serialize(data.items) as unknown as HallCardData[]) : [];
  const q: Record<string, string | undefined> = {};
  Object.entries(searchParams).forEach(([k, v]) => {
    if (typeof v === 'string') q[k] = v;
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: halls.map((h, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/halls/${h.slug}`,
      name: h.name,
    })),
  };

  return (
    <div className="px-5 pb-16 pt-2 sm:px-12">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Halls' }]} />
      <header className="mb-10 flex flex-col gap-3">
        <h1 className="font-serif font-light leading-[1.02] tracking-[-0.03em]" style={{ fontSize: 'clamp(38px,5vw,64px)' }}>
          Find your <em className="font-light text-mauve">hall</em>
        </h1>
        <p className="max-w-xl text-[17px] leading-relaxed text-muted">
          Filter by date, city, capacity and budget. Halls already booked on your date are hidden automatically.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <HallFilter cities={cities} bounds={bounds} />

        <section aria-label="Search results" className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-muted" aria-live="polite">
              <span className="text-ink">{data?.total ?? 0}</span> halls found
            </p>
            <SortSelect />
          </div>

          {dbError ? (
            <EmptyState title="Can't reach the database" description="Check MONGODB_URI in your .env file and restart the server." />
          ) : halls.length === 0 ? (
            <EmptyState
              title="No halls match your filters"
              description="Try a wider budget, a different date or fewer facilities."
              action={
                <LinkButton href="/halls" variant="dark" size="md">
                  Clear all filters
                </LinkButton>
              }
            />
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {halls.map((h, i) => (
                  <HallCard key={h._id} hall={h} index={i} priority={i < 3} />
                ))}
              </div>
              <Pagination page={data!.page} pages={data!.pages} basePath="/halls" query={q} />
            </>
          )}
        </section>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
