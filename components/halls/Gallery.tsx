'use client';

import * as React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

/** Main image + thumbnails. First image is loaded with priority for LCP. */
export function Gallery({ images, name, city }: { images: string[]; name: string; city: string }) {
  const [active, setActive] = React.useState(0);
  if (!images.length) return null;
  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] bg-sand shadow-soft">
        <Image
          key={images[active]}
          src={images[active]}
          alt={`${name} in ${city}, photo ${active + 1} of ${images.length}`}
          fill
          priority={active === 0}
          sizes="(min-width:1024px) 60vw, 100vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 && (
        <ul className="grid grid-cols-4 gap-3 sm:grid-cols-5" aria-label="Photo gallery">
          {images.map((src, i) => (
            <li key={src + i}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  'relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-sand ring-2 ring-offset-2 ring-offset-cream transition',
                  i === active ? 'ring-mauve' : 'ring-transparent opacity-80 hover:opacity-100'
                )}
              >
                <Image src={src} alt={`${name} thumbnail ${i + 1}`} fill sizes="140px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
