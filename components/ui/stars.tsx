'use client';

import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Read-only star row. */
export function Stars({ value, size = 16, className }: { value: number; size?: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          width={size}
          height={size}
          aria-hidden="true"
          className={i <= Math.round(value) ? 'fill-[#E0A458] text-[#E0A458]' : 'text-ink/25'}
        />
      ))}
    </span>
  );
}

/** Interactive star picker (used in review forms). */
export function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div role="radiogroup" aria-label="Rating" className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${i} star${i > 1 ? 's' : ''}`}
          onClick={() => onChange(i)}
          className="rounded-full p-1 transition hover:scale-110"
        >
          <Star width={28} height={28} className={i <= value ? 'fill-[#E0A458] text-[#E0A458]' : 'text-ink/25'} />
        </button>
      ))}
    </div>
  );
}
