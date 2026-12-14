'use client';

import * as React from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/card';
import { formatDate } from '@/lib/utils';

interface Entry {
  _id: string;
  startDate: string;
  endDate: string;
  eventType: string;
  guestCount: number;
  position: number;
  status: 'waiting' | 'promoted' | 'expired';
  createdAt: string;
  hallId: { _id: string; name: string; slug: string; city: string } | null;
  userId: { name: string; email: string; phone?: string } | null;
}

/** Waitlist for the customer (own position) or admin (queue per hall). */
export function WaitlistList({ role }: { role: 'user' | 'admin' | 'super-admin' }) {
  const [items, setItems] = React.useState<Entry[] | null>(null);
  const [busy, setBusy] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    try {
      const res = await fetch('/api/waitlist');
      const json = await res.json();
      setItems(res.ok ? json.data : []);
    } catch {
      toast.error('Could not load the waitlist');
      setItems([]);
    }
  }, []);
  React.useEffect(() => {
    load();
  }, [load]);

  const leave = async (id: string) => {
    if (!window.confirm(role === 'user' ? 'Leave the waitlist?' : 'Remove this person from the waitlist?')) return;
    setBusy(id);
    try {
      const res = await fetch(`/api/waitlist?id=${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      toast.success('Removed from the waitlist');
      await load();
    } catch (e) {
      toast.error((e as Error).message || 'Could not update');
    } finally {
      setBusy(null);
    }
  };

  if (items === null)
    return (
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
    );
  if (!items.length)
    return (
      <EmptyState
        title="The waitlist is empty"
        description={role === 'user' ? 'When a hall is booked on your date you can join its queue and we will email you if it frees up.' : 'Customers who want a booked date will queue here.'}
        action={
          role === 'user' ? (
            <Link href="/halls" className="btn btn-dark btn-md">
              Browse halls
            </Link>
          ) : undefined
        }
      />
    );

  return (
    <ul className="flex flex-col gap-3">
      {items.map((w) => (
        <li key={w._id} className="surface flex flex-wrap items-center gap-4 p-4 sm:p-5">
          <span
            aria-label={w.status === 'waiting' ? `Position ${w.position}` : w.status}
            className="inline-flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#C48A92] to-[#6E3F49] text-white"
          >
            {w.status === 'waiting' ? (
              <>
                <span className="text-[10px] font-bold uppercase leading-none opacity-80">No.</span>
                <span className="font-serif text-2xl leading-none">{w.position}</span>
              </>
            ) : (
              <span className="text-xs font-extrabold">{w.status === 'promoted' ? 'GO' : '—'}</span>
            )}
          </span>
          <div className="flex min-w-0 flex-[2_1_220px] flex-col gap-0.5">
            <Link href={`/halls/${w.hallId?.slug ?? ''}`} className="truncate font-serif text-xl hover:text-mauve-deep">
              {w.hallId?.name ?? 'Hall'}
            </Link>
            <span className="text-sm text-muted">
              {formatDate(w.startDate)}
              {w.startDate.slice(0, 10) !== w.endDate.slice(0, 10) && ` → ${formatDate(w.endDate)}`} · {w.eventType} · {w.guestCount} guests
            </span>
            {role !== 'user' && w.userId && (
              <span className="text-xs text-muted">
                {w.userId.name} · {w.userId.email}
                {w.userId.phone ? ` · ${w.userId.phone}` : ''}
              </span>
            )}
          </div>
          <StatusBadge status={w.status} />
          <div className="flex gap-2">
            {role === 'user' && w.status === 'promoted' && w.hallId && (
              <Link href={`/halls/${w.hallId.slug}`} className="btn btn-primary btn-sm">
                Book now
              </Link>
            )}
            {w.status === 'waiting' && (
              <Button size="sm" variant="danger" loading={busy === w._id} onClick={() => leave(w._id)}>
                <LogOut className="h-4 w-4" /> {role === 'user' ? 'Leave' : 'Remove'}
              </Button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
