'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Check, Minus, X, Trophy } from 'lucide-react';
import { useCompare, useLang } from '@/components/providers/Providers';
import { Stars } from '@/components/ui/stars';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/card';
import { LinkButton } from '@/components/ui/button';
import { FACILITIES, cn, formatPKR } from '@/lib/utils';

interface H {
  _id: string;
  slug: string;
  name: string;
  city: string;
  images: string[];
  basePrice: number;
  capacityMin: number;
  capacityMax: number;
  avgRating: number;
  totalReviews: number;
  facilities: string[];
  eventTypes: string[];
}

export function CompareTable() {
  const { items, remove } = useCompare();
  const { t } = useLang();
  const [halls, setHalls] = React.useState<H[]>([]);
  const [loading, setLoading] = React.useState(true);
  const key = items.map((i) => i.id).join(',');

  React.useEffect(() => {
    if (!key) {
      setHalls([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/halls?ids=${key}`)
      .then((r) => r.json())
      .then((j) => {
        if (cancelled || !j.success) return;
        const order = key.split(',');
        const list: H[] = j.data.items;
        setHalls(order.map((id) => list.find((h) => h._id === id)).filter(Boolean) as H[]);
      })
      .catch(() => undefined)
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [key]);

  if (loading && items.length) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        {items.map((i) => (
          <Skeleton key={i.id} className="h-80" />
        ))}
      </div>
    );
  }

  if (halls.length < 1) {
    return (
      <EmptyState
        title="Nothing to compare yet"
        description="Add up to 3 halls with the “Compare” button on any hall card, then come back here."
        action={
          <LinkButton href="/halls" variant="dark">
            Browse halls
          </LinkButton>
        }
      />
    );
  }

  // best value = lowest price per guest (at max capacity)
  const perGuest = halls.map((h) => h.basePrice / Math.max(1, h.capacityMax));
  const bestIdx = perGuest.indexOf(Math.min(...perGuest));
  const minPrice = Math.min(...halls.map((h) => h.basePrice));
  const maxCap = Math.max(...halls.map((h) => h.capacityMax));
  const maxRating = Math.max(...halls.map((h) => h.avgRating));

  const allFacilities = Array.from(new Set([...FACILITIES, ...halls.flatMap((h) => h.facilities)]));

  const Row = ({ label, children }: { label: string; children: (h: H, i: number) => React.ReactNode }) => (
    <tr className="border-t border-line">
      <th scope="row" className="sticky start-0 z-[1] bg-card px-5 py-4 text-start text-sm font-bold text-muted">
        {label}
      </th>
      {halls.map((h, i) => (
        <td key={h._id} className={cn('px-5 py-4 align-top text-[15px]', i === bestIdx && 'bg-mauve/[0.07]')}>
          {children(h, i)}
        </td>
      ))}
    </tr>
  );

  return (
    <div className="flex flex-col gap-4">
      {halls.length < 2 && <p className="rounded-2xl bg-[#FCEBC8] px-5 py-3 text-sm font-semibold text-[#7A4800]">Add at least one more hall to compare side by side.</p>}
      <div className="surface overflow-x-auto p-0">
        <table className="w-full min-w-[640px] border-collapse">
          <caption className="sr-only">Side by side hall comparison</caption>
          <thead>
            <tr>
              <th className="w-[160px] bg-card px-5 py-5" />
              {halls.map((h, i) => (
                <th key={h._id} scope="col" className={cn('min-w-[220px] px-5 py-5 text-start align-top', i === bestIdx && 'bg-mauve/[0.07]')}>
                  <div className="flex flex-col gap-3">
                    {i === bestIdx && halls.length > 1 && (
                      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-mauve px-3 py-1 text-xs font-extrabold text-white">
                        <Trophy className="h-3.5 w-3.5" /> {t('compare.best')}
                      </span>
                    )}
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand">
                      {h.images[0] && <Image src={h.images[0]} alt={`${h.name} in ${h.city}`} fill sizes="260px" className="object-cover" />}
                    </div>
                    <Link href={`/halls/${h.slug}`} className="font-serif text-xl font-normal leading-tight hover:text-mauve-deep">
                      {h.name}
                    </Link>
                    <button type="button" onClick={() => remove(h._id)} className="inline-flex w-fit items-center gap-1 text-xs font-bold text-danger">
                      <X className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <Row label="Price per day">
              {(h) => (
                <span className="flex items-center gap-2">
                  <span className="font-serif text-2xl">{formatPKR(h.basePrice)}</span>
                  {h.basePrice === minPrice && halls.length > 1 && <span className="rounded-full bg-[#D6F1E3] px-2 py-0.5 text-[11px] font-extrabold text-[#0B6B42]">Lowest</span>}
                </span>
              )}
            </Row>
            <Row label="Price per guest">{(h) => <span className="font-semibold">{formatPKR(h.basePrice / Math.max(1, h.capacityMax))}</span>}</Row>
            <Row label="City">{(h) => h.city}</Row>
            <Row label="Capacity">
              {(h) => (
                <span className="flex items-center gap-2">
                  {h.capacityMin}–{h.capacityMax}
                  {h.capacityMax === maxCap && halls.length > 1 && <span className="rounded-full bg-[#D6F1E3] px-2 py-0.5 text-[11px] font-extrabold text-[#0B6B42]">Largest</span>}
                </span>
              )}
            </Row>
            <Row label="Rating">
              {(h) => (
                <span className="flex flex-col gap-1">
                  <Stars value={h.avgRating} />
                  <span className="text-xs text-muted">
                    {h.totalReviews ? `${h.avgRating.toFixed(1)} from ${h.totalReviews} reviews` : 'No reviews yet'}
                    {h.avgRating === maxRating && h.avgRating > 0 && halls.length > 1 ? ' · Top rated' : ''}
                  </span>
                </span>
              )}
            </Row>
            <Row label="Event types">{(h) => <span className="text-muted">{h.eventTypes.join(', ')}</span>}</Row>
            {allFacilities.map((f) => (
              <Row key={f} label={f}>
                {(h) =>
                  h.facilities.includes(f) ? (
                    <Check className="h-5 w-5 text-success" aria-label="Included" />
                  ) : (
                    <Minus className="h-5 w-5 text-ink/25" aria-label="Not included" />
                  )
                }
              </Row>
            ))}
            <tr className="border-t border-line">
              <td className="px-5 py-5" />
              {halls.map((h) => (
                <td key={h._id} className="px-5 py-5">
                  <LinkButton href={`/halls/${h.slug}`} variant="primary" size="sm">
                    Book this hall
                  </LinkButton>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted">“Best value” highlights the hall with the lowest price per guest at full capacity.</p>
    </div>
  );
}
