# Deployment

## Current production

| Item | Value |
|---|---|
| URL | https://goodchoice-cars19.vercel.app |
| Host | Vercel, Hobby plan, team TradingWave, project `goodchoice-cars` |
| Database | Neon Postgres (free), store `goodchoice-cars-db`, region Singapore (sin1) |
| Source repos | `Dev25777/goodchoice-cars19` (main working repo), `traderdev777/goodchoice-cars19` (copy linked to Vercel) |
| Build command | `npm run vercel-build` → `prisma generate && prisma migrate deploy && prisma db seed && next build` |

Every production build applies pending migrations and re-runs the seed. The seed only inserts what is missing, so it never overwrites edits made in the admin.

## Environment variables

Set in Vercel → Project → Settings → Environment Variables.

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | Yes | Added by the Neon integration |
| `DATABASE_POOL_SIZE` | Yes | `5` on serverless |
| `AUTH_SECRET` | Yes | 32+ random bytes. Rotating it signs everyone out |
| `NEXT_PUBLIC_SITE_URL` | Yes | Final domain, e.g. `https://www.goodchoicecars.com` |
| `NEXT_PUBLIC_ALLOW_INDEXING` | Yes | `false` until launch, then `true` |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | First deploy | Creates the owner account once |
| `RESEND_API_KEY` or `SMTP_*`, `EMAIL_FROM`, `ADMIN_NOTIFY_EMAIL` | Recommended | Lead alert emails |
| `WHATSAPP_*` | Optional | WhatsApp Business Cloud API alerts and auto-acknowledgement |
| `CLOUDINARY_*` | Recommended | Photo uploads from the admin. Without it, uploads go to the build's local disk and are lost on redeploy |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Optional | Cloudflare Turnstile on forms |
| `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_GSC_VERIFICATION`, `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` | Optional | Analytics, Search Console, map |

## Deploying an update

Option A – Git: push to `traderdev777/goodchoice-cars19` `main`; Vercel builds automatically.

Option B – CLI (used by Hark): from a copy of the repo **without** the `.git` folder (git metadata from a non-member author is blocked by Vercel with `TEAM_ACCESS_REQUIRED`):

```bash
vercel deploy --prod --yes --scope trading-wave1
```

`.vercel/project.json` links the folder to project `prj_4pvVARD6seWtS6rw6RnJKgSU612F`.

## Custom domain

1. Vercel → Project → Settings → Domains → add `goodchoicecars.com` and `www.goodchoicecars.com`.
2. At the registrar, add the A / CNAME records Vercel shows.
3. Update `NEXT_PUBLIC_SITE_URL`, set `NEXT_PUBLIC_ALLOW_INDEXING=true`, redeploy.
4. Submit `https://www.goodchoicecars.com/sitemap.xml` in Google Search Console.

## Database operations

```bash
npx prisma migrate dev --name <change>   # local: create a migration
npx prisma migrate deploy                # production: applied automatically on build
npx prisma studio                        # browse data locally
```

Backups: Neon free tier keeps point-in-time history for a limited window. Before launch, schedule a nightly `pg_dump` or upgrade the Neon plan for longer retention.

## Rollback

Vercel → Deployments → pick the last good deployment → Promote to Production. Database migrations are not rolled back automatically; write a new forward migration instead.

## Local development

```bash
cp .env.example .env      # fill DATABASE_URL and AUTH_SECRET
npm install
npx prisma migrate dev
npm run db:seed
npm run dev               # http://localhost:3000, admin at /admin/login
```
