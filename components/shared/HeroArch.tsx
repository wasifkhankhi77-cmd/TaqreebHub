import Image from 'next/image';

/** Hero art: one full-bleed photo cropped into the arch-cornered panel (no pink frame). */
export function HeroArch() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-sand" style={{ borderRadius: 'clamp(120px,24vw,300px) 0 0 0' }}>
      <Image
        src="/images/hero-hall.jpg"
        alt="Grand banquet hall with chandeliers and a red carpet aisle"
        fill
        sizes="(min-width:1024px) 50vw, 100vw"
        className="object-cover object-[50%_40%]"
        priority
      />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent" />
    </div>
  );
}

/** Rotating-style circular text badge from the hero. */
export function RingBadge() {
  return (
    <div aria-hidden="true" className="absolute start-1 top-5 z-[3] hidden h-[150px] w-[150px] sm:block">
      <svg width="150" height="150" viewBox="0 0 150 150">
        <defs>
          <path id="ring" d="M75,75 m-58,0 a58,58 0 1,1 116,0 a58,58 0 1,1 -116,0" />
        </defs>
        <text fontFamily="DM Sans,sans-serif" fontSize="11" fontWeight="500" fill="#6B5B5F" textLength="358" lengthAdjust="spacing">
          <textPath href="#ring">BOOK HALLS · CELEBRATE MOMENTS · </textPath>
        </text>
        <g transform="translate(63,63)" fill="none" stroke="#86525D" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z M2 17l10 5 10-5 M2 12l10 5 10-5" />
        </g>
      </svg>
    </div>
  );
}
