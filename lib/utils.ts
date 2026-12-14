import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPKR(n: number | undefined | null): string {
  const v = Math.round(Number(n) || 0);
  return 'Rs ' + v.toLocaleString('en-PK');
}

export function compactPKR(n: number): string {
  const v = Number(n) || 0;
  if (v >= 10_000_000) return `Rs ${(v / 10_000_000).toFixed(1)}Cr`;
  if (v >= 100_000) return `Rs ${(v / 100_000).toFixed(1)}L`;
  if (v >= 1_000) return `Rs ${(v / 1_000).toFixed(0)}K`;
  return `Rs ${v}`;
}

export function formatDate(d: string | Date | undefined | null, fmt = 'dd MMM yyyy'): string {
  if (!d) return '—';
  const date = typeof d === 'string' ? new Date(d) : d;
  if (isNaN(date.getTime())) return '—';
  return format(date, fmt);
}

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function initials(name?: string | null): string {
  if (!name) return 'U';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

/** Start of day (UTC-agnostic, local server time) */
export function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

/** Inclusive number of days between two dates (min 1). */
export function daysBetween(start: Date, end: Date): number {
  const ms = startOfDay(end).getTime() - startOfDay(start).getTime();
  return Math.max(1, Math.round(ms / 86_400_000) + 1);
}

export function generateBookingId(): string {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `TQ-${yy}${mm}${dd}-${rand}`;
}

export function generateInvoiceNumber(): string {
  const d = new Date();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `INV-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}-${rand}`;
}

/** Make Mongoose docs / ObjectIds / Dates safe to pass from server to client components. */
export function serialize<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export const EVENT_TYPES = ['Wedding', 'Corporate', 'Birthday', 'Conference', 'Engagement', 'Mehndi', 'Walima', 'Other'] as const;

export const FACILITIES = [
  'Parking',
  'AC',
  'Stage',
  'Catering',
  'WiFi',
  'Generator',
  'Bridal Room',
  'Sound System',
  'Projector',
  'Valet',
  'Decor',
  'Security',
] as const;

export const CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Hyderabad', 'Multan', 'Peshawar'] as const;

export const BOOKING_STATUSES = ['pending', 'approved', 'rejected', 'cancelled', 'completed'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
export type Role = 'super-admin' | 'admin' | 'user';

export const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-[#FCEBC8] text-[#7A4800]',
  approved: 'bg-[#D6F1E3] text-[#0B6B42]',
  completed: 'bg-[#F1DDE0] text-[#6E3F49]',
  rejected: 'bg-[#FADBD8] text-[#8C1D18]',
  cancelled: 'bg-[#E8E2E0] text-[#5B4D51]',
  waiting: 'bg-[#FCEBC8] text-[#7A4800]',
  promoted: 'bg-[#D6F1E3] text-[#0B6B42]',
  expired: 'bg-[#E8E2E0] text-[#5B4D51]',
  paid: 'bg-[#D6F1E3] text-[#0B6B42]',
  unpaid: 'bg-[#FCEBC8] text-[#7A4800]',
  active: 'bg-[#D6F1E3] text-[#0B6B42]',
  inactive: 'bg-[#E8E2E0] text-[#5B4D51]',
  banned: 'bg-[#FADBD8] text-[#8C1D18]',
};
