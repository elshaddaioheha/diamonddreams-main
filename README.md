# Diamond Dreams

Next.js app for Diamond Dreams Conglomerate: group homepage, bridal / Diamond Girl / décor storefronts, service bookings, Diamond Dreams Academy (TEBI), and the LEAP Foundation.

**Stack:** Next.js 16, TypeScript, Tailwind CSS v4, Prisma + PostgreSQL, NextAuth.js v5, Paystack, Bunny.net Stream.

## Getting started

Copy `.env.example` to `.env` and fill in the values. Install dependencies, then start the local database and the app:

```bash
pnpm install
pnpm db:dev
pnpm exec prisma db push
pnpm db:seed-dev
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Academy routes live at `/academy`.

### Local development database (Windows)

`pnpm db:dev` runs an isolated PostgreSQL instance without a system-wide install. Keep that terminal open while the site is running. On first start, the script creates `.local-postgres/`, saves a copy of the original `.env` as `.local-postgres/original.env`, and points both `DATABASE_URL` and `DIRECT_URL` at the local database on `127.0.0.1:55432`. These files contain credentials and are ignored by Git. Restart the same command after a reboot; the data persists between runs.

For a newly created local database, initialize its tables and optionally add clearly labeled demo products and a local-only admin account:

```bash
pnpm exec prisma db push
pnpm db:seed-dev
```

The seed refuses to run unless `DATABASE_URL` points at this local database. The generated admin login is stored in `.local-postgres/dev-admin.txt`. Use it only for local development. To return to the previous database settings, stop the local site and database and restore the backed-up `.env` yourself.

### Environment

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Pooled Postgres URL used at runtime |
| `DIRECT_URL` | Direct Postgres URL used by Prisma migrate / `db push` |
| `NEXTAUTH_SECRET` | Session signing secret |
| `NEXTAUTH_URL` | Public app URL (`http://localhost:3000` locally; HTTPS in production) |
| `PAYSTACK_SECRET_KEY` | Server-side Paystack charges and webhooks |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Client-side Paystack checkout |
| `BUNNY_STREAM_LIBRARY_ID` | Bunny.net Stream library |
| `NEXT_PUBLIC_BUNNY_LIBRARY_ID` | Same library ID, exposed to the lesson player |
| `BUNNY_API_KEY` | Bunny.net account API key |

## Architecture

```
src/
├── app/
│   ├── (pillars)/
│   │   ├── academy/                 ← TEBI landing + LMS
│   │   │   ├── page.tsx             ← public marketing page
│   │   │   ├── confirm-payment/
│   │   │   └── (app)/               ← signed-in academy shell
│   │   │       ├── dashboard/
│   │   │       ├── admin/
│   │   │       └── courses/[slug]/
│   │   │           └── lessons/[lessonSlug]/
│   │   ├── bridal/  girl/  decor/
│   │   └── foundation/leap/
│   ├── api/
│   │   ├── auth/
│   │   ├── payments/
│   │   ├── progress/
│   │   ├── shop/
│   │   └── admin/
│   ├── admin/                       ← catalog, orders, bookings
│   ├── login/  register/  cart/  checkout/
│   ├── orders/  wishlist/  appointments/
│   ├── sitemap.ts  robots.ts
│   └── layout.tsx
├── components/
│   ├── academy/                     ← TEBI marketing + LMS UI
│   ├── catalog/                     ← storefront, checkout, bookings
│   ├── foundation/                  ← LEAP
│   ├── home/                        ← group homepage
│   └── global/                      ← Navbar, Footer, FadeIn, TaglineCarousel
└── lib/
    ├── db.ts                        ← Prisma client singleton
    ├── seo.ts
    ├── site-navigation.ts
    └── academy-access.ts
```

`src/middleware.ts` rewrites each pillar subdomain to its matching route, so `tebi.diamonddreamsgroup.com` stays in the address bar while the app serves `/academy`. Dashboard, admin, and lesson routes require a signed-in session.

Shared marketing motion is limited to `FadeIn` and `TaglineCarousel`. Academy hero backgrounds use static CSS gradients. Lesson video uses a lazy Bunny.net iframe with autoplay off.

