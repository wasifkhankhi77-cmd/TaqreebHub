'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { getSession, signIn } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { loginSchema, type LoginInput } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { useLang } from '@/components/providers/Providers';

function homeFor(role?: string) {
  if (role === 'super-admin') return '/super-admin/dashboard';
  if (role === 'admin') return '/admin/dashboard';
  return '/dashboard';
}

export function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const { t } = useLang();
  const [show, setShow] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  const onSubmit = async (values: LoginInput) => {
    setLoading(true);
    try {
      const res = await signIn('credentials', { ...values, redirect: false });
      if (!res || res.error) {
        toast.error('Wrong email or password, or your account is disabled');
        return;
      }
      const session = await getSession();
      const role = session?.user?.role;
      const cb = sp.get('callbackUrl');
      // honour callbackUrl only if it is a safe internal path
      const safe = cb && cb.startsWith('/') && !cb.startsWith('//') ? cb : null;
      toast.success('Welcome back!');
      router.push(safe ?? homeFor(role));
      router.refresh();
    } catch {
      toast.error('Could not log in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h1 className="font-serif text-5xl font-light leading-none tracking-tight">
          {t('auth.welcome').split(' ')[0]} <em className="text-mauve">{t('auth.welcome').split(' ').slice(1).join(' ') || ''}</em>
        </h1>
        <p className="text-muted">Log in to manage your bookings and invoices.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        <Field label={t('auth.email')} htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} {...register('email')} />
        </Field>
        <Field label={t('auth.password')} htmlFor="password" error={errors.password?.message}>
          <div className="relative">
            <Input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="••••••••" className="pe-12" aria-invalid={!!errors.password} {...register('password')} />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? 'Hide password' : 'Show password'}
              className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-2 text-muted hover:text-ink"
            >
              {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
            </button>
          </div>
        </Field>
        <div className="-mt-2 text-end">
          <Link href="/forgot-password" className="text-sm font-bold text-mauve-deep hover:underline">
            {t('auth.forgot')}
          </Link>
        </div>
        <Button type="submit" variant="dark" size="lg" loading={loading}>
          {t('nav.login')}
        </Button>
      </form>

      <p className="text-center text-sm text-muted">
        New to TaqreebHub?{' '}
        <Link href="/register" className="font-bold text-mauve-deep hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
