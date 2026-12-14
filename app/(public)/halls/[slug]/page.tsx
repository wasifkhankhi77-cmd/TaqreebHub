import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Check, MapPin, Users, Calendar } from 'lucide-react';
import { connectDB } from '@/lib/db';
import Hall from '@/models/Hall';
import Review from '@/models/Review';
import Booking from '@/models/Booking';
import User from '@/models/User';
import { formatDate, formatPKR, serialize } from '@/lib/utils';
import { Gallery } from '@/components/halls/Gallery';
import { BookingForm } from '@/components/bookings/BookingForm';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Stars } from '@/components/ui/stars';
import { Pill } from '@/components/ui/badge';
import { CompareToggleButton } from '@/components/halls/CompareToggleButton';

export const dynamic = 'force-dynamic';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

async function getHall(slug: string) {
  await connectDB();
  return Hall.findOne({ slug, isActive: true }).lean();
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  let hall;
  try {
    hall = await getHall(params.slug);
  } catch {
    return { title: 'Hall' };
  }
  if (!hall) return { title: 'Hall not found', robots: { index: false } };
  const title = `${hall.name} · ${hall.city} Event Hall`;
  const description = `${hall.name} in ${hall.city}: fits ${hall.capacityMin}–${hall.capacityMax} guests, from ${formatPKR(hall.basePrice)} per day. ${hall.description.slice(0, 110)}…`;
  const url = `/halls/${hall.slug}`;
  return {
    title,
    description,
    keywords: [hall.name, `${hall.city} banquet hall`, ...hall.eventTypes.map((e) => `${e.toLowerCase()} hall ${hall.city}`), ...hall.facilities],
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      title,
      description,
      url,
      images: hall.images.slice(0, 3).map((src) => ({ url: src, alt: `${hall.name} in ${hall.city}` })),
    },
    twitter: { card: 'summary_large_image', title, description, images: hall.images.slice(0, 1) },
  };
}

