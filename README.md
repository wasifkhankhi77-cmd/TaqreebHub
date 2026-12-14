# TaqreebHub · Hall & Events Management System

Book wedding, corporate and birthday halls online. Built with **Next.js 14 (App Router)**, **MongoDB + Mongoose**, **NextAuth v5**, **Tailwind CSS**, **Framer Motion**, **Recharts**, **jsPDF** and **Nodemailer**.

Three roles (Super Admin, Admin, User), dynamic pricing, waitlist with auto-promotion, hall comparison, invoice PDFs, analytics, reviews, dark mode and English/Urdu.

---

## 1. Setup

Requirements: **Node.js 18.18+** and a MongoDB database (Atlas free tier or local).

```bash
npm install
cp .env.example .env        # Windows: copy .env.example .env
```

Open `.env` and set at least:

```env
MONGODB_URI=your_mongodb_connection_string_here
NEXTAUTH_SECRET=any_long_random_string      # openssl rand -base64 32
```

## 2. Connect MongoDB

**Atlas:** Create a free cluster → Database Access (add a user) → Network Access (allow your IP, or `0.0.0.0/0` for development) → Connect → Drivers → copy the string and paste it into `MONGODB_URI`, replacing `<password>`.

```env
MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/taqreebhub?retryWrites=true&w=majority
```

**Local:** `MONGODB_URI=mongodb://127.0.0.1:27017/taqreebhub`

If the URI has no database name, TaqreebHub uses a database called `taqreebhub`.

## 3. Seed demo data

```bash
npm run seed
```

> ⚠️ The seed **deletes** all TaqreebHub collections first, then creates demo data. Run it on an empty or demo database.

It creates 1 super admin, 2 admins, 3 users, 10 halls with Unsplash photos, pricing rules, platform settings, bookings in every status, invoices, reviews (with admin replies) and waitlist entries.

## 4. Run

```bash
npm run dev          # http://localhost:3000
npm run build && npm start     # production
```

## 5. Login credentials

| Role        | Email                | Password   | Lands on                |
| ----------- | -------------------- | ---------- | ----------------------- |
| Super Admin | `superadmin@hms.com` | `Admin@123` | `/super-admin/dashboard` |
| Admin       | `admin1@hms.com`     | `Admin@123` | `/admin/dashboard`       |
| Admin       | `admin2@hms.com`     | `Admin@123` | `/admin/dashboard`       |
| User        | `user1@hms.com`      | `User@123`  | `/dashboard`             |
| User        | `user2@hms.com`      | `User@123`  | `/dashboard`             |
| User        | `user3@hms.com`      | `User@123`  | `/dashboard`             |

Change these passwords before deploying anywhere public.

## 6. Optional configuration

- **Email (Nodemailer):** fill `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`. For Gmail use an *App Password*. If empty, emails are printed to the server console instead and nothing breaks.
- **Image uploads:** by default images are saved in `./uploads` and served from `/api/uploads/...`. Fill the three `CLOUDINARY_*` variables to upload to Cloudinary instead. (Note: on serverless hosts like Vercel the disk is read-only, so use Cloudinary there.)
- **Production:** set `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL` to your real domain (used for sitemap, canonical URLs and email links).

---

## Features

**Roles & security**
- Super Admin: manage admins (create / ban / delete), all halls, all bookings, all users, pricing rules, platform settings, system-wide analytics.
- Admin: own halls (CRUD + image upload), approve/reject bookings with reason, waitlist, reviews & replies, invoices (mark paid), own customers, own analytics.
- User: search, compare, book, waitlist, bookings, invoices, reviews, profile.
- RBAC in three layers: `middleware.ts`, server-side `requireRole()` in layouts, and per-route checks in every API handler.

