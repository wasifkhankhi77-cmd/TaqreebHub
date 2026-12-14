'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { typedResolver } from '@/lib/forms';
import { toast } from 'sonner';
import { Check, CheckCheck, Search, Star, X, Ban, Wallet } from 'lucide-react';
import { reviewSchema, type ReviewInput } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/form';
import { Modal } from '@/components/ui/modal';
import { StatusBadge } from '@/components/ui/badge';
import { StarInput } from '@/components/ui/stars';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/card';
import { cn, formatDate, formatPKR, BOOKING_STATUSES } from '@/lib/utils';

type Role = 'user' | 'admin' | 'super-admin';

interface Booking {
  _id: string;
  bookingId: string;
  startDate: string;
  endDate: string;
  eventType: string;
  guestCount: number;
  finalPrice: number;
  advancePaid: number;
  paymentStatus?: 'unpaid' | 'pending' | 'paid' | 'failed';
  status: string;
  rejectionReason?: string;
  specialRequests?: string;
  hallId: { _id: string; name: string; slug: string; city: string; images: string[] } | null;
  userId: { _id: string; name: string; email: string; phone?: string } | null;
}

async function api(url: string, init?: RequestInit) {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...init });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? 'Something went wrong');
  return json.data;
}

export function BookingTable({ role }: { role: Role }) {
  const [rows, setRows] = React.useState<Booking[] | null>(null);
  const [reviewed, setReviewed] = React.useState<Set<string>>(new Set());
  const [filter, setFilter] = React.useState<string>('all');
  const [q, setQ] = React.useState('');
  const [busy, setBusy] = React.useState<string | null>(null);
  const [rejecting, setRejecting] = React.useState<Booking | null>(null);
  const [reason, setReason] = React.useState('');
  const [reviewing, setReviewing] = React.useState<Booking | null>(null);
  const [paying, setPaying] = React.useState<Booking | null>(null);

  const load = React.useCallback(async () => {
    try {
      setRows(await api('/api/bookings'));
      if (role === 'user') {
        const reviews: { bookingId: string }[] = await api('/api/reviews');
        setReviewed(new Set(reviews.map((r) => String(r.bookingId))));
      }
    } catch (e) {
      toast.error((e as Error).message);
      setRows([]);
    }
  }, [role]);
  React.useEffect(() => {
    load();
  }, [load]);

  // Result message after returning from JazzCash (?payment=success|failed|error)
  React.useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const result = sp.get('payment');
    if (!result) return;
    if (result === 'success') toast.success('Payment received. Your advance is paid.');
    else if (result === 'failed') toast.error('Payment was not completed. You can try again.');
    else toast.error('We could not confirm your payment. If money was deducted, contact support.');
    window.history.replaceState(null, '', window.location.pathname);
  }, []);

  const setStatus = async (b: Booking, status: string, rejectionReason?: string) => {
    setBusy(b._id);
    try {
      await api(`/api/bookings/${b._id}`, { method: 'PATCH', body: JSON.stringify({ status, rejectionReason }) });
      toast.success(`Booking ${status}`);
      setRejecting(null);
      setReason('');
      await load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  if (rows === null) {
    return (
      <div className="flex flex-col gap-3" aria-busy="true">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
    );
  }

  const counts: Record<string, number> = { all: rows.length };
  BOOKING_STATUSES.forEach((s) => (counts[s] = rows.filter((r) => r.status === s).length));
  const needle = q.trim().toLowerCase();
  const filtered = rows.filter(
    (r) =>
      (filter === 'all' || r.status === filter) &&
      (!needle || [r.bookingId, r.hallId?.name, r.userId?.name, r.eventType].some((x) => x?.toLowerCase().includes(needle)))
  );
  const isAdmin = role !== 'user';

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Filter by status" className="flex flex-wrap gap-2">
          {(['all', ...BOOKING_STATUSES] as string[]).map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={filter === s}
              onClick={() => setFilter(s)}
              className={cn(
                'inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-sm font-bold capitalize transition',
                filter === s ? 'btn-primary' : 'border border-line bg-card/70 text-muted hover:text-ink'
              )}
            >
              {s}
              <span className={cn('rounded-full px-2 text-xs', filter === s ? 'bg-white/25' : 'bg-sand')}>{counts[s]}</span>
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <label htmlFor="bk-search" className="sr-only">
            Search bookings
          </label>
          <Input id="bk-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search bookings" className="min-h-[44px] ps-10" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No bookings here"
          description={role === 'user' ? 'Find a hall and make your first booking.' : 'Bookings for your halls will appear here.'}
          action={
            role === 'user' ? (
              <Link href="/halls" className="btn btn-dark btn-md">
                Browse halls
              </Link>
            ) : undefined
          }
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {filtered.map((b) => (
            <li key={b._id} className="surface flex flex-wrap items-center gap-4 p-4 sm:p-5">
              <div className="relative hidden h-16 w-20 shrink-0 overflow-hidden rounded-2xl bg-sand sm:block">
                {b.hallId?.images?.[0] && <Image src={b.hallId.images[0]} alt={b.hallId.name} fill sizes="80px" className="object-cover" />}
              </div>
              <div className="flex min-w-0 flex-[2_1_220px] flex-col gap-0.5">
                <span className="text-xs font-extrabold tracking-wider text-muted">{b.bookingId}</span>
                <Link href={`/halls/${b.hallId?.slug ?? ''}`} className="truncate font-serif text-xl hover:text-mauve-deep">
                  {b.hallId?.name ?? 'Deleted hall'}
                </Link>
                <span className="text-sm text-muted">
                  {formatDate(b.startDate)}
                  {b.startDate.slice(0, 10) !== b.endDate.slice(0, 10) && ` → ${formatDate(b.endDate)}`} · {b.eventType} · {b.guestCount} guests
                </span>
                {isAdmin && b.userId && (
                  <span className="text-xs text-muted">
                    {b.userId.name} · {b.userId.email}
                    {b.userId.phone ? ` · ${b.userId.phone}` : ''}
                  </span>
                )}
                {b.rejectionReason && b.status === 'rejected' && <span className="mt-1 text-xs font-semibold text-danger">Reason: {b.rejectionReason}</span>}
              </div>
              <div className="flex flex-col items-start gap-1.5 sm:items-end">
                <StatusBadge status={b.status} />
                <span className="font-serif text-2xl leading-none">{formatPKR(b.finalPrice)}</span>
                <span className="text-xs text-muted">Advance {formatPKR(b.advancePaid)}</span>
                <PaymentBadge status={b.paymentStatus} />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isAdmin && b.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      aria-label={`Reject ${b.bookingId}`}
                      title="Reject"
                      disabled={busy === b._id}
                      onClick={() => setRejecting(b)}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-danger/35 bg-[#FBE3E0] text-[#B3261E] transition hover:brightness-95 disabled:opacity-50"
                    >
                      <X className="h-[18px] w-[18px]" strokeWidth={2.4} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Approve ${b.bookingId}`}
                      title="Approve"
                      disabled={busy === b._id}
                      onClick={() => setStatus(b, 'approved')}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-success text-white transition hover:brightness-110 disabled:opacity-50"
                    >
                      <Check className="h-[18px] w-[18px]" strokeWidth={2.4} />
                    </button>
                  </>
                )}
                {isAdmin && b.status === 'approved' && (
                  <Button size="sm" variant="glass" loading={busy === b._id} onClick={() => setStatus(b, 'completed')}>
                    <CheckCheck className="h-4 w-4" /> Mark completed
                  </Button>
                )}
                {(b.status === 'pending' || b.status === 'approved') && (
                  <Button
                    size="sm"
                    variant="danger"
                    loading={busy === b._id}
                    onClick={() => {
                      if (window.confirm('Cancel this booking? Dates will be released to the waitlist.')) setStatus(b, 'cancelled');
                    }}
                  >
                    <Ban className="h-4 w-4" /> Cancel
                  </Button>
                )}
                {role === 'user' && (b.status === 'pending' || b.status === 'approved') && b.paymentStatus !== 'paid' && b.advancePaid > 0 && (
                  <Button size="sm" variant="primary" onClick={() => setPaying(b)}>
                    <Wallet className="h-4 w-4" /> Pay advance
                  </Button>
                )}
                {role === 'user' && b.status === 'completed' && !reviewed.has(b._id) && (
                  <Button size="sm" variant="primary" onClick={() => setReviewing(b)}>
                    <Star className="h-4 w-4" /> Review
                  </Button>
                )}
                {role === 'user' && b.status === 'completed' && reviewed.has(b._id) && <span className="text-xs font-bold text-success">Reviewed ✓</span>}
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!rejecting} onClose={() => setRejecting(null)} title="Reject booking" description={rejecting ? `${rejecting.bookingId} · ${rejecting.hallId?.name ?? ''}` : ''}>
        <div className="flex flex-col gap-4">
          <Field label="Reason (sent to the customer)" htmlFor="reject-reason" error={reason && reason.trim().length < 3 ? 'Please give a short reason' : undefined}>
            <Textarea id="reject-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. The hall is reserved for maintenance on those dates." />
          </Field>
          <div className="flex justify-end gap-3">
            <Button variant="glass" onClick={() => setRejecting(null)}>
              Back
            </Button>
            <Button variant="danger" disabled={reason.trim().length < 3} loading={busy === rejecting?._id} onClick={() => rejecting && setStatus(rejecting, 'rejected', reason.trim())}>
              Reject booking
            </Button>
          </div>
        </div>
      </Modal>

      <PayModal
        booking={paying}
        onClose={() => setPaying(null)}
        onDone={() => {
          setPaying(null);
          load();
        }}
      />

      <ReviewModal
        booking={reviewing}
        onClose={() => setReviewing(null)}
        onDone={() => {
          setReviewing(null);
          load();
        }}
      />
    </div>
  );
}

function PaymentBadge({ status }: { status?: string }) {
  if (!status || status === 'unpaid') return <span className="text-xs font-semibold text-muted">Advance unpaid</span>;
  const map: Record<string, { label: string; cls: string }> = {
    paid: { label: 'Advance paid ✓', cls: 'text-success' },
    pending: { label: 'Payment pending', cls: 'text-[#8A6A12]' },
    failed: { label: 'Payment failed', cls: 'text-danger' },
  };
  const m = map[status];
  return m ? <span className={cn('text-xs font-bold', m.cls)}>{m.label}</span> : null;
}

type InitResult =
  | { mode: 'jazzcash'; action: string; fields: Record<string, string>; amount: number }
  | { mode: 'demo'; bookingId: string; amount: number };

function PayModal({ booking, onClose, onDone }: { booking: Booking | null; onClose: () => void; onDone: () => void }) {
  const [loading, setLoading] = React.useState(false);
  const [demo, setDemo] = React.useState<{ bookingId: string; amount: number } | null>(null);

  React.useEffect(() => {
    if (!booking) {
      setDemo(null);
      setLoading(false);
    }
  }, [booking]);

  const start = async () => {
    if (!booking) return;
    setLoading(true);
    try {
      const r: InitResult = await api('/api/payments/jazzcash/initiate', { method: 'POST', body: JSON.stringify({ bookingId: booking._id }) });
      if (r.mode === 'demo') {
        setDemo({ bookingId: r.bookingId, amount: r.amount });
        setLoading(false);
        return;
      }
      // Real JazzCash: hand the browser over with a signed POST form.
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = r.action;
      Object.entries(r.fields).forEach(([k, v]) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = k;
        input.value = v;
        form.appendChild(input);
      });
      document.body.appendChild(form);
      form.submit();
    } catch (e) {
      toast.error((e as Error).message);
      setLoading(false);
    }
  };

  const finishDemo = async (result: 'success' | 'failed') => {
    if (!demo) return;
    setLoading(true);
    try {
      await api('/api/payments/demo/confirm', { method: 'POST', body: JSON.stringify({ bookingId: demo.bookingId, result }) });
      if (result === 'success') toast.success('Demo payment completed. Advance marked as paid.');
      else toast.error('Demo payment failed.');
      onDone();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={!!booking} onClose={onClose} title="Pay advance" description={booking ? `${booking.bookingId} · ${booking.hallId?.name ?? ''}` : ''}>
      {booking && (
        <div className="flex flex-col gap-5">
          <div className="surface-sand flex items-center justify-between gap-4 p-5">
            <div className="flex flex-col">
              <span className="text-sm text-muted">Advance to pay</span>
              <span className="font-serif text-3xl">{formatPKR(booking.advancePaid)}</span>
            </div>
            <span className="rounded-full bg-card px-4 py-2 text-sm font-extrabold tracking-wide text-mauve">JazzCash</span>
          </div>

          {demo ? (
            <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-line p-4">
              <p className="text-sm font-semibold">Demo mode: no real money is charged.</p>
              <p className="text-sm text-muted">This screen stands in for the JazzCash page so you can show the full flow.</p>
              <div className="flex flex-wrap justify-end gap-3">
                <Button variant="danger" size="sm" disabled={loading} onClick={() => finishDemo('failed')}>
                  Simulate failure
                </Button>
                <Button variant="primary" size="sm" loading={loading} onClick={() => finishDemo('success')}>
                  Simulate success
                </Button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm text-muted">You will be taken to JazzCash to pay securely with your JazzCash account or card, then brought back here.</p>
              <div className="flex justify-end gap-3">
                <Button variant="glass" onClick={onClose}>
                  Back
                </Button>
                <Button variant="primary" loading={loading} onClick={start}>
                  Continue to JazzCash
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </Modal>
  );
}

function ReviewModal({ booking, onClose, onDone }: { booking: Booking | null; onClose: () => void; onDone: () => void }) {
  const [rating, setRating] = React.useState(0);
  const [saving, setSaving] = React.useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ReviewInput, unknown, { bookingId: string; rating: number; comment: string }>({
    resolver: typedResolver<ReviewInput, { bookingId: string; rating: number; comment: string }>(reviewSchema),
    defaultValues: { bookingId: '', rating: 0, comment: '' },
  });

  React.useEffect(() => {
    if (booking) {
      reset({ bookingId: booking._id, rating: 0, comment: '' });
      setRating(0);
    }
  }, [booking, reset]);

  const onSubmit = async (values: { bookingId: string; rating: number; comment: string }) => {
    setSaving(true);
    try {
      await api('/api/reviews', { method: 'POST', body: JSON.stringify(values) });
      toast.success('Thank you for your review!');
      onDone();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={!!booking} onClose={onClose} title="Rate your experience" description={booking?.hallId?.name}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <input type="hidden" {...register('bookingId')} />
        <Field label="Your rating" htmlFor="rating" error={errors.rating?.message}>
          <StarInput
            value={rating}
            onChange={(v) => {
              setRating(v);
              setValue('rating', v, { shouldValidate: true });
            }}
          />
        </Field>
        <Field label="Your review" htmlFor="comment" error={errors.comment?.message}>
          <Textarea id="comment" placeholder="How was the hall, staff and service?" {...register('comment')} />
        </Field>
        <div className="flex justify-end gap-3">
          <Button variant="glass" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={saving}>
            Submit review
          </Button>
        </div>
      </form>
    </Modal>
  );
}
