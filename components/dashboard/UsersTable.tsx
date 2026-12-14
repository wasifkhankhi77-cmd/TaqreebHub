'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Ban, CheckCircle2, Plus, Search, Trash2 } from 'lucide-react';
import { adminCreateSchema, type AdminCreateInput } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { Modal } from '@/components/ui/modal';
import { StatusBadge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/card';
import { formatDate, initials } from '@/lib/utils';

interface U {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  role: string;
  isBanned: boolean;
  createdAt: string;
  halls?: number;
}

/**
 * mode "customers": admin's own customers (read only)
 * mode "admins":    super admin creates / bans / deletes admins
 * mode "users":     super admin manages all customers (ban / delete)
 */
export function UsersTable({ mode }: { mode: 'customers' | 'admins' | 'users' }) {
  const [rows, setRows] = React.useState<U[] | null>(null);
  const [q, setQ] = React.useState('');
  const [busy, setBusy] = React.useState<string | null>(null);
  const [creating, setCreating] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const manage = mode !== 'customers';

  const load = React.useCallback(async () => {
    try {
      const role = mode === 'admins' ? 'admin' : 'user';
      const res = await fetch(`/api/users?role=${role}`);
      const json = await res.json();
      setRows(res.ok ? json.data : []);
    } catch {
      toast.error('Could not load users');
      setRows([]);
    }
  }, [mode]);
  React.useEffect(() => {
    load();
  }, [load]);

  const act = async (u: U, kind: 'ban' | 'delete') => {
    const msg = kind === 'delete' ? `Delete ${u.name} permanently?` : u.isBanned ? `Unban ${u.name}?` : `Ban ${u.name}? They will not be able to log in.`;
    if (!window.confirm(msg)) return;
    setBusy(u._id);
    try {
      const res =
        kind === 'delete'
          ? await fetch(`/api/users/${u._id}`, { method: 'DELETE' })
          : await fetch(`/api/users/${u._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isBanned: !u.isBanned }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      toast.success(kind === 'delete' ? 'Account deleted' : u.isBanned ? 'Account restored' : 'Account banned');
      await load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AdminCreateInput>({ resolver: zodResolver(adminCreateSchema), defaultValues: { name: '', email: '', phone: '', city: '', password: '' } });

  const create = async (v: AdminCreateInput) => {
    setSaving(true);
    try {
      const res = await fetch('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      toast.success('Admin created');
      setCreating(false);
      reset();
      await load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (rows === null)
    return (
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
    );

  const needle = q.trim().toLowerCase();
  const list = rows.filter((u) => !needle || [u.name, u.email, u.city].some((x) => x?.toLowerCase().includes(needle)));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <label htmlFor="u-search" className="sr-only">
            Search
          </label>
          <Input id="u-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, email or city" className="min-h-[44px] ps-10" />
        </div>
        {mode === 'admins' && (
          <Button variant="primary" onClick={() => setCreating(true)}>
            <Plus className="h-[18px] w-[18px]" /> New admin
          </Button>
        )}
      </div>

      {list.length === 0 ? (
        <EmptyState title={mode === 'customers' ? 'No customers yet' : 'No accounts found'} description={mode === 'customers' ? 'People who book your halls will appear here.' : undefined} />
      ) : (
        <ul className="flex flex-col gap-3">
          {list.map((u) => (
            <li key={u._id} className="surface flex flex-wrap items-center gap-4 p-4 sm:p-5">
              <span aria-hidden="true" className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#C48A92] to-[#6E3F49] font-extrabold text-white">
                {initials(u.name)}
              </span>
              <div className="flex min-w-0 flex-[2_1_220px] flex-col">
                <strong className="truncate text-[15px]">{u.name}</strong>
                <span className="truncate text-sm text-muted">{u.email}</span>
                <span className="text-xs text-muted">
                  {[u.phone, u.city].filter(Boolean).join(' · ') || 'No contact details'} · Joined {formatDate(u.createdAt)}
                  {mode === 'admins' ? ` · ${u.halls ?? 0} halls` : ''}
                </span>
              </div>
              <StatusBadge status={u.isBanned ? 'banned' : 'active'} />
              {manage && (
                <div className="flex gap-2">
                  <Button size="sm" variant="glass" loading={busy === u._id} onClick={() => act(u, 'ban')}>
                    {u.isBanned ? <CheckCircle2 className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                    {u.isBanned ? 'Unban' : 'Ban'}
                  </Button>
                  <Button size="sm" variant="danger" loading={busy === u._id} onClick={() => act(u, 'delete')} aria-label={`Delete ${u.name}`}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="Create admin" description="Admins own halls and manage their bookings.">
        <form onSubmit={handleSubmit(create)} noValidate className="flex flex-col gap-4">
          <Field label="Full name" htmlFor="a-name" error={errors.name?.message}>
            <Input id="a-name" {...register('name')} />
          </Field>
          <Field label="Email" htmlFor="a-email" error={errors.email?.message}>
            <Input id="a-email" type="email" {...register('email')} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Phone" htmlFor="a-phone" error={errors.phone?.message}>
              <Input id="a-phone" type="tel" {...register('phone')} />
            </Field>
            <Field label="City" htmlFor="a-city" error={errors.city?.message}>
              <Input id="a-city" {...register('city')} />
            </Field>
          </div>
          <Field label="Temporary password" htmlFor="a-pass" error={errors.password?.message} hint="At least 8 characters, with a letter and a number">
            <Input id="a-pass" type="password" autoComplete="new-password" {...register('password')} />
          </Field>
          <div className="flex justify-end gap-3">
            <Button variant="glass" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Create admin
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
