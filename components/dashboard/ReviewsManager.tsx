'use client';

import * as React from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { MessageSquareReply } from 'lucide-react';
import { replySchema } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Field, Textarea } from '@/components/ui/form';
import { Modal } from '@/components/ui/modal';
import { Stars } from '@/components/ui/stars';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/card';
import { formatDate } from '@/lib/utils';

interface Review {
  _id: string;
  rating: number;
  comment: string;
  adminReply?: string;
  createdAt: string;
  userId: { name: string } | null;
  hallId: { name: string; slug: string } | null;
}

export function ReviewsManager() {
  const [items, setItems] = React.useState<Review[] | null>(null);
  const [target, setTarget] = React.useState<Review | null>(null);
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(async () => {
    try {
      const res = await fetch('/api/reviews');
      const json = await res.json();
      setItems(res.ok ? json.data : []);
    } catch {
      toast.error('Could not load reviews');
      setItems([]);
    }
  }, []);
  React.useEffect(() => {
    load();
  }, [load]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{ reviewId: string; adminReply: string }>({ resolver: zodResolver(replySchema), defaultValues: { reviewId: '', adminReply: '' } });

  React.useEffect(() => {
    if (target) reset({ reviewId: target._id, adminReply: target.adminReply ?? '' });
  }, [target, reset]);

  const onSubmit = async (v: { reviewId: string; adminReply: string }) => {
    setSaving(true);
    try {
      const res = await fetch('/api/reviews', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      toast.success('Reply posted');
      setTarget(null);
      await load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (items === null)
    return (
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
    );
  if (!items.length) return <EmptyState title="No reviews yet" description="Guests can review a hall once their event is marked completed." />;

  return (
    <>
      <ul className="flex flex-col gap-3">
        {items.map((r) => (
          <li key={r._id} className="surface flex flex-col gap-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col">
                <Link href={`/halls/${r.hallId?.slug ?? ''}`} className="font-serif text-xl hover:text-mauve-deep">
                  {r.hallId?.name ?? 'Hall'}
                </Link>
                <span className="text-sm text-muted">
                  {r.userId?.name ?? 'Guest'} · {formatDate(r.createdAt)}
                </span>
              </div>
              <Stars value={r.rating} />
            </div>
            <p className="text-[15px] leading-relaxed text-muted">{r.comment}</p>
            {r.adminReply && (
              <div className="rounded-2xl bg-sand p-4 text-sm">
                <span className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-mauve-deep">Your reply</span>
                {r.adminReply}
              </div>
            )}
            <Button size="sm" variant={r.adminReply ? 'glass' : 'primary'} className="self-start" onClick={() => setTarget(r)}>
              <MessageSquareReply className="h-4 w-4" /> {r.adminReply ? 'Edit reply' : 'Reply'}
            </Button>
          </li>
        ))}
      </ul>

      <Modal open={!!target} onClose={() => setTarget(null)} title="Reply to review" description={target?.hallId?.name}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <input type="hidden" {...register('reviewId')} />
          <Field label="Your reply (public)" htmlFor="reply" error={errors.adminReply?.message}>
            <Textarea id="reply" placeholder="Thank the guest and address their feedback…" {...register('adminReply')} />
          </Field>
          <div className="flex justify-end gap-3">
            <Button variant="glass" onClick={() => setTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Post reply
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
