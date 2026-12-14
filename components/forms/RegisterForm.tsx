'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { registerSchema, type RegisterInput } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/form';
import { CITIES } from '@/lib/utils';
import { useLang } from '@/components/providers/Providers';

export function RegisterForm() {
  const router = useRouter();
  const { t } = useLang();
  const [loading, setLoading] = React.useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', phone: '', city: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: RegisterInput) => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? 'Could not create your account');
        return;
      }
      toast.success('Account created! Signing you in…');
      const login = await signIn('credentials', { email: values.email, password: values.password, redirect: false });
      if (login?.error) {
        router.push('/login');
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-3">
        <h1 className="font-serif text-5xl font-light leading-none tracking-tight">
          Join <em className="text-mauve">TaqreebHub</em>
        </h1>
        <p className="text-muted">{t('auth.createAccount')}. It takes less than a minute.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Field label={t('auth.name')} htmlFor="name" error={errors.name?.message}>
          <Input id="name" autoComplete="name" placeholder="Your full name" aria-invalid={!!errors.name} {...register('name')} />
        </Field>
        <Field label={t('auth.email')} htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} {...register('email')} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('auth.phone')} htmlFor="phone" error={errors.phone?.message}>
            <Input id="phone" type="tel" autoComplete="tel" placeholder="+92 300 1234567" aria-invalid={!!errors.phone} {...register('phone')} />
          </Field>
          <Field label={t('auth.city')} htmlFor="city" error={errors.city?.message}>
            <Select id="city" {...register('city')}>
              <option value="">Select city</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label={t('auth.password')} htmlFor="password" error={errors.password?.message} hint="At least 8 characters, with a letter and a number">
          <Input id="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register('password')} />
        </Field>
        <Field label={t('auth.confirm')} htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
          <Input id="confirmPassword" type="password" autoComplete="new-password" aria-invalid={!!errors.confirmPassword} {...register('confirmPassword')} />
        </Field>
        <Button type="submit" variant="dark" size="lg" loading={loading} className="mt-2">
          {t('nav.register')}
        </Button>
      </form>

      <p className="text-center text-sm text-muted">
        Already have an account?{' '}
        <Link href="/login" className="font-bold text-mauve-deep hover:underline">
          {t('nav.login')}
        </Link>
      </p>
    </div>
  );
}
