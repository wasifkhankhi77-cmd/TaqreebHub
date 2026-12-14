'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';
import { Eye, EyeOff, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/card';
import { formatPKR } from '@/lib/utils';

interface HallRow {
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
  isActive: boolean;
}

/** Hall list with edit / availability toggle / delete. Admin sees own halls, super admin sees all (enforced by the API). */
export function HallsManager({ basePath }: { basePath: '/admin/halls' | '/super-admin/halls' }) {
  const [halls, setHalls] = React.useState<HallRow[] | null>(null);
  const [busy, setBusy] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    try {
      const res = await fetch('/api/halls?mine=1&limit=100');
      const json = await res.json();
      setHalls(res.ok ? json.data.items : []);
    } catch {
      toast.error('Could not load halls');
      setHalls([]);
    }
  }, []);
  React.useEffect(() => {
    load();
  }, [load]);

  const toggle = async (h: HallRow) => {
    setBusy(h._id);
    try {
      const res = await fetch(`/api/halls/${h._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isActive: !h.isActive }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      toast.success(h.isActive ? 'Hall hidden from search' : 'Hall is live');
      await load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const remove = async (h: HallRow) => {
    if (!window.confirm(`Delete “${h.name}” permanently? This also removes its waitlist and reviews.`)) return;
    setBusy(h._id);
    try {
      const res = await fetch(`/api/halls/${h._id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      toast.success('Hall deleted');
      await load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  if (halls === null)
    return (
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
    );

  if (!halls.length)
    return (
      <EmptyState
        title="No halls yet"
        description="Add your first hall to start receiving bookings."
        action={
          <Link href={`${basePath}/new`} className="btn btn-primary btn-md">
            <Plus className="h-[18px] w-[18px]" /> Add hall
          </Link>
        }
      />
    );

  return (
    <ul className="flex flex-col gap-3">
      {halls.map((h) => (
        <li key={h._id} className="surface flex flex-wrap items-center gap-4 p-4 sm:p-5">
          <span className="relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl bg-sand">
            {h.images[0] && <Image src={h.images[0]} alt={h.name} fill sizes="112px" className="object-cover" />}
          </span>
          <div className="flex min-w-0 flex-[2_1_220px] flex-col gap-1">
            <Link href={`/halls/${h.slug}`} className="truncate font-serif text-xl hover:text-mauve-deep">
              {h.name}
            </Link>
            <span className="text-sm text-muted">
              {h.city} · {h.capacityMin}–{h.capacityMax} guests · {formatPKR(h.basePrice)}/day
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
              <Star className="h-3.5 w-3.5 fill-[#E0A458] text-[#E0A458]" />
              {h.totalReviews ? `${h.avgRating.toFixed(1)} (${h.totalReviews})` : 'No reviews'}
            </span>
          </div>
          <StatusBadge status={h.isActive ? 'active' : 'inactive'} />
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="glass" loading={busy === h._id} onClick={() => toggle(h)} aria-label={h.isActive ? 'Hide hall' : 'Show hall'}>
              {h.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {h.isActive ? 'Hide' : 'Show'}
            </Button>
            <Link href={`${basePath}/${h._id}/edit`} className="btn btn-primary btn-sm">
              <Pencil className="h-4 w-4" /> Edit
            </Link>
            <Button size="sm" variant="danger" loading={busy === h._id} onClick={() => remove(h)} aria-label={`Delete ${h.name}`}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
