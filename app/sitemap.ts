import type { MetadataRoute } from 'next';
import { connectDB } from '@/lib/db';
import Hall from '@/models/Hall';

export const dynamic = 'force-dynamic';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${APP_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${APP_URL}/halls`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${APP_URL}/compare`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${APP_URL}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${APP_URL}/login`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${APP_URL}/register`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];
  try {
    await connectDB();
    const halls = await Hall.find({ isActive: true }).select('slug createdAt').lean();
    return [
      ...staticPages,
      ...halls.map((h) => ({
        url: `${APP_URL}/halls/${h.slug}`,
        lastModified: h.createdAt ? new Date(h.createdAt) : now,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
    ];
  } catch {
    return staticPages; // still valid when the database is unreachable
  }
}
