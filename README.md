# GOOD CHOICE CARS

Premium pre-owned car showroom website, inventory platform and admin dashboard for Good Choice Cars, Belagavi, Karnataka.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Motion · Prisma 7 + PostgreSQL · Auth.js · Zod · Cloudinary · Resend/SMTP · WhatsApp Cloud API (optional)

## Quick start

```bash
cp .env.example .env        # fill DATABASE_URL and AUTH_SECRET at minimum
npm install
npm run db:deploy           # apply migrations
npm run db:seed             # roles, owner account, sample inventory, FAQs, settings
npm run dev                 # http://localhost:3000  ·  admin at /admin
```

Production: `npm run build && npm start`.

## Main areas

- **Public site:** `/`, `/cars` (URL-driven filters + sorting), `/cars/[slug]` (+ `/brochure`), `/luxury`, `/featured`, `/recently-added`, `/sold`, `/compare`, `/favourites`, `/sell`, `/exchange`, `/finance` (EMI calculator), `/insurance`, `/why-us`, `/about`, `/testimonials`, `/faq`, `/contact`, `/blog`, legal pages.
- **APIs:** `/api/enquiries`, `/api/sell`, `/api/exchange`, `/api/vehicles` — Zod validation, honeypot, rate limiting, enquiry IDs like `GCC-SELL-2026-000001`.
- **Admin (`/admin`):** dashboard, vehicles, leads pipeline, testimonials, FAQs, blog, settings, users & roles, audit log. Roles: Super Admin, Manager, Sales Executive, Inventory Manager, Marketing Manager (enforced server-side).
- **SEO/PWA:** metadata, canonical, `sitemap.xml`, `robots.txt`, JSON-LD (AutoDealer, Car, BreadcrumbList, FAQPage, Article), manifest, offline page.

## Deployment

Recommended: **Vercel** (or a managed VPS) + managed Postgres (Neon / Supabase / RDS) + Cloudinary.
1. Create the Postgres database and set all env vars from `.env.example`.
2. Build command `npm run build`; run `npm run db:deploy` on release, `npm run db:seed` once.
3. Point the domain, enable SSL/CDN, set `NEXT_PUBLIC_ALLOW_INDEXING=true` on production only.
4. Turn on daily database backups and keep a separate staging environment.

> GitHub Pages cannot host this app: it needs a Node server and a database.

## Before launch — owner to confirm

- Primary phone/WhatsApp (seeded as +91 87488 85246; other numbers seen online: 80502 09048, 70222 30007, 87679 49958, 98806 35910).
- Real inventory, prices and vehicle photos (seeded cars are marked as samples).
- Replace the four mood images in `public/images/` with real showroom photography.
- Exact wording of the Raichur customer review (currently a summary) and the Google rating/count.
- Kannada and Hindi strings (native review) and legal pages (legal review).
- WhatsApp Business API, email provider, Cloudinary, GA4, Search Console accounts owned by the business.

## Known limitations

- Rate limiter is in-memory; use Redis for multi-server deployments.
- Uploaded documents are public-by-unguessable-URL; move to private storage if needed.
- i18n currently covers navigation and buttons only.
