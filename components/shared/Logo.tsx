/** TaqreebHub logo: a mauve disc with a venue archway and a celebration sparkle, plus the wordmark. */
export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={`${className} shrink-0 text-mauve`} aria-hidden="true" focusable="false">
      <circle cx="20" cy="20" r="20" fill="currentColor" />
      <path d="M11 30V19.5a9 9 0 0 1 18 0V30" fill="none" stroke="#FFF6F0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.5 30h23" stroke="#FFF6F0" strokeWidth="2" strokeLinecap="round" />
      <path d="M20 14.2l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#FFF6F0" />
    </svg>
  );
}

export function Logo({ markClassName, withText = true }: { markClassName?: string; withText?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className={markClassName} />
      {withText && <span>TaqreebHub</span>}
    </span>
  );
}
