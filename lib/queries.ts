import 'server-only';
import { connectDB } from '@/lib/db';
import Hall from '@/models/Hall';
import { bookedHallIds } from '@/lib/booking-service';

export interface HallSearchParams {
  q?: string;
  city?: string;
  date?: string;
  endDate?: string;
  minCapacity?: number;
  maxCapacity?: number;
  minPrice?: number;
  maxPrice?: number;
  eventType?: string;
  facilities?: string[];
  rating?: number;
  sort?: string;
  page?: number;
  limit?: number;
  ownerId?: string;
  includeInactive?: boolean;
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function parseHallSearch(sp: Record<string, string | string[] | undefined>): HallSearchParams {
  const one = (k: string) => (Array.isArray(sp[k]) ? (sp[k] as string[])[0] : (sp[k] as string | undefined));
  const num = (k: string) => {
    const v = one(k);
    if (v === undefined || v === '') return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };
  const fac = one('facilities');
  return {
    q: one('q')?.trim() || undefined,
    city: one('city') || undefined,
    date: one('date') || undefined,
    endDate: one('endDate') || undefined,
    minCapacity: num('minCapacity'),
    maxCapacity: num('maxCapacity'),
    minPrice: num('minPrice'),
    maxPrice: num('maxPrice'),
    eventType: one('eventType') || undefined,
    facilities: fac ? fac.split(',').filter(Boolean) : undefined,
    rating: num('rating'),
    sort: one('sort') || 'recommended',
    page: Math.max(1, num('page') ?? 1),
    limit: Math.min(24, Math.max(1, num('limit') ?? 9)),
  };
}

export async function searchHalls(p: HallSearchParams) {
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (!p.includeInactive) filter.isActive = true;
  if (p.ownerId) filter.ownerId = p.ownerId;
  if (p.city) filter.city = new RegExp(`^${escapeRegex(p.city)}$`, 'i');
  if (p.eventType) filter.eventTypes = p.eventType;
  if (p.facilities?.length) filter.facilities = { $all: p.facilities };
  if (p.rating) filter.avgRating = { $gte: p.rating };
  if (p.minPrice !== undefined || p.maxPrice !== undefined) {
    filter.basePrice = {
      ...(p.minPrice !== undefined ? { $gte: p.minPrice } : {}),
      ...(p.maxPrice !== undefined ? { $lte: p.maxPrice } : {}),
    };
  }
  // A hall fits if its capacity range overlaps the requested range
  if (p.minCapacity !== undefined) filter.capacityMax = { $gte: p.minCapacity };
  if (p.maxCapacity !== undefined) filter.capacityMin = { $lte: p.maxCapacity };
  if (p.q) {
    const rx = new RegExp(escapeRegex(p.q), 'i');
    filter.$or = [{ name: rx }, { city: rx }, { address: rx }, { description: rx }, { eventTypes: rx }];
  }
  if (p.date) {
    const busy = await bookedHallIds(p.date, p.endDate || p.date);
    if (busy.length) filter._id = { $nin: busy };
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    recommended: { avgRating: -1, totalReviews: -1, createdAt: -1 },
    'price-asc': { basePrice: 1 },
    'price-desc': { basePrice: -1 },
    rating: { avgRating: -1, totalReviews: -1 },
    capacity: { capacityMax: -1 },
    newest: { createdAt: -1 },
  };
  const sort = sortMap[p.sort ?? 'recommended'] ?? sortMap.recommended;
  const page = p.page ?? 1;
  const limit = p.limit ?? 9;

  const [items, total] = await Promise.all([
    Hall.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Hall.countDocuments(filter),
  ]);

  return { items, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) };
}

export async function getHallPriceBounds() {
  await connectDB();
  const agg = await Hall.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: null,
        minPrice: { $min: '$basePrice' },
        maxPrice: { $max: '$basePrice' },
        minCap: { $min: '$capacityMin' },
        maxCap: { $max: '$capacityMax' },
      },
    },
  ]);
  const a = agg[0];
  return {
    minPrice: a?.minPrice ?? 0,
    maxPrice: a?.maxPrice ?? 500000,
    minCap: a?.minCap ?? 0,
    maxCap: a?.maxCap ?? 2000,
  };
}

export async function getCities(): Promise<string[]> {
  await connectDB();
  const cities = await Hall.distinct('city', { isActive: true });
  return (cities as string[]).sort();
}
