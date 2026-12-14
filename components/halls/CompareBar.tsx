'use client';

import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { MAX_COMPARE, useCompare, useLang } from '@/components/providers/Providers';
import { buttonClass } from '@/components/ui/button';

/** Sticky bar at the bottom: selected halls (max 3), remove, compare now. */
export function CompareBar() {
  const { items, remove, clear } = useCompare();
  const { t } = useLang();

  return (
    <AnimatePresence>
      {items.length > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl sm:bottom-6"
          role="region"
          aria-label="Hall comparison"
        >
          <div className="glass flex flex-wrap items-center gap-3 rounded-[28px] p-3 sm:rounded-full sm:py-3 sm:pe-3 sm:ps-5">
            <span className="text-sm font-bold">
              {items.length}/{MAX_COMPARE} {t('compare.bar')}
            </span>
            <ul className="flex flex-1 flex-wrap items-center gap-2">
              {items.map((h) => (
                <li key={h.id} className="flex items-center gap-2 rounded-full bg-white/70 py-1 pe-1 ps-1 dark:bg-white/10">
                  <span className="relative h-8 w-8 overflow-hidden rounded-full bg-sand">
                    {h.image && <Image src={h.image} alt="" fill sizes="32px" className="object-cover" />}
                  </span>
                  <span className="max-w-[110px] truncate text-xs font-bold">{h.name}</span>
                  <button
                    type="button"
                    onClick={() => remove(h.id)}
                    aria-label={`Remove ${h.name}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-ink/10"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={clear} className="px-2 text-xs font-bold text-muted hover:text-ink">
              {t('compare.clear')}
            </button>
            <Link
              href="/compare"
              aria-disabled={items.length < 2}
              className={buttonClass('dark', 'sm', items.length < 2 ? 'pointer-events-none opacity-50' : '')}
            >
              {t('compare.now')}
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
