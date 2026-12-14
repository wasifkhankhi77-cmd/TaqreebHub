'use client';

import { Languages } from 'lucide-react';
import { useLang } from '@/components/providers/Providers';

export function LanguageToggle() {
  const { lang, setLang, t } = useLang();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
      aria-label={lang === 'en' ? 'Switch to Urdu' : 'Switch to English'}
      className="btn btn-glass btn-sm gap-2 px-4"
    >
      <Languages className="h-[18px] w-[18px]" aria-hidden="true" />
      <span className="font-semibold">{t('lang.toggle')}</span>
    </button>
  );
}
