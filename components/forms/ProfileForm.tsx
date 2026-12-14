'use client';

import * as React from 'react';
import { useSession } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { changePasswordSchema, profileSchema, type ChangePasswordInput, type ProfileInput } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, Skeleton } from '@/components/ui/card';
import { Field, Input, Select } from '@/components/ui/form';
import { CITIES } from '@/lib/utils';

async function patchMe(body: unknown) {
  const res = await fetch('/api/users/me', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Could not save');
  return json.data;
}

export function ProfileForm() {
  const { update } = useSession();
  const [loaded, setLoaded] = React.useState(false);
  const [email, setEmail] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const [pwSaving, setPwSaving] = React.useState(false);

  const profile = useForm<ProfileInput>({ resolver: zodResolver(profileSchema), defaultValues: { name: '', phone: '', city: '', avatar: '' } });
  const pw = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  React.useEffect(() => {
    fetch('/api/users/me')
      .then((r) => r.json())
      .then((j) => {
        if (!j.success) return;
        setEmail(j.data.email);
        profile.reset({ name: j.data.name ?? '', phone: j.data.phone ?? '', city: j.data.city ?? '', avatar: j.data.avatar ?? '' });
      })
      .finally(() => setLoaded(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!loaded) return <Skeleton className="h-96" />;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader title="Personal details" subtitle="Used on invoices and emails" />
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={profile.handleSubmit(async (v) => {
            setSaving(true);
            try {
              await patchMe({ kind: 'profile', values: v });
              await update?.({});
              toast.success('Profile updated');
            } catch (e) {
              toast.error((e as Error).message);
            } finally {
              setSaving(false);
            }
          })}
        >
          <Field label="Email" htmlFor="p-email" hint="Email cannot be changed">
            <Input id="p-email" value={email} disabled readOnly />
          </Field>
          <Field label="Full name" htmlFor="p-name" error={profile.formState.errors.name?.message}>
            <Input id="p-name" {...profile.register('name')} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Phone" htmlFor="p-phone" error={profile.formState.errors.phone?.message}>
              <Input id="p-phone" type="tel" {...profile.register('phone')} />
            </Field>
            <Field label="City" htmlFor="p-city" error={profile.formState.errors.city?.message}>
              <Select id="p-city" {...profile.register('city')}>
                <option value="">Select city</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Avatar URL (optional)" htmlFor="p-avatar" error={profile.formState.errors.avatar?.message}>
            <Input id="p-avatar" placeholder="https://…" {...profile.register('avatar')} />
          </Field>
          <Button type="submit" variant="dark" loading={saving} className="self-start">
            Save changes
          </Button>
        </form>
      </Card>

      <Card>
        <CardHeader title="Change password" subtitle="Use a strong, unique password" />
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={pw.handleSubmit(async (v) => {
            setPwSaving(true);
            try {
              await patchMe({ kind: 'password', values: v });
              toast.success('Password changed');
              pw.reset();
            } catch (e) {
              toast.error((e as Error).message);
            } finally {
              setPwSaving(false);
            }
          })}
        >
          <Field label="Current password" htmlFor="pw-current" error={pw.formState.errors.currentPassword?.message}>
            <Input id="pw-current" type="password" autoComplete="current-password" {...pw.register('currentPassword')} />
          </Field>
          <Field label="New password" htmlFor="pw-new" error={pw.formState.errors.newPassword?.message} hint="At least 8 characters, with a letter and a number">
            <Input id="pw-new" type="password" autoComplete="new-password" {...pw.register('newPassword')} />
          </Field>
          <Field label="Confirm new password" htmlFor="pw-confirm" error={pw.formState.errors.confirmPassword?.message}>
            <Input id="pw-confirm" type="password" autoComplete="new-password" {...pw.register('confirmPassword')} />
          </Field>
          <Button type="submit" variant="primary" loading={pwSaving} className="self-start">
            Update password
          </Button>
        </form>
      </Card>
    </div>
  );
}
