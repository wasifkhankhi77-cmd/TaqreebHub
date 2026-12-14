/**
 * Seed script: npm run seed
 * ⚠️  Clears the TaqreebHub collections first, then inserts demo data.
 *
 * Creates: 1 super admin, 2 admins, 3 users, 10 halls (Unsplash images),
 * pricing rules, platform settings, bookings (all statuses), invoices, reviews and waitlist entries.
 */
import dns from 'dns';
import dotenv from 'dotenv';
import path from 'path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

// Some ISPs/routers fail SRV/TXT lookups needed by mongodb+srv:// URIs; use public DNS for this process.
if (process.env.MONGODB_URI?.startsWith('mongodb+srv://')) dns.setServers(['8.8.8.8', '1.1.1.1']);

import User from '../models/User';
import Hall from '../models/Hall';
import Booking from '../models/Booking';
import Waitlist from '../models/Waitlist';
import Review from '../models/Review';
import Invoice from '../models/Invoice';
import PricingRule from '../models/PricingRule';
import Setting from '../models/Setting';
import { calculatePrice, advanceAmount, DEFAULT_RULES } from '../lib/pricing';
import { slugify } from '../lib/utils';

const U = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=75`;

const PHOTOS = {
  a: U('photo-1519167758481-83f550bb49b3'),
  b: U('photo-1464366400600-7168b8af9bc3'),
  c: U('photo-1511795409834-ef04bbd61622'),
  d: U('photo-1478146059778-26028b07395a'),
  e: U('photo-1469371670807-013ccf25f16a'),
  f: U('photo-1505236858219-8359eb29e329'),
  g: U('photo-1431540015161-0bf868a2d407'),
  h: U('photo-1517457373958-b7bdd4587205'),
  i: U('photo-1530103862676-de8c9debad1d'),
  j: U('photo-1523580846011-d3a5bc25702b'),
  k: U('photo-1540575467063-178a50c2df87'),
  l: U('photo-1523438885200-e635ba2c371e'),
  m: U('photo-1465495976277-4387d4b0b4c6'),
  n: U('photo-1522673607200-164d1b6ce486'),
};

const daysFromNow = (n: number) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d;
};

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('your_mongodb_connection_string')) {
    console.error('❌ MONGODB_URI is not set. Copy .env.example to .env and add your connection string.');
    process.exit(1);
  }
  const hasDbName = /^mongodb(\+srv)?:\/\/[^/]+\/[^?]+/.test(uri);
  await mongoose.connect(uri, hasDbName ? {} : { dbName: 'taqreebhub' });
  console.log('✅ Connected to MongoDB');

  await Promise.all([
    User.deleteMany({}),
    Hall.deleteMany({}),
    Booking.deleteMany({}),
    Waitlist.deleteMany({}),
    Review.deleteMany({}),
    Invoice.deleteMany({}),
    PricingRule.deleteMany({}),
    Setting.deleteMany({}),
  ]);
  console.log('🧹 Cleared old data');

  // ── Users ────────────────────────────────────────────────
  const adminPw = await bcrypt.hash('Admin@123', 12);
  const userPw = await bcrypt.hash('User@123', 12);
  const [superAdmin, admin1, admin2] = await User.insertMany([
    { name: 'Super Admin', email: 'superadmin@hms.com', password: adminPw, role: 'super-admin', phone: '+92 300 0000001', city: 'Karachi' },
    { name: 'Hamza Malik', email: 'admin1@hms.com', password: adminPw, role: 'admin', phone: '+92 301 1111111', city: 'Karachi' },
    { name: 'Sana Iqbal', email: 'admin2@hms.com', password: adminPw, role: 'admin', phone: '+92 302 2222222', city: 'Lahore' },
  ]);
  const [user1, user2, user3] = await User.insertMany([
    { name: 'Ayesha Khan', email: 'user1@hms.com', password: userPw, role: 'user', phone: '+92 311 3333333', city: 'Karachi' },
    { name: 'Bilal Ahmed', email: 'user2@hms.com', password: userPw, role: 'user', phone: '+92 312 4444444', city: 'Lahore' },
    { name: 'Zara Sheikh', email: 'user3@hms.com', password: userPw, role: 'user', phone: '+92 313 5555555', city: 'Islamabad' },
  ]);
  console.log('👤 Users created');

  // ── Settings + pricing rules ─────────────────────────────
  await Setting.create({ key: 'platform' });
  await PricingRule.insertMany(
    DEFAULT_RULES.map((r) => ({
      name: r.name,
      type: r.type,
      condition: { months: r.condition?.months ?? [], days: r.condition?.days ?? [], daysBefore: r.condition?.daysBefore ?? 0 },
      adjustment: r.adjustment,
      isActive: true,
      createdBy: superAdmin._id,
    })),
  );
  await PricingRule.create({
    name: 'Eid week premium',
    type: 'custom',
    condition: { months: [4], days: [], daysBefore: 0 },
    adjustment: 12,
    isActive: false,
    createdBy: superAdmin._id,
  });
  console.log('💰 Pricing rules created');

  // ── Halls ────────────────────────────────────────────────
  const hallDefs = [
    { name: 'Royal Pearl Banquet', city: 'Karachi', address: 'Block 9, Clifton', min: 200, max: 900, price: 220000, owner: admin1, photos: [PHOTOS.a, PHOTOS.b, PHOTOS.m], fac: ['Parking', 'AC', 'Stage', 'Catering', 'Generator', 'Bridal Room', 'Valet', 'Decor'], ev: ['Wedding', 'Walima', 'Engagement'], d: 'A grand banquet with crystal chandeliers, a LED-backed stage and a dedicated bridal suite. Perfect for large weddings with full in-house catering and valet parking.' },
    { name: 'Emerald Garden Marquee', city: 'Lahore', address: 'DHA Phase 5', min: 300, max: 1200, price: 260000, owner: admin2, photos: [PHOTOS.l, PHOTOS.n, PHOTOS.e], fac: ['Parking', 'Stage', 'Catering', 'Generator', 'Decor', 'Security', 'Sound System'], ev: ['Wedding', 'Mehndi', 'Walima'], d: 'A lush open-air marquee with manicured lawns, fairy lights and a covered all-weather section. Ideal for mehndi nights and big family weddings.' },
    { name: 'Skyline Conference Center', city: 'Islamabad', address: 'Blue Area', min: 50, max: 400, price: 150000, owner: admin1, photos: [PHOTOS.k, PHOTOS.g, PHOTOS.h], fac: ['Parking', 'AC', 'WiFi', 'Projector', 'Sound System', 'Generator', 'Security'], ev: ['Corporate', 'Conference'], d: 'A modern conference centre in the heart of Blue Area with tiered seating, 4K projection, high-speed WiFi and breakout rooms for seminars and product launches.' },
    { name: 'Golden Leaf Hall', city: 'Karachi', address: 'Gulshan-e-Iqbal', min: 150, max: 600, price: 120000, owner: admin1, photos: [PHOTOS.c, PHOTOS.d], fac: ['Parking', 'AC', 'Stage', 'Catering', 'Generator'], ev: ['Wedding', 'Birthday', 'Engagement'], d: 'A warm, golden-toned hall with an elegant stage and flexible seating. Great value for mid-size weddings, engagements and milestone birthdays.' },
    { name: 'Moonlight Terrace', city: 'Lahore', address: 'Gulberg III', min: 40, max: 250, price: 95000, owner: admin2, photos: [PHOTOS.i, PHOTOS.j], fac: ['AC', 'Sound System', 'Decor', 'WiFi', 'Valet'], ev: ['Birthday', 'Engagement', 'Corporate'], d: 'A rooftop terrace with skyline views, designed for intimate celebrations, sunset engagements and cocktail-style corporate evenings.' },
    { name: 'Heritage Palace', city: 'Rawalpindi', address: 'Saddar Road', min: 250, max: 1000, price: 200000, owner: admin2, photos: [PHOTOS.e, PHOTOS.a, PHOTOS.b], fac: ['Parking', 'AC', 'Stage', 'Catering', 'Generator', 'Bridal Room', 'Security', 'Decor'], ev: ['Wedding', 'Walima', 'Mehndi'], d: 'Inspired by Mughal architecture, Heritage Palace offers carved arches, a royal stage and a spacious bridal wing. Built for unforgettable shaadi celebrations.' },
    { name: 'Blue Lagoon Banquet', city: 'Karachi', address: 'Sea View, DHA Phase 8', min: 100, max: 500, price: 180000, owner: admin1, photos: [PHOTOS.f, PHOTOS.c], fac: ['Parking', 'AC', 'Stage', 'Catering', 'Valet', 'Sound System'], ev: ['Wedding', 'Birthday', 'Corporate'], d: 'A contemporary banquet a few minutes from the beach, with floor-to-ceiling windows, ambient lighting and a flexible stage for any occasion.' },
    { name: 'Orchid Event Lounge', city: 'Faisalabad', address: 'Canal Road', min: 30, max: 200, price: 70000, owner: admin2, photos: [PHOTOS.j, PHOTOS.i], fac: ['AC', 'WiFi', 'Sound System', 'Projector', 'Parking'], ev: ['Birthday', 'Corporate', 'Engagement'], d: 'A cosy, modern lounge for birthdays, small engagements and team events, with a built-in sound system and projector.' },
    { name: 'Grand Imperial Hall', city: 'Islamabad', address: 'F-7 Markaz', min: 200, max: 800, price: 240000, owner: admin1, photos: [PHOTOS.d, PHOTOS.m, PHOTOS.n], fac: ['Parking', 'AC', 'Stage', 'Catering', 'Generator', 'Bridal Room', 'Valet', 'Security'], ev: ['Wedding', 'Walima', 'Conference'], d: 'A premium hall in F-7 with a double-height ceiling, in-house caterers and a private entrance for the bridal party.' },
    { name: 'Sunrise Community Hall', city: 'Multan', address: 'Bosan Road', min: 100, max: 700, price: 85000, owner: admin2, photos: [PHOTOS.c, PHOTOS.h], fac: ['Parking', 'AC', 'Generator', 'Catering', 'Stage'], ev: ['Wedding', 'Birthday', 'Mehndi', 'Other'], d: 'An affordable, well-kept hall for community gatherings and family functions, with generous parking and reliable backup power.' },
  ];

  const halls = await Hall.insertMany(
    hallDefs.map((h) => ({
      name: h.name,
      slug: slugify(`${h.name} ${h.city}`),
      description: h.d,
      images: h.photos,
      address: `${h.address}, ${h.city}`,
      city: h.city,
      capacityMin: h.min,
      capacityMax: h.max,
      basePrice: h.price,
      facilities: h.fac,
      eventTypes: h.ev,
      ownerId: h.owner._id,
      isActive: true,
    })),
  );
  console.log(`🏛️  ${halls.length} halls created`);

  // ── Bookings ─────────────────────────────────────────────
  const rules = DEFAULT_RULES;
  let counter = 1000;
  type St = 'pending' | 'approved' | 'rejected' | 'cancelled' | 'completed';
  const mk = async (hallIdx: number, user: typeof user1, startOffset: number, len: number, status: St, ev: string, guests: number, extra: Record<string, unknown> = {}) => {
    const hall = halls[hallIdx];
    const start = daysFromNow(startOffset);
    const end = daysFromNow(startOffset + len - 1);
    const price = calculatePrice({ basePrice: hall.basePrice, startDate: start, endDate: end, rules, now: new Date(start.getTime() - 20 * 86_400_000) });
    const id = new Date();
    return Booking.create({
      bookingId: `TQ-${String(id.getFullYear()).slice(2)}${String(id.getMonth() + 1).padStart(2, '0')}${String(id.getDate()).padStart(2, '0')}-S${++counter}`,
      userId: user._id,
      hallId: hall._id,
      startDate: start,
      endDate: end,
      eventType: ev,
      guestCount: guests,
      specialRequests: '',
      basePrice: price.subtotal,
      finalPrice: price.finalPrice,
      priceBreakdown: { base: price.subtotal, surcharges: price.surcharges, discount: price.discount, discounts: price.discounts, days: price.days },
      advancePaid: advanceAmount(price.finalPrice, 25),
      status,
      ...extra,
    });
  };

  const bookings = [
    // completed (past) → reviewable
    await mk(0, user1, -75, 1, 'completed', 'Wedding', 600),
    await mk(1, user2, -60, 2, 'completed', 'Mehndi', 800),
    await mk(2, user3, -50, 1, 'completed', 'Corporate', 200),
    await mk(3, user1, -40, 1, 'completed', 'Birthday', 250),
    await mk(5, user2, -33, 1, 'completed', 'Walima', 700),
    await mk(6, user3, -28, 1, 'completed', 'Corporate', 150),
    await mk(8, user1, -20, 1, 'completed', 'Wedding', 500),
    await mk(4, user2, -18, 1, 'completed', 'Engagement', 120),
    // approved (future)
    await mk(0, user2, 14, 1, 'approved', 'Wedding', 700),
    await mk(1, user3, 21, 2, 'approved', 'Wedding', 900),
    await mk(5, user1, 30, 1, 'approved', 'Wedding', 650),
    await mk(8, user3, 45, 1, 'approved', 'Walima', 600),
    // pending
    await mk(0, user3, 60, 1, 'pending', 'Engagement', 300),
    await mk(3, user2, 25, 1, 'pending', 'Birthday', 200),
    await mk(6, user1, 12, 1, 'pending', 'Corporate', 180),
    await mk(2, user1, 8, 1, 'pending', 'Conference', 250),
    // rejected / cancelled
    await mk(4, user3, 18, 1, 'rejected', 'Birthday', 100, { rejectionReason: 'The terrace is reserved for a private event on that date.' }),
    await mk(9, user2, 35, 1, 'cancelled', 'Mehndi', 400),
  ];

  // invoices for approved + completed
  const invoiceDocs = bookings
    .filter((b) => b.status === 'approved' || b.status === 'completed')
    .map((b, i) => ({
      invoiceNumber: `INV-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${2000 + i}`,
      bookingId: b._id,
      userId: b.userId,
      hallId: b.hallId,
      amount: b.finalPrice,
      status: b.status === 'completed' ? 'paid' : 'unpaid',
      issuedAt: new Date(),
    }));
  await Invoice.insertMany(invoiceDocs);
  console.log(`📅 ${bookings.length} bookings and ${invoiceDocs.length} invoices created`);

  // ── Reviews (completed bookings) ─────────────────────────
  const reviewTexts: [number, number, string, string?][] = [
    [0, 5, 'Absolutely stunning hall. The staff handled 600 guests without a single hiccup and the stage looked incredible.', 'Thank you Ayesha! It was a pleasure hosting your family.'],
    [1, 5, 'The lawns and lighting were magical for our mehndi. Parking was easy and the team was very helpful.'],
    [2, 4, 'Great facilities for our product launch. WiFi was fast and the projector was crisp. Catering could be a bit quicker.', 'Appreciate the feedback, we are improving our service times.'],
    [3, 4, 'Good value for money and a lovely stage. Perfect for my daughter\'s birthday.'],
    [4, 5, 'Beautiful venue right by the sea. Our walima guests loved it.'],
    [5, 4, 'Cosy and well equipped for a team event. Highly recommend.'],
    [6, 3, 'Decent hall at a fair price. AC was a little weak in the afternoon but the staff fixed it quickly.', 'Thanks for letting us know, the AC has been serviced.'],
    [7, 5, 'Our engagement on the terrace was perfect. Sunset views were breathtaking.'],
  ];
  for (const [idx, rating, comment, reply] of reviewTexts) {
    const b = bookings[idx];
    await Review.create({ userId: b.userId, hallId: b.hallId, bookingId: b._id, rating, comment, adminReply: reply ?? '' });
  }
  // recompute hall ratings
  const agg = await Review.aggregate([{ $group: { _id: '$hallId', avg: { $avg: '$rating' }, count: { $sum: 1 } } }]);
  for (const a of agg) await Hall.updateOne({ _id: a._id }, { avgRating: Math.round(a.avg * 10) / 10, totalReviews: a.count });
  console.log('⭐ Reviews created');

  // ── Waitlist (for a date already approved at Royal Pearl) ─
  await Waitlist.create({ userId: user1._id, hallId: halls[0]._id, startDate: daysFromNow(14), endDate: daysFromNow(14), eventType: 'Wedding', guestCount: 500, position: 1, status: 'waiting' });
  await Waitlist.create({ userId: user3._id, hallId: halls[0]._id, startDate: daysFromNow(14), endDate: daysFromNow(14), eventType: 'Engagement', guestCount: 250, position: 2, status: 'waiting' });
  console.log('⏳ Waitlist entries created');

  console.log('\n🎉 Seed complete!\n');
  console.log('  Super admin : superadmin@hms.com / Admin@123');
  console.log('  Admins      : admin1@hms.com, admin2@hms.com / Admin@123');
  console.log('  Users       : user1@hms.com, user2@hms.com, user3@hms.com / User@123\n');
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('❌ Seed failed:', err);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
