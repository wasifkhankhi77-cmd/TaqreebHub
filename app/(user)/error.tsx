'use client';

import { Button } from '@/components/ui/button';

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="surface flex flex-col items-center gap-4 p-12 text-center" role="alert">
      <h1 className="font-serif text-4xl font-light">
        Something went <em className="text-mauve">wrong</em>
      </h1>
      <p className="max-w-md text-sm text-muted">{error.message || 'An unexpected error occurred.'}</p>
      <Button variant="dark" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
