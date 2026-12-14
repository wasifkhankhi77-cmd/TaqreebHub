'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { typedResolver } from '@/lib/forms';
import { toast } from 'sonner';
import { CalendarX2, CheckCircle2, Hourglass } from 'lucide-react';
import { bookingSchema, type BookingInput, type BookingValues } from '@/lib/validators';
import { Button, buttonClass } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/form';
import { PriceBreakdown, type BreakdownData } from '@/components/bookings/PriceBreakdown';
import { useLang } from '@/components/providers/Providers';
import { formatDate } from '@/lib/utils';

interface Props {
  hall: { _id: string; name: string; capacityMin: number; capacityMax: number; eventTypes: string[]; basePrice: number };
  /** Upcoming blocked date ranges (pending + approved bookings). Used for instant availability feedback. */
  blocked: { start: string; end: string }[];
}

function overlaps(blocked: Props['blocked'], start: string, end: string) {
  if (!start || !end) return false;
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  return blocked.some((b) => new Date(b.start).getTime() <= e && new Date(b.end).getTime() >= s);
}

export function BookingForm({ hall, blocked }: Props) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { t } = useLang();
  const today = new Date().toISOString().slice(0, 10);
  const [price, setPrice] = React.useState<BreakdownData | null>(null);
  const [priceLoading, setPriceLoading] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [joined, setJoined] = React.useState<number | null>(null);
  const [done, setDone] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<BookingInput, unknown, BookingValues>({
    resolver: typedResolver<BookingInput, BookingValues>(bookingSchema),
    defaultValues: {
      hallId: hall._id,
      startDate: '',
      endDate: '',
      eventType: hall.eventTypes[0] ?? '',
      guestCount: Math.min(hall.capacityMax, Math.max(hall.capacityMin, 100)),
      specialRequests: '',
    },
  });

  const startDate = watch('startDate');
  const endDate = watch('endDate');
  const unavailable = overlaps(blocked, startDate, endDate);
  const validRange = !!startDate && !!endDate && new Date(endDate) >= new Date(startDate);

  // live price: recalculated on every date change (debounced)
  React.useEffect(() => {
    if (!validRange) {
      setPrice(null);
      return;
    }
    const ctrl = new AbortController();
    const id = setTimeout(async () => {
      setPriceLoading(true);
      try {
        const res = await fetch('/api/pricing/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ hallId: hall._id, startDate, endDate }),
          signal: ctrl.signal,
        });
        const json = await res.json();
        if (json.success) setPrice(json.data);
      } catch {
        /* aborted or offline: keep the previous price */
      } finally {
        setPriceLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(id);
      ctrl.abort();
    };
  }, [startDate, endDate, validRange, hall._id]);

  const guard = (): boolean => {
    if (status !== 'authenticated') {
      router.push(`/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`);
      return false;
    }
    if (session?.user?.role !== 'user') {
      toast.info('Please use a customer account to book halls.');
      return false;
    }
    return true;
  };

  const onBook = async (values: BookingValues) => {
    if (!guard()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? 'Could not create the booking');
        return;
      }
      setDone(json.data.bookingId);
      toast.success('Booking request sent! Check your email for confirmation.');
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const onWaitlist = handleSubmit(async (values) => {
    if (!guard()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hallId: hall._id,
          startDate: values.startDate,
          endDate: values.endDate,
          eventType: values.eventType,
          guestCount: values.guestCount,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? 'Could not join the waitlist');
        return;
      }
      setJoined(json.data.position);
      toast.success(`You are #${json.data.position} on the waitlist`);
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  });

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 p-4 text-center" role="status">
        <CheckCircle2 className="h-14 w-14 text-success" />
        <h3 className="font-serif text-2xl">Request sent!</h3>
        <p className="text-sm text-muted">
          Booking <b className="text-ink">{done}</b> is waiting for the hall owner&apos;s approval. We emailed you the details.
        </p>
        <Link href="/bookings" className={buttonClass('dark', 'md')}>
          View my bookings
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onBook)} noValidate className="flex flex-col gap-4" aria-label={`Book ${hall.name}`}>
      <input type="hidden" {...register('hallId')} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Start date" htmlFor="b-start" error={errors.startDate?.message}>
          <Input id="b-start" type="date" min={today} aria-invalid={!!errors.startDate} {...register('startDate')} />
        </Field>
        <Field label="End date" htmlFor="b-end" error={errors.endDate?.message}>
          <Input id="b-end" type="date" min={startDate || today} aria-invalid={!!errors.endDate} {...register('endDate')} />
        </Field>
      </div>

      <Field label="Event type" htmlFor="b-event" error={errors.eventType?.message}>
        <Select id="b-event" {...register('eventType')}>
          {hall.eventTypes.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </Select>
      </Field>

      <Field
        label="Number of guests"
        htmlFor="b-guests"
        error={errors.guestCount?.message}
        hint={`This hall fits ${hall.capacityMin}–${hall.capacityMax} guests`}
      >
        <Input id="b-guests" type="number" inputMode="numeric" min={hall.capacityMin} max={hall.capacityMax} {...register('guestCount')} />
      </Field>

      <Field label="Special requests (optional)" htmlFor="b-notes" error={errors.specialRequests?.message}>
        <Textarea id="b-notes" rows={3} placeholder="Stage setup, menu preferences, decoration…" {...register('specialRequests')} />
      </Field>

      {validRange && unavailable && (
        <div role="alert" className="flex gap-3 rounded-3xl bg-[#FADBD8] p-4 text-sm text-[#8C1D18]">
          <CalendarX2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>
            <b>Already booked</b> between {formatDate(startDate)} and {formatDate(endDate)}. Join the waitlist and we will email you the moment it frees up.
          </p>
        </div>
      )}

      {validRange && !unavailable && price && <PriceBreakdown data={price} />}
      {validRange && !unavailable && priceLoading && !price && <p className="text-sm text-muted">Calculating your price…</p>}

      {joined !== null ? (
        <div role="status" className="flex items-center gap-3 rounded-3xl bg-[#D6F1E3] p-4 text-sm text-[#0B6B42]">
          <Hourglass className="h-5 w-5 shrink-0" />
          <p>
            You are <b>#{joined}</b> in the queue.{' '}
            <Link href="/waitlist" className="font-bold underline">
              View waitlist
            </Link>
          </p>
        </div>
      ) : validRange && unavailable ? (
        <Button type="button" variant="dark" size="lg" loading={submitting} onClick={onWaitlist}>
          <Hourglass className="h-5 w-5" />
          {t('halls.waitlist')}
        </Button>
      ) : (
        <Button type="submit" variant="primary" size="lg" loading={submitting}>
          {t('halls.book')}
        </Button>
      )}

      {status === 'unauthenticated' && (
        <p className="text-center text-xs text-muted">
          You will be asked to{' '}
          <Link href="/login" className="font-bold text-mauve-deep underline">
            log in
          </Link>{' '}
          before booking.
        </p>
      )}
    </form>
  );
}