**Unique features**
1. **Smart search & filters** – keyword, date availability, city, capacity slider, budget slider, event type, facilities, rating, sort, pagination. Filters live in the URL (shareable, SEO friendly).
2. **Hall comparison** – up to 3 halls, sticky bar, side-by-side table, best value (lowest price per guest) highlighted.
3. **Waitlist** – if a hall is taken the booking form switches to *Join waitlist*, shows your queue position; when a booking is cancelled/rejected the first person is promoted and emailed automatically.
4. **Dynamic pricing** – peak months +20%, weekends +10%, last-minute −15%, plus custom rules from the DB. Calculated per day, shown as a breakdown (“Base + Weekend surcharge = Total”). Admin dashboards show the pricing impact chart.
5. **Invoices** – created automatically when a booking is approved; vector PDF with jsPDF (download) and print-friendly view.

**Booking system** – date range, event type, guests, special requests, advance % (set by Super Admin), statuses pending → approved / rejected / cancelled / completed, **double-booking prevention** (server-side conflict check on create and approve), automatic email on every status change.

**Analytics** – revenue (6-month line), popular halls (bar), status (pie), pricing impact (area), occupancy rate, recent bookings. Super Admin sees everything, Admin sees only own halls.

**Reviews** – only after a completed booking, one per booking, admin can reply, average rating on cards, filter by rating.

**Also included** – dark mode (localStorage), English/Urdu with RTL (localStorage), Zod + React Hook Form on every form, sonner toasts, skeleton loaders, `loading.tsx` / `error.tsx`, empty states, accessible markup (ARIA, keyboard, focus rings).

**SEO** – Metadata API on every page, `generateMetadata` for hall pages, Open Graph + Twitter cards, `sitemap.ts`, `robots.ts`, JSON-LD (`EventVenue` / LocalBusiness, `Event`, `Review`, `AggregateRating`, `BreadcrumbList`, `WebSite`), semantic HTML, alt text, canonical URLs, `next/image`, breadcrumbs.

## Project structure

```
app/
  (auth)/        login, register, forgot-password (also handles ?token= reset)
  (public)/      landing, halls, halls/[slug], compare, about
  (user)/        dashboard, bookings, waitlist, invoices, profile
  (admin)/admin/         dashboard, halls (+new, +[id]/edit), bookings, waitlist, reviews, invoices, customers, profile
  (super-admin)/super-admin/  dashboard, admins, halls, bookings, users, pricing-rules, settings, profile
  api/           auth, halls, bookings, waitlist, reviews, pricing, analytics, users, invoices, settings, upload
components/      ui, layout, halls, bookings, dashboard, invoice, forms, shared, providers
lib/             db, auth(+config), validators, pricing, email, i18n, utils, queries, analytics, booking-service, api, guard
models/          User, Hall, Booking, Waitlist, Review, Invoice, PricingRule, Setting
scripts/seed.ts
middleware.ts
```

## Notes

- Dates are handled as whole days; a booking blocks the hall for every day in its range (pending and approved bookings both block).
- Revenue counts **approved + completed** bookings.
- `npm run seed` images are Unsplash URLs, so you need internet access when viewing the demo data.

## JazzCash online payment (advance)

Users can pay the advance amount of a pending or approved booking from **My bookings → Pay advance**.

1. Create a JazzCash sandbox merchant account at https://sandbox.jazzcash.com.pk and copy the Merchant ID, Password and Integrity Salt.
2. Put them in `.env` (and in Vercel → Environment Variables): `JAZZCASH_MERCHANT_ID`, `JAZZCASH_PASSWORD`, `JAZZCASH_INTEGRITY_SALT`.
3. Make sure `NEXT_PUBLIC_APP_URL` is your public site URL. JazzCash returns the customer to `/api/payments/jazzcash/callback`; the result is trusted only if its HMAC secure hash verifies.
4. No merchant account yet (e.g. for a class presentation)? Set `JAZZCASH_DEMO=true` to get a clearly labelled demo payment screen. Never enable demo mode on a real public site.

The payment status (`unpaid / pending / paid / failed`) is stored on the booking and shown to users and admins.
