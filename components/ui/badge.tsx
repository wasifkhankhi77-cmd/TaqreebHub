import { cn, STATUS_STYLES } from '@/lib/utils';

/** Pill status badge: pending, approved, rejected, cancelled, completed, waiting, promoted, paid… */
export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold capitalize',
        STATUS_STYLES[status] ?? 'bg-sand text-muted',
        className
      )}
    >
      {status}
    </span>
  );
}

export function Pill({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center rounded-full bg-sand px-3 py-1 text-xs font-semibold text-muted', className)}>
      {children}
    </span>
  );
}
