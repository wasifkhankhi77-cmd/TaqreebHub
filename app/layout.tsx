import type { Metadata, Viewport } from 'next';
import { DM_Sans, Fraunces, Noto_Nastaliq_Urdu } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers/Providers';

const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  weight: ['300', '400', '500'],
  variable: '--font-fraunces',
  display: 'swap',
});
const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-dm-sans',
  display: 'swap',
});
const urdu = Noto_Nastaliq_Urdu({
  subsets: ['arabic'],
  weight: ['400', '500', '600'],
  variable: '--font-urdu',
  display: 'swap',
  preload: false,
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: 'TaqreebHub · Book wedding & event halls online in Pakistan',
    template: '%s · TaqreebHub',
  },
  description:
    'Compare banquet halls, see live dynamic prices and book weddings, corporate events and birthdays in minutes with TaqreebHub.',
  keywords: ['wedding halls', 'banquet hall booking', 'event venues Pakistan', 'hall booking Karachi', 'Lahore marquee', 'TaqreebHub'],
  applicationName: 'TaqreebHub',
  authors: [{ name: 'TaqreebHub' }],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'TaqreebHub',
    locale: 'en_PK',
    url: APP_URL,
    title: 'TaqreebHub · Book wedding & event halls online',
    description: 'Compare halls, see live prices and book in minutes.',
    images: [{ url: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80', width: 1200, height: 630, alt: 'An elegant decorated wedding hall' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TaqreebHub · Book wedding & event halls online',
    description: 'Compare halls, see live prices and book in minutes.',
    images: ['https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80'],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#EFD8D0' },
    { media: '(prefers-color-scheme: dark)', color: '#2E2227' },
  ],
  width: 'device-width',
  initialScale: 1,
};

// Applies the saved theme / language before first paint (no flash)
const initScript = `(function(){try{var t=localStorage.getItem('taqreebhub-theme');if(t==='dark')document.documentElement.classList.add('dark');var l=localStorage.getItem('taqreebhub-lang');if(l==='ur'){document.documentElement.lang='ur';document.documentElement.dir='rtl';}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning className={`${fraunces.variable} ${dmSans.variable} ${urdu.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
