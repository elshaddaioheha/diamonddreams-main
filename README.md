This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Storefront catalog

The Bridal, Diamond Girl and Decor storefronts live at `/bridal`, `/girl` and `/decor` and use the same `Product` table. Signed-in users with the `ADMIN` role can add, edit, and publish products at `/admin/catalog`. Prices in that form are entered in naira and stored in kobo. Blank stock means unlimited or made to order; zero means out of stock. Product images accept a local `/` path or an HTTP(S) URL.

The existing `category` field identifies both the storefront and its optional collection: `bridal`, `bridal:dresses`, `girl:accessories` or `decor:decorations`, for example. Existing products tagged `bridal` remain visible. Unpublished products are never shown publicly. Add real product data through the catalog manager; the storefronts show a coming-soon message until products are published.

The storefronts share a cart and guest checkout. Delivery costs ₦2,000 and mall pickup is free. Shoppers can select card or bank transfer through hosted Paystack checkout, or reserve pickup items for five days and pay at the mall. Online orders hold stock for 45 minutes. Signed-in shoppers can use `/wishlist` and `/orders`. Guests can save the private order link shown after checkout. Staff review orders, record mall payments, cancel unpaid reservations, and mark paid orders fulfilled at `/admin/orders`.

Visitors can request a bridal fitting, decoration consultation, event-planning appointment, or Diamond Garden visit at `/appointments`. Staff review the preferred date and follow up at `/admin/bookings`. A request stays pending until staff confirm it.

For an existing database, apply `prisma/commerce-checkout.sql`, `prisma/decor-booking.sql`, and `prisma/storefront-flows.sql` in that order before deploying. Configure a public HTTPS `NEXTAUTH_URL` and the Paystack webhook at `/api/payments/webhook`. The shop releases expired stock holds when it checks availability. A payment received after expiry goes to manual review.

## Getting Started

### Local development database (Windows)

This project can run an isolated PostgreSQL instance without a system-wide installation. After installing dependencies, start it from the project root:

```bash
pnpm db:dev
```

Keep that terminal open while the site is running. On first start, the script creates `.local-postgres/`, saves a copy of the original `.env` as `.local-postgres/original.env`, and points both `DATABASE_URL` and `DIRECT_URL` at the local database on `127.0.0.1:55432`. These files contain credentials and are ignored by Git. Restart the same command after a reboot; the data persists between runs.

For a newly created local database, initialize its tables and optionally add clearly labeled demo products and a local-only admin account:

```bash
pnpm exec prisma db push
pnpm db:seed-dev
```

The seed refuses to run unless `DATABASE_URL` points at this local database. The generated admin login is stored in `.local-postgres/dev-admin.txt`. Use it only for local development. To return to the previous database settings, stop the local site and database and restore the backed-up `.env` yourself.

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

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