## Academy (TEBI LMS)

The academy started as a marketing landing page and now runs as an LMS plus marketing hybrid. Public copy lives on `/academy`. Enrolled students use `/academy/dashboard` and `/academy/courses/[slug]/lessons/[lessonSlug]`.

### Courses

Three published tracks are the default catalogue:

| Slug | Title | Tier |
| --- | --- | --- |
| `intro-to-event-planning` | Introduction to Event Planning Business | Beginner |
| `authority-event-planner` | The Authority Event Planner™ | Professional |
| `authority-event-planner-mastery` | The Authority Event Planner™ Mastery | Elite Mastery |

Prices are stored in kobo (NGN × 100). On a local development database, visiting a missing course slug can seed that outline so the LMS is inspectable on a fresh DB. Production content is managed in `/academy/admin`.

### Learning flow

1. A visitor browses `/academy` and opens a course at `/academy/courses/[slug]`.
2. Enrollment goes through Paystack. Signed-in shoppers use `/api/payments/initialize`. Guests pay first, then finish account setup at `/academy/confirm-payment`.
3. After enrollment, lesson pages render HTML body content, an optional Bunny video, module navigation, and previous/next links.
4. **Mark Complete** posts to `/api/progress`. Progress is stored per user and lesson in `LessonProgress`.
5. The dashboard lists enrolled courses with completion counts.

Lesson, dashboard, and admin routes redirect unsigned visitors to `/login`. Locked lessons show a padlock until the student is enrolled. Local academy preview (`isLocalAcademyPreview`) is limited to development on localhost with a local database.

### Admin

Users with the `ADMIN` role can manage courses, modules, lessons, and enrollments at `/academy/admin`. Course APIs live under `/api/admin/courses`, `/api/admin/modules`, `/api/admin/lessons`, and `/api/admin/enrollments`.

### Auth

NextAuth.js v5 with the Prisma adapter and a credentials provider. Passwords are hashed with bcrypt. Register at `/register` or `/api/auth/register`. Guest checkout enrollment uses `/api/auth/register-enroll`.

### Data model

`User` sits at the centre of the schema and connects to every pillar:

- Academy: `Course` → `Module` → `Lesson`, plus `Enrollment` and `LessonProgress`
- Services: `Booking` (`DECOR_CONSULTATION`, `BRIDAL_FITTING`, `EVENT_PLANNING`, `GARDEN_VISIT`)
- Commerce: `Product`, `Order`, `OrderItem`, `WishlistItem`
- Foundation: `Donation`, `Application`

Roles are `STUDENT`, `CUSTOMER`, and `ADMIN`. Paid records can store a Paystack reference. Schema lives in `prisma/schema.prisma`. Runtime connections use the `pg` driver adapter in `src/lib/db.ts`. Prisma migrate / `db push` use `DIRECT_URL` from `prisma.config.ts`.

### Performance

These rules stay in force for the Nigeria / Africa audience:

- Images use AVIF/WebP, a 1-day cache TTL, and a short device-size list (`next.config.ts`).
- Lesson video is a lazy Bunny iframe with `autoplay=false`.
- Internal navigation uses `next/link`.
- Fonts are loaded through the app’s type system; keep them self-hosted.
- Marketing animation stays on `FadeIn` / `TaglineCarousel`. Avoid infinite background motion.

## SEO

Site-wide metadata, Open Graph, and JSON-LD live in `src/lib/seo.ts` and `src/app/layout.tsx`. The academy landing page sets its own canonical URL on `https://tebi.diamonddreamsgroup.com`. `src/app/sitemap.ts` lists group, shop, appointment, about, resources, academy, and LEAP URLs. `src/app/robots.ts` allows public pages and blocks `/admin/`, `/academy/admin`, `/orders/`, and `/api/`.

## Storefront catalog

The Bridal, Diamond Girl and Decor storefronts live at `/bridal`, `/girl` and `/decor` and use the same `Product` table. Signed-in users with the `ADMIN` role can add, edit, and publish products at `/admin/catalog`. Prices in that form are entered in naira and stored in kobo. Blank stock means unlimited or made to order; zero means out of stock. Product images accept a local `/` path or an HTTP(S) URL.

