import { Skeleton } from '@/components/ui/card';

export default function Loading() {
  return (
    <div className="px-5 pb-16 pt-2 sm:px-12" aria-busy="true" aria-label="Loading halls">
      <Skeleton className="mb-6 h-4 w-40" />
      <Skeleton className="mb-10 h-14 w-80 max-w-full" />
      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <Skeleton className="hidden h-[640px] rounded-[28px] lg:block" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="surface overflow-hidden p-0">
              <Skeleton className="aspect-[4/3] rounded-none" />
              <div className="flex flex-col gap-3 p-6">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
