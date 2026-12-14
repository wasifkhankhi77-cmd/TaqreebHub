'use client';

import { Moon, Sun } from 'lucide-react';
import { useLang, useTheme } from '@/components/providers/Providers';

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const { t } = useLang();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t('theme.toggle')}
      aria-pressed={theme === 'dark'}
      title={t('theme.toggle')}
      className="btn btn-glass btn-icon-sm"
    >
      {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  );
}
