# Architecture

Good Choice Cars is a single Next.js application: the public showroom, the lead APIs and the admin console are served from one deployment backed by one PostgreSQL database.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, React 19, Server Components, Server Actions) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 4, brand tokens in `src/app/globals.css` |
| Database | PostgreSQL via Prisma 7 (`@prisma/adapter-pg`) |
| Auth | Auth.js (next-auth 5) credentials provider, bcrypt hashes, JWT sessions |
| Validation | Zod on every API route and server action |
| Hosting | Vercel (Hobby) + Neon Postgres (Singapore) |
| Media | `/public/images` for site imagery; vehicle uploads go to Cloudinary when configured, otherwise `/public/uploads` |

## Folder map

```
prisma/
  schema.prisma        data model (vehicles, leads, content, users, audit)
  migrations/          SQL migrations, applied with `prisma migrate deploy`
  seed.ts              roles, owner account, sample stock, FAQs, posts, settings (idempotent)
src/
  app/(site)/          public pages: home, /cars, /cars/[slug], compare, favourites,
                       sell, exchange, finance, insurance, blog, legal pages, /sold
  app/(print)/         printable brochure per car
  app/admin/           login + role-gated console (vehicles, leads, content, users, settings, audit)
  app/api/             enquiries, sell, exchange, vehicle search, view counter, auth
  components/          UI, vehicle cards/gallery, forms, layout
  config/site.ts       business defaults (address, phone, hours) – overridden by DB settings
  data/                sample vehicles, seed content
  lib/                 db client, rbac, validation, lead guard, rate limit, notifications,
                       WhatsApp links, SEO helpers, data access
```

## Data model (summary)

- **Vehicle** with images, videos, features, inspection, documents and status history. Soft delete via `deletedAt`. `isSample` marks unverified seed listings; the UI labels them.
- **Leads**: `Enquiry` (+ follow-ups), `TestDriveBooking`, `SellCarLead`, `ExchangeLead`, `FinanceEnquiry`. Each gets a readable ID such as `GCC-SELL-2026-000001` from the `Counter` table.
- **Content**: `Testimonial` (consent flag), `Faq`, `BlogPost`, `WebsiteSetting` (JSON per key).
- **People and security**: `User`, `Role`, `Permission`, `AuditLog`, `Notification`.

## Request flow

1. Public pages are Server Components that read from Postgres through `src/lib/data/*`, cached with `revalidate` (car pages: 120 s). Without a database the site falls back to the sample inventory so builds never break.
2. Forms post to `/api/*`. Each route: Zod validation → honeypot check → rate limit → write lead → enqueue notification (email / WhatsApp if configured) → return the enquiry ID.
3. Admin pages check the session and `can(role, permission)` on the server for every page and action; buttons hidden in the UI are never the only guard. Sensitive actions write to `AuditLog`.

## Roles

| Role | Can do |
|---|---|
| Super Admin | Everything, including team members and business contact details |
| Manager | Everything except team management and business details |
| Sales Executive | Dashboard, view stock, work assigned and unassigned leads |
| Inventory Manager | Add, edit, publish and feature cars |
| Marketing Manager | Feature cars, testimonials, FAQs, blog, SEO and banners |

Source of truth: `src/lib/rbac.ts`.

## SEO and PWA

Per-page metadata, canonical URLs, Open Graph, JSON-LD (AutoDealer, Car, Breadcrumb), `sitemap.xml`, `robots.txt` (blocks indexing until `NEXT_PUBLIC_ALLOW_INDEXING=true`), web manifest and offline page.

## Known limits

- Rate limiter is in-memory per server instance. Add Upstash Redis before heavy traffic.
- Uploaded vehicle documents are public by unguessable URL. Use Cloudinary private delivery or signed URLs before storing RC/insurance scans.
- Kannada and Hindi cover navigation and buttons only.
- Sample listings use generated representative images (`public/images/cars/`); replace with real photographs.
