'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { typedResolver } from '@/lib/forms';
import { Search } from 'lucide-react';
import { useLang } from '@/components/providers/Providers';

const schema = z.object({
  city: z.string().optional(),
  date: z.string().optional(),
  guests: z.coerce.number().int().min(0).max(5000).optional().or(z.literal('')),
});
type Values = z.input<typeof schema>;

/** Hero search: glass pill with city, date and guests. Sends the user to /halls with filters in the URL. */
export function HeroSearch({ cities }: { cities: string[] }) {
  const router = useRouter();
  const { t } = useLang();
  const { register, handleSubmit } = useForm<Values>({ resolver: typedResolver<Values>(schema), defaultValues: { city: '', date: '', guests: '' } });
  const today = new Date().toISOString().slice(0, 10);

  const onSubmit = (v: Values) => {
    const sp = new URLSearchParams();
    if (v.city) sp.set('city', v.city);
    if (v.date) sp.set('date', v.date);
    if (v.guests) sp.set('minCapacity', String(v.guests));
    router.push(`/halls${sp.toString() ? `?${sp}` : ''}`);
  };

  const cell = 'flex min-w-0 flex-1 basis-[130px] flex-col gap-0.5 px-5 py-3';
  const lbl = 'text-[11px] font-bold uppercase tracking-[0.16em] text-muted';
  const inp = 'w-full bg-transparent text-[15px] font-semibold text-ink outline-none placeholder:text-muted/70';

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      role="search"
      aria-label="Search halls"
      className="glass flex flex-wrap items-center gap-1 rounded-[32px] p-2 sm:rounded-full"
    >
      <div className={cell}>
        <label htmlFor="hs-city" className={lbl}>
          {t('search.where')}
        </label>
        <select id="hs-city" className={inp} {...register('city')}>
          <option value="">Any city</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className={`${cell} sm:border-s sm:border-line`}>
        <label htmlFor="hs-date" className={lbl}>
          {t('search.when')}
        </label>
        <input id="hs-date" type="date" min={today} className={inp} {...register('date')} />
      </div>
      <div className={`${cell} sm:border-s sm:border-line`}>
        <label htmlFor="hs-guests" className={lbl}>
          {t('search.guests')}
        </label>
        <input id="hs-guests" type="number" min={0} inputMode="numeric" placeholder="e.g. 300" className={inp} {...register('guests')} />
      </div>
      <button type="submit" className="btn btn-primary btn-lg w-full sm:w-auto">
        <Search className="h-5 w-5" aria-hidden="true" />
        {t('search.button')}
      </button>
    </form>
  );
}
