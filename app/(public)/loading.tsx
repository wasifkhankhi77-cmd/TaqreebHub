import { Skeleton } from '@/components/ui/card';

export default function Loading() {
  return (
    <div className="flex flex-col gap-8 px-5 py-14 sm:px-12" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-24 w-full max-w-2xl" />
      <Skeleton className="h-14 w-full max-w-lg" />
      <div className="grid gap-5 sm:grid-cols-3">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}
