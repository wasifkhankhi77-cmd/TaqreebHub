'use client';

import * as React from 'react';
import { Toaster } from 'sonner';
import { SessionProvider } from 'next-auth/react';
import { LANG_KEY, translate, type Lang, type TKey } from '@/lib/i18n';

/* ───────────────────────── Theme ───────────────────────── */
type Theme = 'light' | 'dark';
const THEME_KEY = 'taqreebhub-theme';

interface ThemeCtx {
  theme: Theme;
  toggle: () => void;
}
const ThemeContext = React.createContext<ThemeCtx>({ theme: 'light', toggle: () => {} });
export const useTheme = () => React.useContext(ThemeContext);

/* ───────────────────────── Language ───────────────────────── */
interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: TKey) => string;
}
const LangContext = React.createContext<LangCtx>({ lang: 'en', setLang: () => {}, t: (k) => translate('en', k) });
export const useLang = () => React.useContext(LangContext);

/* ───────────────────────── Compare ───────────────────────── */
export interface CompareItem {
  id: string;
  slug: string;
  name: string;
  image?: string;
  city?: string;
}
const COMPARE_KEY = 'taqreebhub-compare';
export const MAX_COMPARE = 3;

interface CompareCtx {
  items: CompareItem[];
  has: (id: string) => boolean;
  /** returns false when the limit is reached */
  toggle: (item: CompareItem) => boolean;
  remove: (id: string) => void;
  clear: () => void;
}
const CompareContext = React.createContext<CompareCtx>({
  items: [],
  has: () => false,
  toggle: () => false,
  remove: () => {},
  clear: () => {},
});
export const useCompare = () => React.useContext(CompareContext);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
  } catch {
    /* storage unavailable (private mode) – app keeps working in memory */
  }
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = React.useState<Theme>('light');
  const [lang, setLangState] = React.useState<Lang>('en');
  const [items, setItems] = React.useState<CompareItem[]>([]);

  // Hydrate from localStorage after mount (the inline script in <head> already applied the theme class)
  React.useEffect(() => {
    let savedTheme: string | null = null;
    let savedLang: string | null = null;
    try {
      savedTheme = localStorage.getItem(THEME_KEY);
      savedLang = localStorage.getItem(LANG_KEY);
    } catch {
      /* ignore */
    }
    const t: Theme = savedTheme === 'dark' ? 'dark' : 'light';
    setTheme(t);
    const l: Lang = savedLang === 'ur' ? 'ur' : 'en';
    setLangState(l);
    applyLang(l);
    setItems(readStorage<CompareItem[]>(COMPARE_KEY, []));
  }, []);

  const toggleTheme = React.useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', next === 'dark');
      writeStorage(THEME_KEY, next);
      return next;
    });
  }, []);

  const setLang = React.useCallback((l: Lang) => {
    setLangState(l);
    applyLang(l);
    writeStorage(LANG_KEY, l);
  }, []);

  const t = React.useCallback((key: TKey) => translate(lang, key), [lang]);

  const persist = (next: CompareItem[]) => {
    setItems(next);
    writeStorage(COMPARE_KEY, next);
  };
  const compare = React.useMemo<CompareCtx>(
    () => ({
      items,
      has: (id) => items.some((i) => i.id === id),
      toggle: (item) => {
        if (items.some((i) => i.id === item.id)) {
          persist(items.filter((i) => i.id !== item.id));
          return true;
        }
        if (items.length >= MAX_COMPARE) return false;
        persist([...items, item]);
        return true;
      },
      remove: (id) => persist(items.filter((i) => i.id !== id)),
      clear: () => persist([]),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items]
  );

  return (
    <SessionProvider>
      <ThemeContext.Provider value={{ theme, toggle: toggleTheme }}>
        <LangContext.Provider value={{ lang, setLang, t }}>
          <CompareContext.Provider value={compare}>
            {children}
            <Toaster position="top-center" richColors closeButton theme={theme} toastOptions={{ style: { borderRadius: '20px' } }} />
          </CompareContext.Provider>
        </LangContext.Provider>
      </ThemeContext.Provider>
    </SessionProvider>
  );
}

function applyLang(l: Lang) {
  document.documentElement.lang = l;
  document.documentElement.dir = l === 'ur' ? 'rtl' : 'ltr';
}
