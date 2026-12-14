'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { typedResolver } from '@/lib/forms';
import { toast } from 'sonner';
import { settingsSchema, type SettingsInput } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, Skeleton } from '@/components/ui/card';
import { Field, Input } from '@/components/ui/form';

type Values = { siteName: string; supportEmail: string; supportPhone: string; advancePercent: number; allowRegistrations: boolean; autoApprove: boolean };

export function SettingsForm() {
  const [loaded, setLoaded] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SettingsInput, unknown, Values>({
    resolver: typedResolver<SettingsInput, Values>(settingsSchema),
    defaultValues: { siteName: '', supportEmail: '', supportPhone: '', advancePercent: 25, allowRegistrations: true, autoApprove: false },
  });

  React.useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((j) => j.success && reset(j.data))
      .finally(() => setLoaded(true));
  }, [reset]);

  if (!loaded) return <Skeleton className="h-96" />;

  const onSubmit = async (v: Values) => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      toast.success('Settings saved');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader title="Platform" subtitle="Shown in emails and invoices" />
        <div className="flex flex-col gap-4">
          <Field label="Site name" htmlFor="s-name" error={errors.siteName?.message}>
            <Input id="s-name" {...register('siteName')} />
          </Field>
          <Field label="Support email" htmlFor="s-email" error={errors.supportEmail?.message}>
            <Input id="s-email" type="email" {...register('supportEmail')} />
          </Field>
          <Field label="Support phone" htmlFor="s-phone" error={errors.supportPhone?.message}>
            <Input id="s-phone" type="tel" {...register('supportPhone')} />
          </Field>
        </div>
      </Card>

      <Card>
        <CardHeader title="Bookings" subtitle="Rules that apply to every hall" />
        <div className="flex flex-col gap-5">
          <Field label="Advance payment (%)" htmlFor="s-adv" error={errors.advancePercent?.message} hint="Percentage of the total price shown as advance on every booking">
            <Input id="s-adv" type="number" min={0} max={100} {...register('advancePercent')} />
          </Field>
          <label className="flex cursor-pointer items-start justify-between gap-4">
            <span className="flex flex-col">
              <span className="font-bold">Allow new registrations</span>
              <span className="text-sm text-muted">Turn off to close sign-ups temporarily.</span>
            </span>
            <input type="checkbox" className="mt-1 h-6 w-6 accent-[#86525D]" {...register('allowRegistrations')} />
          </label>
          <label className="flex cursor-pointer items-start justify-between gap-4">
            <span className="flex flex-col">
              <span className="font-bold">Auto-approve bookings</span>
              <span className="text-sm text-muted">Skip manual approval. New bookings are confirmed instantly and invoiced.</span>
            </span>
            <input type="checkbox" className="mt-1 h-6 w-6 accent-[#86525D]" {...register('autoApprove')} />
          </label>
        </div>
      </Card>

      <div className="lg:col-span-2">
        <Button type="submit" variant="primary" size="lg" loading={saving}>
          Save settings
        </Button>
      </div>
    </form>
  );
}
