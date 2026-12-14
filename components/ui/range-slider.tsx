'use client';

import * as React from 'react';

interface Props {
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onChange: (v: [number, number]) => void;
  /** called when the user releases the thumb */
  onCommit?: (v: [number, number]) => void;
  labelMin: string;
  labelMax: string;
}

/** Two-thumb range slider built from two native range inputs (keyboard + screen-reader friendly). */
export function RangeSlider({ min, max, step = 1, value, onChange, onCommit, labelMin, labelMax }: Props) {
  const [lo, hi] = value;
  const span = Math.max(1, max - min);
  const left = ((lo - min) / span) * 100;
  const right = 100 - ((hi - min) / span) * 100;

  return (
    <div className="relative h-8 select-none">
      <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-ink/15" />
      <div className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-mauve" style={{ insetInlineStart: `${left}%`, insetInlineEnd: `${right}%` }} />
      <input
        type="range"
        aria-label={labelMin}
        className="range-input"
        min={min}
        max={max}
        step={step}
        value={lo}
        onChange={(e) => onChange([Math.min(Number(e.target.value), hi), hi])}
        onPointerUp={() => onCommit?.([lo, hi])}
        onKeyUp={() => onCommit?.([lo, hi])}
      />
      <input
        type="range"
        aria-label={labelMax}
        className="range-input"
        min={min}
        max={max}
        step={step}
        value={hi}
        onChange={(e) => onChange([lo, Math.max(Number(e.target.value), lo)])}
        onPointerUp={() => onCommit?.([lo, hi])}
        onKeyUp={() => onCommit?.([lo, hi])}
      />
    </div>
  );
}
