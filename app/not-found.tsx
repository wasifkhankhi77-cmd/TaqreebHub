import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="sheet flex max-w-xl flex-col items-center gap-5 px-8 py-20 text-center">
        <span className="text-sm font-medium uppercase tracking-[0.26em] text-muted">Error 404</span>
        <h1 className="font-serif text-6xl font-light">
          Page not <em className="text-mauve">found</em>
        </h1>
        <p className="max-w-sm text-muted">The page you are looking for does not exist or has been moved.</p>
        <Link href="/" className={buttonClass('dark', 'lg')}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
