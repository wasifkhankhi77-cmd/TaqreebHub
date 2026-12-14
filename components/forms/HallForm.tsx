'use client';

import * as React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { typedResolver } from '@/lib/forms';
import { toast } from 'sonner';
import { ImagePlus, Link2, Trash2, UploadCloud } from 'lucide-react';
import { hallSchema, type HallInput, type HallValues } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Field, Input, Select, Textarea } from '@/components/ui/form';
import { CITIES, EVENT_TYPES, FACILITIES, cn } from '@/lib/utils';

interface Props {
  /** when set the form edits an existing hall */
  hall?: { _id: string } & Partial<HallValues>;
  redirectTo: string;
}

function ChipGroup({ options, value, onChange, label, error }: { options: readonly string[]; value: string[]; onChange: (v: string[]) => void; label: string; error?: string }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <label
              key={o}
              className={cn(
                'inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-bold transition focus-within:ring-2 focus-within:ring-mauve',
                on ? 'border-transparent bg-mauve text-white' : 'border-line bg-card/70 text-muted hover:text-ink'
              )}
            >
              <input type="checkbox" className="sr-only" checked={on} onChange={() => onChange(on ? value.filter((v) => v !== o) : [...value, o])} />
              {o}
            </label>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="text-xs font-semibold text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function HallForm({ hall, redirectTo }: Props) {
  const router = useRouter();
  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [urlDraft, setUrlDraft] = React.useState('');
  const fileRef = React.useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<HallInput, unknown, HallValues>({
    resolver: typedResolver<HallInput, HallValues>(hallSchema),
    defaultValues: {
      name: hall?.name ?? '',
      description: hall?.description ?? '',
      images: hall?.images ?? [],
      address: hall?.address ?? '',
      city: hall?.city ?? '',
      capacityMin: hall?.capacityMin ?? 50,
      capacityMax: hall?.capacityMax ?? 500,
      basePrice: hall?.basePrice ?? 100000,
      facilities: hall?.facilities ?? [],
      eventTypes: hall?.eventTypes ?? [],
      isActive: hall?.isActive ?? true,
    },
  });

  const images = (watch('images') ?? []) as string[];
  const facilities = (watch('facilities') ?? []) as string[];
  const eventTypes = (watch('eventTypes') ?? []) as string[];
  const setImages = (next: string[]) => setValue('images', next, { shouldValidate: true });

  const uploadFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    const added: string[] = [];
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append('file', file);
      try {
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error);
        added.push(json.data.url);
      } catch (e) {
        toast.error(`${file.name}: ${(e as Error).message || 'upload failed'}`);
      }
    }
    if (added.length) setImages([...images, ...added].slice(0, 10));
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const addUrl = () => {
    const u = urlDraft.trim();
    if (!/^https?:\/\//i.test(u)) {
      toast.error('Enter a full image URL starting with http(s)://');
      return;
    }
    setImages([...images, u].slice(0, 10));
    setUrlDraft('');
  };

  const onSubmit = async (values: HallValues) => {
    setSaving(true);
    try {
      const res = await fetch(hall ? `/api/halls/${hall._id}` : '/api/halls', {
        method: hall ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Could not save the hall');
      toast.success(hall ? 'Hall updated' : 'Hall created');
      router.push(redirectTo);
      router.refresh();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      <Card>
        <CardHeader title="Basic details" />
        <div className="flex flex-col gap-4">
          <Field label="Hall name" htmlFor="h-name" error={errors.name?.message}>
            <Input id="h-name" placeholder="e.g. Royal Pearl Banquet" {...register('name')} />
          </Field>
          <Field label="Description" htmlFor="h-desc" error={errors.description?.message}>
            <Textarea id="h-desc" rows={5} placeholder="Describe the ambience, stage, parking, catering rules…" {...register('description')} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="City" htmlFor="h-city" error={errors.city?.message}>
              <Select id="h-city" {...register('city')}>
                <option value="">Select city</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
                {hall?.city && !(CITIES as readonly string[]).includes(hall.city) && <option value={hall.city}>{hall.city}</option>}
              </Select>
            </Field>
            <Field label="Full address" htmlFor="h-address" error={errors.address?.message}>
              <Input id="h-address" placeholder="Street, area" {...register('address')} />
            </Field>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title="Capacity & price" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Min guests" htmlFor="h-min" error={errors.capacityMin?.message}>
            <Input id="h-min" type="number" min={1} {...register('capacityMin')} />
          </Field>
          <Field label="Max guests" htmlFor="h-max" error={errors.capacityMax?.message}>
            <Input id="h-max" type="number" min={1} {...register('capacityMax')} />
          </Field>
          <Field label="Base price per day (Rs)" htmlFor="h-price" error={errors.basePrice?.message} hint="Dynamic pricing adjusts this automatically">
            <Input id="h-price" type="number" min={1000} step={1000} {...register('basePrice')} />
          </Field>
        </div>
      </Card>

      <Card>
        <CardHeader title="Facilities & events" />
        <div className="flex flex-col gap-6">
          <ChipGroup label="Facilities" options={FACILITIES} value={facilities} onChange={(v) => setValue('facilities', v, { shouldValidate: true })} />
          <ChipGroup
            label="Supported event types"
            options={EVENT_TYPES}
            value={eventTypes}
            onChange={(v) => setValue('eventTypes', v, { shouldValidate: true })}
            error={errors.eventTypes?.message as string | undefined}
          />
        </div>
      </Card>

      <Card>
        <CardHeader title="Photos" subtitle="Up to 10 images. The first one is the cover." />
        <div className="flex flex-col gap-4">
          {images.length > 0 && (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {images.map((src, i) => (
                <li key={src + i} className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand">
                  <Image src={src} alt={`Hall photo ${i + 1} preview`} fill sizes="200px" className="object-cover" />
                  {i === 0 && <span className="absolute start-2 top-2 rounded-full bg-mauve px-2.5 py-1 text-[11px] font-extrabold text-white">Cover</span>}
                  <button
                    type="button"
                    onClick={() => setImages(images.filter((_, idx) => idx !== i))}
                    aria-label={`Remove photo ${i + 1}`}
                    className="absolute end-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-danger shadow transition hover:bg-white"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {errors.images && (
            <p role="alert" className="text-xs font-semibold text-danger">
              {(errors.images as { message?: string }).message ?? 'Check the image list'}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <input ref={fileRef} id="h-files" type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple className="sr-only" onChange={(e) => uploadFiles(e.target.files)} />
            <Button variant="glass" size="md" loading={uploading} onClick={() => fileRef.current?.click()}>
              <UploadCloud className="h-[18px] w-[18px]" /> Upload images
            </Button>
            <div className="flex min-w-[260px] flex-1 items-center gap-2">
              <div className="relative flex-1">
                <Link2 className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <label htmlFor="h-url" className="sr-only">
                  Image URL
                </label>
                <Input
                  id="h-url"
                  value={urlDraft}
                  onChange={(e) => setUrlDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addUrl();
                    }
                  }}
                  placeholder="…or paste an image URL"
                  className="ps-10"
                />
              </div>
              <Button variant="dark" size="md" onClick={addUrl} aria-label="Add image URL">
                <ImagePlus className="h-[18px] w-[18px]" />
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <label className="flex cursor-pointer items-center justify-between gap-4">
          <span className="flex flex-col">
            <span className="font-serif text-xl">Available for booking</span>
            <span className="text-sm text-muted">Turn off to hide this hall from search and block new bookings.</span>
          </span>
          <input type="checkbox" className="h-6 w-6 accent-[#86525D]" {...register('isActive')} />
        </label>
      </Card>

      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="glass" size="lg" onClick={() => router.push(redirectTo)}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="lg" loading={saving}>
          {hall ? 'Save changes' : 'Create hall'}
        </Button>
      </div>
    </form>
  );
}
