'use client';

import { Check, Scale } from 'lucide-react';
import { toast } from 'sonner';
import { MAX_COMPARE, useCompare, type CompareItem } from '@/components/providers/Providers';
import { Button } from '@/components/ui/button';

export function CompareToggleButton({ hall }: { hall: CompareItem }) {
  const compare = useCompare();
  const selected = compare.has(hall.id);
  return (
    <Button
      variant={selected ? 'primary' : 'glass'}
      size="md"
      aria-pressed={selected}
      onClick={() => {
        if (!compare.toggle(hall)) toast.error(`You can compare up to ${MAX_COMPARE} halls`);
      }}
    >
      {selected ? <Check className="h-[18px] w-[18px]" /> : <Scale className="h-[18px] w-[18px]" />}
      {selected ? 'Added to compare' : 'Add to compare'}
    </Button>
  );
}
