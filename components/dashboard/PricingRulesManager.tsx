'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { typedResolver } from '@/lib/forms';
import { toast } from 'sonner';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { pricingRuleSchema, type PricingRuleInput, type PricingRuleValues } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/form';
import { Modal } from '@/components/ui/modal';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface Rule {
  _id: string;
  name: string;
  type: 'season' | 'weekend' | 'lastminute' | 'custom';
  condition: { months: number[]; days: number[]; daysBefore: number };
  adjustment: number;
  isActive: boolean;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TYPE_LABEL: Record<Rule['type'], string> = { season: 'Peak season', weekend: 'Weekend', lastminute: 'Last minute', custom: 'Custom' };

function describe(r: Rule) {
  const parts: string[] = [];
  if (r.condition.months?.length) parts.push(r.condition.months.map((m) => MONTHS[m - 1]).join(', '));
  if (r.condition.days?.length) parts.push(r.condition.days.map((d) => DAYS[d]).join(', '));
  if (r.condition.daysBefore) parts.push(`within ${r.condition.daysBefore} days of the event`);
  return parts.join(' · ') || 'Always';
}

function Chips({ label, options, value, onChange, offset = 0 }: { label: string; options: string[]; value: number[]; onChange: (v: number[]) => void; offset?: number }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o, i) => {
          const n = i + offset;
          const on = value.includes(n);
          return (
            <label
              key={o}
              className={cn(
                'inline-flex min-h-[36px] cursor-pointer items-center rounded-full border px-3.5 text-xs font-bold transition focus-within:ring-2 focus-within:ring-mauve',
                on ? 'border-transparent bg-mauve text-white' : 'border-line bg-card/70 text-muted hover:text-ink'
              )}
            >
              <input type="checkbox" className="sr-only" checked={on} onChange={() => onChange(on ? value.filter((v) => v !== n) : [...value, n].sort((a, b) => a - b))} />
              {o}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function PricingRulesManager() {
  const [rules, setRules] = React.useState<Rule[] | null>(null);
  const [editing, setEditing] = React.useState<Rule | 'new' | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [busy, setBusy] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    try {
      const res = await fetch('/api/pricing/rules');
      const json = await res.json();
      setRules(res.ok ? json.data : []);
    } catch {
      toast.error('Could not load pricing rules');
      setRules([]);
    }
  }, []);
  React.useEffect(() => {
    load();
  }, [load]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PricingRuleInput, unknown, PricingRuleValues>({
    resolver: typedResolver<PricingRuleInput, PricingRuleValues>(pricingRuleSchema),
    defaultValues: { name: '', type: 'custom', months: [], days: [], daysBefore: 0, adjustment: 10, isActive: true },
  });
  const type = watch('type');
  const months = (watch('months') ?? []) as number[];
  const days = (watch('days') ?? []) as number[];

  React.useEffect(() => {
    if (editing === 'new') reset({ name: '', type: 'custom', months: [], days: [], daysBefore: 0, adjustment: 10, isActive: true });
    else if (editing) reset({ name: editing.name, type: editing.type, months: editing.condition.months ?? [], days: editing.condition.days ?? [], daysBefore: editing.condition.daysBefore ?? 0, adjustment: editing.adjustment, isActive: editing.isActive });
  }, [editing, reset]);

  const save = async (v: PricingRuleValues) => {
    setSaving(true);
    try {
      const isNew = editing === 'new';
      const res = await fetch(isNew ? '/api/pricing/rules' : `/api/pricing/rules/${(editing as Rule)._id}`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(v),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      toast.success(isNew ? 'Rule created' : 'Rule updated');
      setEditing(null);
      await load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (r: Rule) => {
    setBusy(r._id);
    try {
      const res = await fetch(`/api/pricing/rules/${r._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: r.name, type: r.type, months: r.condition.months, days: r.condition.days, daysBefore: r.condition.daysBefore, adjustment: r.adjustment, isActive: !r.isActive }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      await load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const remove = async (r: Rule) => {
    if (!window.confirm(`Delete the rule “${r.name}”?`)) return;
    setBusy(r._id);
    try {
      const res = await fetch(`/api/pricing/rules/${r._id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error((await res.json()).error);
      toast.success('Rule deleted');
      await load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  if (rules === null)
    return (
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-end">
        <Button variant="primary" onClick={() => setEditing('new')}>
          <Plus className="h-[18px] w-[18px]" /> New rule
        </Button>
      </div>

      {rules.length === 0 ? (
        <EmptyState title="No pricing rules" description="Without rules, TaqreebHub uses safe defaults: peak months +20%, weekends +10%, last-minute −15%." />
      ) : (
        <ul className="flex flex-col gap-3">
          {rules.map((r) => (
            <li key={r._id} className={cn('surface flex flex-wrap items-center gap-4 p-4 sm:p-5', !r.isActive && 'opacity-60')}>
              <span
                className={cn(
                  'inline-flex h-14 min-w-[76px] items-center justify-center rounded-full px-4 font-serif text-2xl',
                  r.adjustment >= 0 ? 'bg-[#FCEBC8] text-[#7A4800]' : 'bg-[#D6F1E3] text-[#0B6B42]'
                )}
              >
                {r.adjustment > 0 ? '+' : ''}
                {r.adjustment}%
              </span>
              <div className="flex min-w-0 flex-[2_1_220px] flex-col gap-0.5">
                <strong className="text-[15px]">{r.name}</strong>
                <span className="text-xs font-extrabold uppercase tracking-wider text-mauve-deep">{TYPE_LABEL[r.type]}</span>
                <span className="text-sm text-muted">{describe(r)}</span>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-sm font-bold">
                <input type="checkbox" className="h-5 w-5 accent-[#86525D]" checked={r.isActive} disabled={busy === r._id} onChange={() => toggle(r)} />
                {r.isActive ? 'Active' : 'Off'}
              </label>
              <div className="flex gap-2">
                <Button size="sm" variant="glass" onClick={() => setEditing(r)}>
                  <Pencil className="h-4 w-4" /> Edit
                </Button>
                <Button size="sm" variant="danger" loading={busy === r._id} onClick={() => remove(r)} aria-label={`Delete ${r.name}`}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'New pricing rule' : 'Edit pricing rule'} description="Positive % = surcharge, negative % = discount." className="sm:max-w-xl">
        <form onSubmit={handleSubmit(save)} noValidate className="flex flex-col gap-4">
          <Field label="Rule name" htmlFor="r-name" error={errors.name?.message}>
            <Input id="r-name" placeholder="e.g. Eid week surge" {...register('name')} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Type" htmlFor="r-type">
              <Select id="r-type" {...register('type')}>
                <option value="season">Peak season (months)</option>
                <option value="weekend">Weekend (days)</option>
                <option value="lastminute">Last minute (days before)</option>
                <option value="custom">Custom (combine)</option>
              </Select>
            </Field>
            <Field label="Adjustment (%)" htmlFor="r-adj" error={errors.adjustment?.message}>
              <Input id="r-adj" type="number" step="1" {...register('adjustment')} />
            </Field>
          </div>
          {(type === 'season' || type === 'custom') && <Chips label="Months" options={MONTHS} value={months} offset={1} onChange={(v) => setValue('months', v)} />}
          {(type === 'weekend' || type === 'custom') && <Chips label="Days of week" options={DAYS} value={days} offset={0} onChange={(v) => setValue('days', v)} />}
          {(type === 'lastminute' || type === 'custom') && (
            <Field label="Within how many days of the event?" htmlFor="r-days" error={errors.daysBefore?.message}>
              <Input id="r-days" type="number" min={0} {...register('daysBefore')} />
            </Field>
          )}
          <label className="flex cursor-pointer items-center gap-3 text-sm font-bold">
            <input type="checkbox" className="h-5 w-5 accent-[#86525D]" {...register('isActive')} /> Rule is active
          </label>
          <div className="flex justify-end gap-3">
            <Button variant="glass" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save rule
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
