# Founderloot

Monorepo for the Founderloot consumer app and the founder admin dashboard. Both apps share one Supabase project.

## Layout

- `apps/mobile` — Expo / React Native app for iOS, Android, and web
- `apps/admin` — Next.js admin console, allowlisted to `admin@audentix.com`
- `supabase` — shared migrations, seed data, and Edge Functions

## Local setup

Admin dashboard:

```bash
npm --prefix apps/admin install
npm run dev:admin
```

If `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are unset, the admin login screen offers Demo Mode.

Mobile app:

```bash
npm --prefix apps/mobile install
npm run start:mobile
```

## Vercel

Create two Vercel projects from this repository.

Admin:

- Root Directory: `apps/admin`
- Framework: Next.js
- Environment: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and optionally `SCRAPE_CRON_SECRET` and `SUPABASE_SERVICE_ROLE_KEY`

Mobile web:

- Root Directory: `apps/mobile`
- Build Command: `npx expo export --platform web`
- Output Directory: `dist`
- Environment: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`

Native iOS and Android builds still go through EAS, not Vercel.

## Backend

Apply the SQL in `supabase/migrations`, then `supabase/admin_rls_migration.sql` and `supabase/admin_settings_migration.sql`. Deploy `ai-concierge` and `daily-perks-scraper` from `supabase/functions`.
