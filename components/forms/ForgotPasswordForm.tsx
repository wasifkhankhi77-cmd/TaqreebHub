'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MailCheck } from 'lucide-react';
import { toast } from 'sonner';
import { forgotPasswordSchema, resetPasswordSchema, type ForgotPasswordInput, type ResetPasswordInput } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';

/** Two modes in one route: request a link (no token) or choose a new password (?token=…). */
export function ForgotPasswordForm() {
  const token = useSearchParams().get('token');
  return token ? <ResetForm token={token} /> : <RequestForm />;
}

function RequestForm() {
  const [sent, setSent] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: '' } });

  const onSubmit = async (values: ForgotPasswordInput) => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      if (!res.ok) {
        const j = await res.json();
        toast.error(j.error ?? 'Something went wrong');
        return;
      }
      setSent(true);
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-5 text-center" role="status">
        <MailCheck className="h-14 w-14 text-mauve" />
        <h1 className="font-serif text-4xl font-light">
          Check your <em className="text-mauve">inbox</em>
        </h1>
        <p className="text-muted">If that email is registered, we sent a link to reset your password. It is valid for one hour.</p>
        <Link href="/login" className="btn btn-dark btn-md">
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h1 className="font-serif text-5xl font-light leading-none tracking-tight">
          Forgot <em className="text-mauve">password?</em>
        </h1>
        <p className="text-muted">Enter your email and we will send you a reset link.</p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} {...register('email')} />
        </Field>
        <Button type="submit" variant="dark" size="lg" loading={loading}>
          Send reset link
        </Button>
      </form>
      <p className="text-center text-sm text-muted">
        <Link href="/login" className="font-bold text-mauve-deep hover:underline">
          Back to log in
        </Link>
      </p>
    </div>
  );
}

function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema), defaultValues: { token, password: '', confirmPassword: '' } });

  const onSubmit = async (values: ResetPasswordInput) => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      const j = await res.json();
      if (!res.ok) {
        toast.error(j.error ?? 'Could not reset password');
        return;
      }
      toast.success('Password updated. Please log in.');
      router.push('/login');
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h1 className="font-serif text-5xl font-light leading-none tracking-tight">
          New <em className="text-mauve">password</em>
        </h1>
        <p className="text-muted">Choose a strong password you have not used before.</p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        <input type="hidden" {...register('token')} />
        <Field label="New password" htmlFor="password" error={errors.password?.message} hint="At least 8 characters, with a letter and a number">
          <Input id="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register('password')} />
        </Field>
        <Field label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
          <Input id="confirmPassword" type="password" autoComplete="new-password" aria-invalid={!!errors.confirmPassword} {...register('confirmPassword')} />
        </Field>
        <Button type="submit" variant="dark" size="lg" loading={loading}>
          Update password
        </Button>
      </form>
    </div>
  );
}