The existing `category` field identifies both the storefront and its optional collection: `bridal`, `bridal:dresses`, `girl:accessories` or `decor:decorations`, for example. Existing products tagged `bridal` remain visible. Unpublished products are never shown publicly. Add real product data through the catalog manager; the storefronts show a coming-soon message until products are published.

The storefronts share a cart and guest checkout. Delivery costs ₦2,000 and mall pickup is free. Shoppers can select card or bank transfer through hosted Paystack checkout, or reserve pickup items for five days and pay at the mall. Online orders hold stock for 45 minutes. Signed-in shoppers can use `/wishlist` and `/orders`. Guests can save the private order link shown after checkout. Staff review orders, record mall payments, cancel unpaid reservations, and mark paid orders fulfilled at `/admin/orders`.

Visitors can request a bridal fitting, decoration consultation, event-planning appointment, or Diamond Garden visit at `/appointments`. Staff review the preferred date and follow up at `/admin/bookings`. A request stays pending until staff confirm it.

For an existing database, apply `prisma/commerce-checkout.sql`, `prisma/decor-booking.sql`, and `prisma/storefront-flows.sql` in that order before deploying. Configure a public HTTPS `NEXTAUTH_URL` and the Paystack webhook at `/api/payments/webhook`. The shop releases expired stock holds when it checks availability. A payment received after expiry goes to manual review.

## Lead generation

The public funnel is academy / SEO pages → consultation or course CTA → WhatsApp or Paystack enrollment. The footer and LEAP page link to WhatsApp at `https://wa.me/2348093000380`. Academy hero CTAs are **See What We Teach** and **Talk to an Advisor**.

Still open from the original LMS plan:

- Dark mode toggle (`next-themes` is installed; `ThemeProvider` is not wired yet)
- Dedicated SEO articles such as pricing in Nigeria, a beginner checklist, and Jos coaching
- A pricing-guide lead magnet with name + WhatsApp capture
- A Calendly strategy-call link for high-ticket consultations
- A dedicated 1200×630 Open Graph image

## Deploy on Vercel

Deploy the app to the existing Vercel project. In **Settings → Domains**, add each hostname below to Production. At the DNS provider for `diamonddreamsgroup.com`, add the CNAME records Vercel displays for the subdomains. Add a TXT record if Vercel requests ownership verification. Once Vercel reports **Valid Configuration**, open each URL over HTTPS to verify that it serves the right section. See [Vercel's domain setup guide](https://vercel.com/docs/domains/working-with-domains/add-a-domain).

| Public URL | Section | App route |
| --- | --- | --- |
| https://diamonddreamsgroup.com | Group home | `/` |
| https://bridal.diamonddreamsgroup.com | Bridal dresses and accessories | `/bridal` |
| https://girl.diamonddreamsgroup.com | Diamond Girl collection | `/girl` |
| https://decor.diamonddreamsgroup.com | Décor items | `/decor` |
| https://decoration.diamonddreamsgroup.com | Decoration consultations | `/decor/book?service=decoration` |
| https://events.diamonddreamsgroup.com | Event planning appointments | `/decor/book?service=event` |
| https://garden.diamonddreamsgroup.com | Diamond Garden visits | `/decor/book?service=garden` |
| https://tebi.diamonddreamsgroup.com | Diamond Dreams Academy | `/academy` |
| https://leap.diamonddreamsgroup.com | LEAP Foundation | `/foundation/leap` |

The app rewrites each pillar hostname's root to the matching route, so the subdomain stays in the address bar. All appointments are available at `https://diamonddreamsgroup.com/appointments`. The Mall slide opens the collections at `https://diamonddreamsgroup.com/#shop`. The cart is shared across the group domain and its subdomains. Sign-in sessions are scoped to the current hostname.

Recommended production services: Vercel for the app, Neon or Supabase for Postgres, Bunny.net for lesson video, Paystack for payments. Run `pnpm build` locally before deploying, then check the academy lesson flow on a real phone and under Chrome DevTools slow 3G throttling.
