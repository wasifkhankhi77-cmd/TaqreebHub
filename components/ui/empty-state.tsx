import * as React from 'react';

/** Friendly empty state with a small mauve illustration. */
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[28px] border border-dashed border-line bg-card/50 px-6 py-14 text-center">
      <svg width="120" height="96" viewBox="0 0 120 96" fill="none" aria-hidden="true">
        <rect x="14" y="30" width="92" height="56" rx="14" fill="rgb(var(--sand))" />
        <path d="M14 44a14 14 0 0 1 14-14h64a14 14 0 0 1 14 14" stroke="rgb(var(--mauve))" strokeWidth="2" opacity=".5" />
        <circle cx="60" cy="52" r="15" fill="rgb(var(--mauve) / .22)" />
        <path d="M54 52h12M60 46v12" stroke="rgb(var(--mauve))" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="96" cy="20" r="10" fill="#C48A92" />
        <circle cx="25" cy="16" r="6" fill="#9A5BC0" opacity=".7" />
      </svg>
      <div className="flex flex-col gap-1">
        <h3 className="font-serif text-2xl">{title}</h3>
        {description && <p className="max-w-sm text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
