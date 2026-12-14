import { formatPKR, cn } from '@/lib/utils';

export interface BreakdownData {
  base: number;
  days: number;
  subtotal: number;
  surcharges: { label: string; percent: number; amount: number }[];
  discounts: { label: string; percent: number; amount: number }[];
  finalPrice: number;
  advancePercent?: number;
  advanceAmount?: number;
}

/** "Base price + Weekend surcharge = Total" breakdown. */
export function PriceBreakdown({ data, className }: { data: BreakdownData; className?: string }) {
  return (
    <dl className={cn('flex flex-col gap-2.5 rounded-3xl bg-sand p-5 text-sm', className)} aria-label="Price breakdown">
      <div className="flex justify-between gap-4">
        <dt className="text-muted">
          Base price ({formatPKR(data.base)} × {data.days} day{data.days > 1 ? 's' : ''})
        </dt>
        <dd className="font-semibold">{formatPKR(data.subtotal)}</dd>
      </div>
      {data.surcharges.map((s) => (
        <div key={s.label} className="flex justify-between gap-4">
          <dt className="text-muted">
            + {s.label} <span className="text-xs">({s.percent > 0 ? '+' : ''}{s.percent}%)</span>
          </dt>
          <dd className="font-semibold text-warning">+ {formatPKR(s.amount)}</dd>
        </div>
      ))}
      {data.discounts.map((s) => (
        <div key={s.label} className="flex justify-between gap-4">
          <dt className="text-muted">
            − {s.label} <span className="text-xs">({s.percent}%)</span>
          </dt>
          <dd className="font-semibold text-success">− {formatPKR(s.amount)}</dd>
        </div>
      ))}
      <div className="mt-1 flex items-end justify-between gap-4 border-t border-line pt-3">
        <dt className="font-bold">Total</dt>
        <dd className="font-serif text-[28px] leading-none">{formatPKR(data.finalPrice)}</dd>
      </div>
      {data.advanceAmount !== undefined && data.advancePercent !== undefined && (
        <div className="flex justify-between gap-4 text-xs text-muted">
          <dt>Advance to pay ({data.advancePercent}%)</dt>
          <dd className="font-bold text-ink">{formatPKR(data.advanceAmount)}</dd>
        </div>
      )}
    </dl>
  );
}