export default async function HallDetailPage({ params }: { params: { slug: string } }) {
  const hall = await getHall(params.slug);
  if (!hall) notFound();

  const [reviews, blockedRaw, owner] = await Promise.all([
    Review.find({ hallId: hall._id }).sort({ createdAt: -1 }).limit(20).populate('userId', 'name').lean(),
    Booking.find({ hallId: hall._id, status: { $in: ['pending', 'approved'] }, endDate: { $gte: new Date() } })
      .select('startDate endDate')
      .lean(),
    User.findById(hall.ownerId).select('name').lean(),
  ]);

  const blocked = blockedRaw.map((b) => ({ start: new Date(b.startDate).toISOString(), end: new Date(b.endDate).toISOString() }));
  const hallData = serialize({
    _id: String(hall._id),
    name: hall.name,
    capacityMin: hall.capacityMin,
    capacityMax: hall.capacityMax,
    eventTypes: hall.eventTypes,
    basePrice: hall.basePrice,
  });
  const url = `${APP_URL}/halls/${hall.slug}`;

  // ── Structured data: LocalBusiness + Event (+ Reviews) ──
  const localBusiness = {
    '@context': 'https://schema.org',
    '@type': 'EventVenue',
    '@id': `${url}#venue`,
    name: hall.name,
    description: hall.description,
    image: hall.images,
    url,
    address: { '@type': 'PostalAddress', streetAddress: hall.address, addressLocality: hall.city, addressCountry: 'PK' },
    maximumAttendeeCapacity: hall.capacityMax,
    priceRange: `From ${formatPKR(hall.basePrice)} per day`,
    amenityFeature: hall.facilities.map((f) => ({ '@type': 'LocationFeatureSpecification', name: f, value: true })),
    ...(hall.totalReviews > 0
      ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: hall.avgRating, reviewCount: hall.totalReviews, bestRating: 5, worstRating: 1 } }
      : {}),
    review: reviews.slice(0, 10).map((r) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: (r.userId as unknown as { name?: string })?.name ?? 'Guest' },
      datePublished: new Date(r.createdAt).toISOString().slice(0, 10),
      reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5, worstRating: 1 },
      reviewBody: r.comment,
    })),
  };
  const event = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: `Book ${hall.name} for your event`,
    description: `Host your ${hall.eventTypes.join(', ').toLowerCase()} at ${hall.name}, ${hall.city}.`,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: { '@type': 'Place', name: hall.name, address: { '@type': 'PostalAddress', streetAddress: hall.address, addressLocality: hall.city, addressCountry: 'PK' } },
    image: hall.images.slice(0, 1),
    organizer: { '@type': 'Organization', name: owner?.name ?? 'TaqreebHub', url: APP_URL },
    offers: { '@type': 'Offer', price: hall.basePrice, priceCurrency: 'PKR', availability: 'https://schema.org/InStock', url },
  };

  return (
    <article className="px-5 pb-16 pt-2 sm:px-12" itemScope itemType="https://schema.org/EventVenue">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(event) }} />

      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Halls', href: '/halls' }, { label: hall.city, href: `/halls?city=${encodeURIComponent(hall.city)}` }, { label: hall.name }]} />

      <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div className="flex min-w-0 flex-col gap-3">
          <h1 itemProp="name" className="font-serif font-light leading-[1.02] tracking-[-0.03em]" style={{ fontSize: 'clamp(36px,4.8vw,60px)' }}>
            {hall.name}
          </h1>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-mauve" aria-hidden="true" />
              <span itemProp="address">
                {hall.address}, {hall.city}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-mauve" aria-hidden="true" />
              {hall.capacityMin}–{hall.capacityMax} guests
            </span>
            <span className="inline-flex items-center gap-2">
              <Stars value={hall.avgRating} />
              <span className="font-semibold text-ink">{hall.totalReviews ? hall.avgRating.toFixed(1) : 'New'}</span>
              {hall.totalReviews > 0 && <span>({hall.totalReviews} reviews)</span>}
            </span>
          </div>
        </div>
        <CompareToggleButton hall={{ id: String(hall._id), slug: hall.slug, name: hall.name, image: hall.images[0], city: hall.city }} />
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="flex min-w-0 flex-col gap-10">
          <Gallery images={hall.images} name={hall.name} city={hall.city} />

          <section aria-labelledby="about-h" className="flex flex-col gap-4">
            <h2 id="about-h" className="font-serif text-3xl font-normal">
              About this <em className="text-mauve">hall</em>
            </h2>
            <p itemProp="description" className="whitespace-pre-line text-[16px] leading-[1.75] text-muted">
              {hall.description}
            </p>
          </section>

          <section aria-labelledby="fac-h" className="flex flex-col gap-4">
            <h2 id="fac-h" className="font-serif text-3xl font-normal">
              Facilities
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {hall.facilities.map((f) => (
                <li key={f} className="flex items-center gap-3 rounded-2xl bg-sand px-4 py-3 text-[15px] font-semibold">
                  <Check className="h-[18px] w-[18px] text-mauve" aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="ev-h" className="flex flex-col gap-4">
            <h2 id="ev-h" className="font-serif text-3xl font-normal">
              Perfect for
            </h2>
            <ul className="flex flex-wrap gap-2">
              {hall.eventTypes.map((e) => (
                <li key={e}>
                  <Pill className="px-4 py-2 text-sm">{e}</Pill>
                </li>
              ))}
            </ul>
          </section>

          {blocked.length > 0 && (
            <section aria-labelledby="busy-h" className="flex flex-col gap-4">
              <h2 id="busy-h" className="font-serif text-3xl font-normal">
                Upcoming booked dates
              </h2>
              <ul className="flex flex-wrap gap-2">
                {blocked.slice(0, 12).map((b, i) => (
                  <li key={i} className="inline-flex items-center gap-2 rounded-full bg-[#FADBD8] px-4 py-2 text-sm font-semibold text-[#8C1D18]">
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    {formatDate(b.start, 'dd MMM')}
                    {b.start.slice(0, 10) !== b.end.slice(0, 10) && ` – ${formatDate(b.end, 'dd MMM')}`}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="rev-h" className="flex flex-col gap-5">
            <h2 id="rev-h" className="font-serif text-3xl font-normal">
              Guest <em className="text-mauve">reviews</em>
            </h2>
            {reviews.length === 0 ? (
              <p className="rounded-3xl bg-sand p-6 text-muted">No reviews yet. Reviews appear after guests complete an event here.</p>
            ) : (
              <ul className="flex flex-col gap-4">
                {reviews.map((r) => (
                  <li key={String(r._id)} className="surface flex flex-col gap-3 p-6" itemProp="review" itemScope itemType="https://schema.org/Review">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold" itemProp="author">
                        {(r.userId as unknown as { name?: string })?.name ?? 'Guest'}
                      </span>
                      <span className="text-xs font-semibold text-muted">{formatDate(r.createdAt)}</span>
                    </div>
                    <Stars value={r.rating} />
                    <p className="text-[15px] leading-relaxed text-muted" itemProp="reviewBody">
                      {r.comment}
                    </p>
                    {r.adminReply && (
                      <div className="rounded-2xl bg-sand p-4 text-sm">
                        <span className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-mauve-deep">Reply from the hall</span>
                        {r.adminReply}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start" aria-label="Booking">
          <div className="surface flex flex-col gap-5 p-6 sm:p-7">
            <div className="flex items-end justify-between gap-3 border-b border-line pb-5">
              <div className="flex flex-col">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">From</span>
                <span className="font-serif text-[34px] leading-none">{formatPKR(hall.basePrice)}</span>
              </div>
              <span className="pb-1 text-sm text-muted">per day · dynamic pricing</span>
            </div>
            <BookingForm hall={hallData} blocked={blocked} />
          </div>
        </aside>
      </div>
    </article>
  );
}
