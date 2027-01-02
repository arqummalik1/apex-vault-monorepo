# Founderloot Admin

Standalone admin console for the Founderloot startup perks platform.

## What it controls

- Separate admin login allowlisted to `admin@audentix.com`
- Perks catalog CRUD
- Users, invites, and referrals
- Community feed moderation, submissions, and reports
- Scrape sources, run logs, and manual scraper trigger
- AI concierge logs, push tokens, health checks, and app flags
- Settings & API Keys for Groq and any OpenAI-compatible provider, backend secrets, and mobile OAuth config

## Local setup

From the repo root:

```bash
npm --prefix apps/admin install
npm run dev:admin
```

Or from this folder:

```bash
npm install
npm run dev
```

If `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are unset, the login screen offers **Admin Demo Mode** with sample data.

## Live backend

1. Apply `../../supabase/migrations`, then `../../supabase/admin_rls_migration.sql` and `../../supabase/admin_settings_migration.sql` on the Founderloot Supabase project, including `007_founderloot_brand_copy.sql`.
2. Create a confirmed Auth user for `admin@audentix.com`.
3. Set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SCRAPE_CRON_SECRET` (server only)
   - `SUPABASE_SERVICE_ROLE_KEY` (optional, server only, used to show founder emails)

The scraper trigger calls `/api/admin/trigger-scrape`, which verifies the admin session and then calls the `daily-perks-scraper` Edge Function with `SCRAPE_CRON_SECRET`. The secret never ships to the browser.

After login, open **Settings** to save Groq or another OpenAI-compatible provider, optional fallback credentials, scrape secret, and OAuth/mobile values in `public.admin_app_settings`. Secret values are masked in the dashboard. Edge Functions that use `SUPABASE_SERVICE_ROLE_KEY` can read the same table.
