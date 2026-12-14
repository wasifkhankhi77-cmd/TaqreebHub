'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { MapPin, Users, Check, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Stars } from '@/components/ui/stars';
import { MAX_COMPARE, useCompare, useLang } from '@/components/providers/Providers';
import { cn, formatPKR } from '@/lib/utils';

export interface HallCardData {
  _id: string;
  slug: string;
  name: string;
  city: string;
  images: string[];
  basePrice: number;
  capacityMin: number;
  capacityMax: number;
  avgRating: number;
  totalReviews: number;
  facilities: string[];
  isActive?: boolean;
}

export function HallCard({ hall, index = 0, priority = false }: { hall: HallCardData; index?: number; priority?: boolean }) {
  const compare = useCompare();
  const { t } = useLang();
  const selected = compare.has(hall._id);
  const img = hall.images[0];

  const onCompare = () => {
    const ok = compare.toggle({ id: hall._id, slug: hall.slug, name: hall.name, image: img, city: hall.city });
    if (!ok) toast.error(`You can compare up to ${MAX_COMPARE} halls`);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: Math.min(index, 6) * 0.05 }}
      className="group flex flex-col overflow-hidden rounded-[28px] border border-line bg-card shadow-soft transition hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        <Link href={`/halls/${hall.slug}`} aria-label={`View ${hall.name}`} tabIndex={-1}>
          {img ? (
            <Image
              src={img}
              alt={`${hall.name} event hall in ${hall.city}`}
              fill
              sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
              className="object-cover transition duration-700 group-hover:scale-105"
              priority={priority}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted">No image</div>
          )}
        </Link>
        <span className="absolute start-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-bold text-ink backdrop-blur">
          <MapPin className="h-3.5 w-3.5 text-mauve" aria-hidden="true" />
          {hall.city}
        </span>
        <button
          type="button"
          onClick={onCompare}
          aria-pressed={selected}
          aria-label={selected ? `Remove ${hall.name} from comparison` : `Add ${hall.name} to comparison`}
          className={cn(
            'absolute end-4 top-4 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold backdrop-blur transition',
            selected ? 'border-white/60 bg-mauve text-white' : 'border-white/70 bg-white/80 text-ink hover:bg-white'
          )}
        >
          {selected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {t('halls.compare')}
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-[24px] font-normal leading-tight tracking-tight">
            <Link href={`/halls/${hall.slug}`} className="hover:text-mauve-deep">
              {hall.name}
            </Link>
          </h3>
          <div className="flex shrink-0 flex-col items-end gap-0.5">
            <Stars value={hall.avgRating} size={14} />
            <span className="text-xs font-semibold text-muted">
              {hall.totalReviews ? `${hall.avgRating.toFixed(1)} (${hall.totalReviews})` : 'New'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-4 w-4" aria-hidden="true" />
            {hall.capacityMin}–{hall.capacityMax} {t('common.guests')}
          </span>
        </div>

        <ul className="flex flex-wrap gap-1.5" aria-label="Facilities">
          {hall.facilities.slice(0, 4).map((f) => (
            <li key={f} className="rounded-full bg-sand px-3 py-1 text-xs font-semibold text-muted">
              {f}
            </li>
          ))}
          {hall.facilities.length > 4 && (
            <li className="rounded-full bg-sand px-3 py-1 text-xs font-semibold text-muted">+{hall.facilities.length - 4}</li>
          )}
        </ul>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4">
          <div className="flex flex-col">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">{t('common.from')}</span>
            <span className="font-serif text-[26px] leading-none">{formatPKR(hall.basePrice)}</span>
            <span className="text-xs text-muted">{t('common.perDay')}</span>
          </div>
          <Link href={`/halls/${hall.slug}`} className="btn btn-primary btn-sm">
            {t('common.view')}
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
