import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Server-friendly pagination: builds hrefs from the current query string. */
export function Pagination({
  page,
  pages,
  basePath,
  query,
}: {
  page: number;
  pages: number;
  basePath: string;
  query: Record<string, string | undefined>;
}) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    Object.entries(query).forEach(([k, v]) => v && k !== 'page' && sp.set(k, v));
    if (p > 1) sp.set('page', String(p));
    const s = sp.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const nums: (number | '…')[] = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== '…') nums.push('…');
  }
  const base = 'inline-flex h-11 min-w-[44px] items-center justify-center rounded-full px-3 text-sm font-bold transition';
  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      <Link
        href={href(Math.max(1, page - 1))}
        aria-label="Previous page"
        aria-disabled={page === 1}
        className={cn(base, 'btn-glass', page === 1 && 'pointer-events-none opacity-40')}
      >
        <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
      </Link>
      {nums.map((n, i) =>
        n === '…' ? (
          <span key={`e${i}`} className="px-1 text-muted">
            …
          </span>
        ) : (
          <Link
            key={n}
            href={href(n)}
            aria-current={n === page ? 'page' : undefined}
            className={cn(base, n === page ? 'btn-primary' : 'btn-glass')}
          >
            {n}
          </Link>
        )
      )}
      <Link
        href={href(Math.min(pages, page + 1))}
        aria-label="Next page"
        aria-disabled={page === pages}
        className={cn(base, 'btn-glass', page === pages && 'pointer-events-none opacity-40')}
      >
        <ChevronRight className="h-4 w-4 rtl:rotate-180" />
      </Link>
    </nav>
  );
}
