import * as React from 'react';
import { format } from 'date-fns';

/** Dashboard page title: small date line, serif H1 with an italic mauve emphasis word, optional actions. */
export function PageHeader({
  title,
  emphasis,
  subtitle,
  actions,
}: {
  title: string;
  emphasis?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-[13px] font-bold text-muted">{subtitle ?? format(new Date(), 'EEEE, d MMMM')}</span>
        <h1 className="font-serif text-[clamp(32px,3.6vw,46px)] font-normal leading-[1.05] tracking-tight">
          {title} {emphasis && <em className="text-mauve">{emphasis}</em>}
        </h1>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}
