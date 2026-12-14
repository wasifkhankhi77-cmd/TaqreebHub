'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Select } from '@/components/ui/form';
import { useLang } from '@/components/providers/Providers';

export function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const { t } = useLang();
  return (
    <div className="flex items-center gap-3">
      <label htmlFor="sort" className="text-sm font-semibold text-muted">
        {t('filters.sort')}
      </label>
      <Select
        id="sort"
        className="min-h-[44px] w-auto"
        value={sp.get('sort') ?? 'recommended'}
        onChange={(e) => {
          const next = new URLSearchParams(sp.toString());
          next.set('sort', e.target.value);
          next.delete('page');
          router.push(`${pathname}?${next.toString()}`, { scroll: false });
        }}
      >
        <option value="recommended">Recommended</option>
        <option value="rating">Top rated</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
        <option value="capacity">Largest capacity</option>
        <option value="newest">Newest</option>
      </Select>
    </div>
  );
}
