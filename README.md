# CuratedByPoosha — Luxury Multi-Category E-Commerce Platform

CuratedByPoosha is a production-ready, full-stack Indian lifestyle & handmade boutique e-commerce platform built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Prisma**, and **Razorpay**.

---

## Key Capabilities

- **Luxury Editorial Storefront**: Warm ivory, soft beige, champagne, muted rose, and deep espresso aesthetic with `Cormorant Garamond` serif headings and `Plus Jakarta Sans` body typography.
- **4 Strictly Separated Curated Collections**:
  - **Crochet Jewelry** (Crochet Earrings, Necklaces, Pendant Sets, Jewelry Sets, Handmade Accessories)
  - **Artificial Jewelry** (Earrings, Necklaces, Pendant Sets, Jewelry Sets, Fashion Accessories)
  - **Home Decor** (Decorative Accessories, Handmade Decor, Table Decor, Wall Decor, Aesthetic Home Accessories)
  - **Candles** (Decorative, Handmade, Scented, Gift, Special Occasion Candles)
- **Full Shopping Experience**: Mega-menu navigation, live search suggestions, category & attribute filtering, sorting, image gallery with lightbox zoom, variant selection, Indian 6-digit PIN code delivery checker, persistent database cart, coupon codes (`WELCOME10`, `FESTIVE200`), wishlist, customer dashboard, and live order tracking.
- **Checkout & Razorpay Integration**: Guest and registered checkout, Indian states & PIN validation, UPI/Card/Net Banking via Razorpay (with server-side HMAC-SHA256 signature verification and `/api/payments/webhook` verification), plus Cash on Delivery (COD). When Razorpay API keys are unconfigured, checkout cleanly enters **Sandbox Simulation Mode** without pretending transactions are live.
- **Role-Protected Admin Studio (`/admin`)**: KPIs & low-stock alerts, analytics, product & multi-image upload manager (Cloudinary or local `/public/uploads`), category/subcategory/banner manager, order & tracking management, customer directory & inquiries, coupons, homepage sections & announcement bar editor, review moderation, and legal/shipping settings.
- **SEO & Accessibility**: Dynamic `sitemap.xml`, `robots.txt`, Open Graph metadata, Organization & Product Schema.org JSON-LD structured data, and responsive mobile-first layouts.

---

## Local Development Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Initialize database and seed demo content**:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

### Seeded Preview Credentials
- **Admin Studio (`/admin`)**: `admin@curatedbypoosha.in` / `Admin@Poosha2026`
- **Demo Customer (`/account`)**: `ananya@example.in` / `Poosha@2026`

> Note: Seeded products are marked `isDemo: true` ("Sample") and can be edited or removed anytime from `/admin`.

---

## Environment Variables (`.env`)

Copy `.env.example` to `.env` and configure:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | SQLite (`file:./dev.db`) for local dev, or PostgreSQL connection string for production |
| `AUTH_SECRET` | Strong random secret used to sign JWT session cookies |
| `NEXT_PUBLIC_SITE_URL` | Canonical public URL (e.g. `https://curatedbypoosha.in`) |
| `RAZORPAY_KEY_ID` | Razorpay Key ID (`rzp_test_...` or `rzp_live_...`) |
| `RAZORPAY_KEY_SECRET` | Razorpay Key Secret (never exposed to browser) |
| `RAZORPAY_WEBHOOK_SECRET` | Secret configured in Razorpay Dashboard for `/api/payments/webhook` |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Public Razorpay Key ID for Checkout widget |
| `CLOUDINARY_CLOUD_NAME` | Optional Cloudinary cloud name (falls back to `/public/uploads` if omitted) |
| `CLOUDINARY_API_KEY` | Optional Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Optional Cloudinary API secret |

---

## Production Deployment (Vercel + PostgreSQL)

1. **Switch Prisma provider to PostgreSQL**:
   ```bash
   npm run db:use-postgres
   npx prisma generate
   ```
2. **Set `DATABASE_URL`** to your managed PostgreSQL instance (Neon, Supabase, RDS, etc.) and push the schema:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
3. **Configure Razorpay Webhooks**:
   - In Razorpay Dashboard -> Webhooks, point your webhook URL to:
     `https://<your-domain>/api/payments/webhook`
   - Subscribe to `payment.captured` and `payment.failed` events and save `RAZORPAY_WEBHOOK_SECRET`.
4. **Configure Image Storage**:
   - Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` so admin uploads persist on Cloudinary (recommended for serverless hosts like Vercel where local disk is ephemeral).
5. **Deploy to Vercel**:
   - Import the repository, add all environment variables above, and deploy. Build command: `npx prisma generate && npm run build`.
