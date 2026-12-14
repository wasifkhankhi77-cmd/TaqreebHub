import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type Tone = 'success' | 'warning' | 'mauve' | 'neutral' | 'danger';

const TONES: Record<Tone, string> = {
  success: 'bg-[#D6F1E3] text-[#0B6B42]',
  warning: 'bg-[#FCEBC8] text-[#7A4800]',
  mauve: 'bg-[#F1DDE0] text-[#6E3F49]',
  danger: 'bg-[#FADBD8] text-[#8C1D18]',
  neutral: 'bg-[#E8E2E0] text-[#5B4D51]',
};

/** KPI card from the design: label + round icon, big serif number, pill note. */
export function StatsCard({
  label,
  value,
  icon: Icon,
  note,
  tone = 'mauve',
  className,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  note?: string;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div className={cn('surface flex min-w-0 flex-col gap-3.5 p-[22px]', className)}>
      <div className="flex items-center justify-between gap-2.5">
        <span className="text-sm font-bold text-muted">{label}</span>
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-sand text-mauve">
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
        </span>
      </div>
      <span className="font-serif text-[40px] leading-none tabular-nums sm:text-[44px]">{value}</span>
      {note && <span className={cn('w-fit rounded-full px-2.5 py-1 text-xs font-extrabold', TONES[tone])}>{note}</span>}
    </div>
  );
}
