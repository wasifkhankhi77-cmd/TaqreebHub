'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Button, buttonClass } from '@/components/ui/button';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="flex flex-col items-center gap-5 px-5 py-24 text-center">
      <h1 className="font-serif text-5xl font-light">
        Something went <em className="text-mauve">wrong</em>
      </h1>
      <p className="max-w-md text-muted">An unexpected error happened. This is usually temporary: try again, or check that your database connection is working.</p>
      <div className="flex gap-3">
        <Button variant="dark" onClick={reset}>
          Try again
        </Button>
        <Link href="/" className={buttonClass('glass')}>
          Go home
        </Link>
      </div>
    </div>
  );
}
