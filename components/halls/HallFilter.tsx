'use client';

import * as React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/form';
import { RangeSlider } from '@/components/ui/range-slider';
import { useLang } from '@/components/providers/Providers';
import { EVENT_TYPES, FACILITIES, cn, compactPKR } from '@/lib/utils';

interface Props {
  cities: string[];
  bounds: { minPrice: number; maxPrice: number; minCap: number; maxCap: number };
}

/**
 * Smart filter panel. Every change updates the URL, so the server re-queries MongoDB
 * (shareable, SEO-friendly links) while the UI responds instantly.
 */
export function HallFilter({ cities, bounds }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const { t } = useLang();
  const [pending, startTransition] = React.useTransition();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const priceMin = Math.floor(bounds.minPrice / 5000) * 5000;
  const priceMax = Math.max(priceMin + 5000, Math.ceil(bounds.maxPrice / 5000) * 5000);
  const capMin = 0;
  const capMax = Math.max(100, Math.ceil(bounds.maxCap / 50) * 50);

  const get = (k: string) => sp.get(k) ?? '';
  const [q, setQ] = React.useState(get('q'));
  const [price, setPrice] = React.useState<[number, number]>([Number(sp.get('minPrice')) || priceMin, Number(sp.get('maxPrice')) || priceMax]);
  const [cap, setCap] = React.useState<[number, number]>([Number(sp.get('minCapacity')) || capMin, Number(sp.get('maxCapacity')) || capMax]);
  const selectedFacilities = get('facilities') ? get('facilities').split(',') : [];

  // keep local state in sync when the URL changes (back button, reset)
  React.useEffect(() => {
    setQ(sp.get('q') ?? '');
    setPrice([Number(sp.get('minPrice')) || priceMin, Number(sp.get('maxPrice')) || priceMax]);
    setCap([Number(sp.get('minCapacity')) || capMin, Number(sp.get('maxCapacity')) || capMax]);
  }, [sp, priceMin, priceMax, capMax]);

  const push = React.useCallback(
    (patch: Record<string, string | undefined>) => {
      const next = new URLSearchParams(sp.toString());
      Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
      next.delete('page');
      startTransition(() => router.push(`${pathname}?${next.toString()}`, { scroll: false }));
    },
    [sp, pathname, router]
  );

  // debounce keyword typing
  React.useEffect(() => {
    if (q === (sp.get('q') ?? '')) return;
    const id = setTimeout(() => push({ q: q.trim() || undefined }), 400);
    return () => clearTimeout(id);
  }, [q, sp, push]);

  const toggleFacility = (f: string) => {
    const set = new Set(selectedFacilities);
    set.has(f) ? set.delete(f) : set.add(f);
    push({ facilities: [...set].join(',') || undefined });
  };

  const hasFilters = ['q', 'city', 'date', 'minCapacity', 'maxCapacity', 'minPrice', 'maxPrice', 'eventType', 'facilities', 'rating'].some((k) => sp.get(k));
  const today = new Date().toISOString().slice(0, 10);

  const panel = (
    <div className="flex flex-col gap-6">
      <div className="relative">
        <Search className="pointer-events-none absolute start-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" aria-hidden="true" />
        <label htmlFor="f-q" className="sr-only">
          {t('common.search')}
        </label>
        <Input id="f-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Hall name, area, keyword…" className="ps-11" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <div className="flex flex-col gap-2">
          <label htmlFor="f-city" className="text-sm font-semibold">
            {t('filters.city')}
          </label>
          <Select id="f-city" value={get('city')} onChange={(e) => push({ city: e.target.value || undefined })}>
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="f-date" className="text-sm font-semibold">
            {t('filters.date')}
          </label>
          <Input id="f-date" type="date" min={today} value={get('date')} onChange={(e) => push({ date: e.target.value || undefined, endDate: undefined })} />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">{t('filters.capacity')}</span>
          <span className="font-bold text-mauve-deep">
            {cap[0]} – {cap[1]}
          </span>
        </div>
        <RangeSlider
          min={capMin}
          max={capMax}
          step={10}
          value={cap}
          onChange={setCap}
          labelMin="Minimum guests"
          labelMax="Maximum guests"
          onCommit={([a, b]) => push({ minCapacity: a > capMin ? String(a) : undefined, maxCapacity: b < capMax ? String(b) : undefined })}
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">{t('filters.budget')}</span>
          <span className="font-bold text-mauve-deep">
            {compactPKR(price[0])} – {compactPKR(price[1])}
          </span>
        </div>
        <RangeSlider
          min={priceMin}
          max={priceMax}
          step={5000}
          value={price}
          onChange={setPrice}
          labelMin="Minimum budget"
          labelMax="Maximum budget"
          onCommit={([a, b]) => push({ minPrice: a > priceMin ? String(a) : undefined, maxPrice: b < priceMax ? String(b) : undefined })}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="f-event" className="text-sm font-semibold">
          {t('filters.eventType')}
        </label>
        <Select id="f-event" value={get('eventType')} onChange={(e) => push({ eventType: e.target.value || undefined })}>
          <option value="">Any event</option>
          {EVENT_TYPES.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </Select>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold">{t('filters.facilities')}</legend>
        <div className="flex flex-wrap gap-2">
          {FACILITIES.map((f) => {
            const on = selectedFacilities.includes(f);
            return (
              <button
                key={f}
                type="button"
                onClick={() => toggleFacility(f)}
                aria-pressed={on}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-xs font-bold transition',
                  on ? 'border-transparent bg-mauve text-white' : 'border-line bg-card/70 text-muted hover:border-mauve hover:text-ink'
                )}
              >
                {f}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="f-rating" className="text-sm font-semibold">
          {t('filters.rating')}
        </label>
        <Select id="f-rating" value={get('rating')} onChange={(e) => push({ rating: e.target.value || undefined })}>
          <option value="">Any rating</option>
          <option value="4.5">4.5 ★ &amp; up</option>
          <option value="4">4.0 ★ &amp; up</option>
          <option value="3">3.0 ★ &amp; up</option>
        </Select>
      </div>

      {hasFilters && (
        <Button variant="glass" size="md" onClick={() => router.push(pathname, { scroll: false })}>
          <X className="h-4 w-4" />
          {t('common.reset')}
        </Button>
      )}
    </div>
  );

  return (
    <aside aria-label={t('common.filters')} className={cn('transition-opacity', pending && 'opacity-70')}>
      {/* mobile toggle */}
      <div className="mb-4 lg:hidden">
        <Button variant="glass" size="md" className="w-full" onClick={() => setMobileOpen((v) => !v)} aria-expanded={mobileOpen}>
          <SlidersHorizontal className="h-[18px] w-[18px]" />
          {t('common.filters')}
        </Button>
      </div>
      <div className={cn('surface p-6', !mobileOpen && 'hidden lg:block')}>{panel}</div>
    </aside>
  );
}
