# Samyra

Modest womenswear storefront with a Neon + Drizzle catalogue, a persistent
cart, bank-transfer checkout with receipt upload, order tracking, and an admin
panel for products, orders, and browser notifications.

## Stack

- Next.js 16 (App Router, Cache Components)
- Tailwind CSS 4
- Neon Postgres + Drizzle ORM
- Better Auth (email/password, `admin` role)
- Cloudinary unsigned uploads
- Web Push for admin order alerts

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in the values.

   Required:
   - `DATABASE_URL`
   - `BETTER_AUTH_SECRET` (`openssl rand -base64 32`)
   - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
   - `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` (unsigned preset)

   Optional:
   - Bank transfer details (`NEXT_PUBLIC_BANK_*`)
   - VAPID keys for admin push notifications

3. Create the database tables and seed the starter catalogue:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

5. Create the first admin account at
   [http://localhost:3000/admin/setup](http://localhost:3000/admin/setup).
   The setup page disappears once an admin exists. After that, sign in at
   `/admin/login`.

## Admin panel

- `/admin` — live product count, orders, receipts to verify, verified revenue
- `/admin/products` — create, edit, hide, or delete pieces
- `/admin/products/new` — image gallery, colours with swatches and images,
  size chart, and a size × colour stock/price matrix
- `/admin/orders` — order list with fulfilment and payment status
- `/admin/orders/[id]` — customer details, items, receipt preview, status update
- `/admin/promo-codes` — create, edit, pause, or delete discount codes (percentage
  or fixed amount, with optional minimum order, usage limit, and expiry)
- `/admin/settings` — default delivery fee, international delivery fee, optional
  Pakistan free-delivery threshold, and per-city delivery rates

Enable browser notifications from the dashboard to receive a push alert for
every new order. Push requires HTTPS in production (localhost works in most
browsers).

## Checkout flow

Customers pick a size/colour, add to bag, open the cart, and check out. Payment
is by bank transfer:

1. The checkout page shows the bank details and exact total.
2. The customer copies the IBAN, transfers the amount, and uploads a screenshot.
3. The order is saved with status `pending` and payment `pending_verification`.
4. The admin verifies the receipt in `/admin/orders/[id]` and marks it paid.

Delivery is configured in `/admin/settings`: set per-city rates for Pakistan, a
default fee for other Pakistani cities, and a separate international fee for
orders outside Pakistan. You can optionally make Pakistan orders free above a
threshold (international orders always use the international fee). Manage promo
codes in `/admin/promo-codes`. `WELCOME10` is seeded as a 10% discount code.

## Scripts

```bash
npm run dev         # development server
npm run build       # production build
npm run start       # production server
npm run lint        # ESLint
npm run db:generate # generate a new Drizzle migration
npm run db:migrate  # apply migrations
npm run db:seed     # seed 8 starter products + default settings, city rates, and discount data
```

To reset the seed catalogue, run `node scripts/seed.mjs --force`. This deletes
products and order items, so do not run it against live data.
