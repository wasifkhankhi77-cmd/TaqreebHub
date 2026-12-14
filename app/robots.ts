import type { MetadataRoute } from 'next';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/halls', '/halls/', '/compare', '/about'],
        disallow: ['/api/', '/admin/', '/super-admin/', '/dashboard', '/bookings', '/waitlist', '/invoices', '/profile', '/login', '/register', '/forgot-password'],
      },
    ],
    sitemap: `${APP_URL}/sitemap.xml`,
    host: APP_URL,
  };
}
