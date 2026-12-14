import { Sidebar } from '@/components/layout/Sidebar';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { CompareBar } from '@/components/halls/CompareBar';

interface Props {
  role: 'super-admin' | 'admin' | 'user';
  name: string;
  email: string;
  children: React.ReactNode;
}

/** Sidebar + main column used by all three dashboards (matches the design's layout). */
export function DashboardShell({ role, name, email, children }: Props) {
  return (
    <div className="px-3 py-3 sm:px-5 sm:py-5">
      <div className="mx-auto flex max-w-[1400px] flex-col items-stretch gap-5 lg:flex-row lg:items-start">
        <Sidebar role={role} name={name} email={email} />
        <main id="main" className="flex min-w-0 flex-1 flex-col gap-5">
          <div className="flex items-center justify-end gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
          {children}
        </main>
      </div>
      {role === 'user' && <CompareBar />}
    </div>
  );
}
