# Founderloot

A private founders’ club for startup credits, free AI tiers, promo-free invite programs, and daily radar. Built with Expo, Expo Router, TypeScript, and an optional Supabase + Groq backend.

The app runs immediately in demo mode: the catalog, vault, and AI concierge all work offline with no keys.

## What you get

- **Discover** — optional 4-tap Match My Perks profile, then ranks programs you can claim today with Eligible Now / Needs Company Email / Needs VC Partner badges and realistic stage values. The header Concierge button opens AI Concierge.
- **Feed** — community posts with invite codes, referral links, visual provider tiles, Good / Bad voting, report, block, and shareable deep links.
- **AI Concierge** — describe the product, or open Ask AI from a perk or the Discover header button. Demo mode uses the on-device matcher; Groq is the default Edge Function provider.
- **My Vault** — Saved → Applied → Claimed, notes, and reminders. Local first, Supabase sync when signed in.
- **Invite** — founder invite ladder, milestones, and a shareable Black Card.
- **Radar** — scrape telemetry and perk CRUD live in the standalone Admin Dashboard, not in the member tab bar.
- **Settings** — Privacy Policy, Terms of Service, and in-app Delete Account.
- **Perk detail** — eligibility breakdown against your profile, numbered claim checklist, official URL, vault save, and “Stuck or Don’t Qualify? Ask AI”.

Founderloot never invents promo codes. Invite-only programs tell you to request a referral from the official partner.

## Run locally

```bash
npm install
npx expo start
```

- Press `w` for Expo Web
- Scan the QR code with Expo Go for iOS or Android

Typecheck and web export:

```bash
npx tsc --noEmit
npx expo export --platform web
```

## Environment

Copy `.env.example` to `.env` when you are ready to leave demo mode.

| Variable | Where it lives | Purpose |
| --- | --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | Expo client | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Expo client | Public anon key |
| `EXPO_PUBLIC_WEB_ORIGIN` | Expo client | Public web origin for invite and native Feed share links |
| `GROQ_API_KEY` | Supabase Edge Function secret | Server-side Groq calls |
| `GROQ_MODEL` | Edge Function secret | Defaults to `llama-3.3-70b-versatile`, then `openai/gpt-oss-120b` |
| `AI_PROVIDER` | Edge Function secret | `groq` default. Also `openai`, `anthropic`, or `openrouter` |
| `AI_MODEL` | Edge Function secret | Optional model override for the selected provider |
| `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` / `OPENROUTER_API_KEY` | Edge Function secret | Used when `AI_PROVIDER` is switched for Pro |
| `SCRAPE_CRON_SECRET` | Edge Function secret | Required bearer secret for the daily scraper |

Keep `GROQ_API_KEY` in Edge Function secrets only. The concierge falls back to an on-device matcher when Supabase is unset or the founder is signed out. Groq answers require a signed-in Supabase user.

As of August 2026, `llama-3.3-70b-versatile` is no longer on Groq’s free plan. The functions try that model first, then fall back to `openai/gpt-oss-120b`.

## Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Run `../../supabase/migrations/001_initial_schema.sql` in the SQL editor.
3. Run `../../supabase/migrations/002_community_referrals.sql`, then `../../supabase/migrations/003_tighten_rls.sql`, then `../../supabase/migrations/003_referrals_auth_push.sql`, then `../../supabase/migrations/004_account_and_moderation.sql`, then `../../supabase/migrations/005_eligibility_profile.sql`, then `../../supabase/migrations/006_security_and_rls_hygiene.sql`, then `../../supabase/migrations/007_founderloot_brand_copy.sql`.
4. Run `../../supabase/seed.sql`.
5. Deploy the Edge Functions:

```bash
npx supabase functions deploy ai-concierge
npx supabase functions deploy daily-perks-scraper
npx supabase secrets set GROQ_API_KEY=your-groq-key
npx supabase secrets set GROQ_MODEL=llama-3.3-70b-versatile
npx supabase secrets set AI_PROVIDER=groq
npx supabase secrets set SCRAPE_CRON_SECRET=choose-a-long-random-secret
```

6. Put the project URL and anon key in `.env`, then restart Expo.
7. Sign in from My Vault with Apple, Google, or an email link before expecting Groq concierge answers, cloud sync, or posting community referrals to Supabase.

## Google and Apple sign-in

Founderloot stays guest-first. Discover, Concierge, Radar, and Invites browsing work without an account. The luxury sign-in sheet appears only for reminders, push alerts, vault sync, community posts/votes, and referral milestones.

1. In Supabase Auth, enable Google and Apple.
2. Google: create a Web OAuth client, add the Supabase callback `https://YOUR_PROJECT.supabase.co/auth/v1/callback`, and paste the client ID and secret into Supabase.
3. Apple: create a Services ID and Sign in with Apple key, add the same Supabase callback, and paste the Services ID, Team ID, Key ID, and `.p8` secret into Supabase.
4. Add redirect URLs in Supabase Auth:
   - `apexvault://auth/callback`
   - `http://localhost:8081/auth/callback`
   - your production web origin `/auth/callback`
5. iOS native Apple uses `expo-apple-authentication` and `supabase.auth.signInWithIdToken` with a hashed nonce from `expo-crypto`. Add the iOS bundle ID `com.apexvault.app` to the Apple provider Client IDs. Web and Android use OAuth.
6. Google on native uses Supabase OAuth with `expo-web-browser` and the deep link `apexvault://auth/callback`. Web uses the same provider with a `/auth/callback` redirect.
7. If Supabase is unset, Continue with Apple / Google creates a local demo founder session so the sheet can be tested on web.

Invite links use `EXPO_PUBLIC_WEB_ORIGIN/i/<code>` when that origin is set, otherwise the app shares the invite code only. The in-app route remains `/i/<code>`. An invite qualifies after the invited founder signs in and saves at least one perk. Good / Bad votes update contributor Vault Karma; 5 karma unlocks the Trusted Contributor badge.

`SCRAPE_CRON_SECRET` must be set before `daily-perks-scraper` will run. The function rejects every request when that secret is missing.

### Daily cron

Enable `pg_cron` and `pg_net` in the Supabase dashboard, then uncomment the schedule at the bottom of `001_initial_schema.sql`. Point it at:

`https://YOUR_PROJECT.supabase.co/functions/v1/daily-perks-scraper`

Send `Authorization: Bearer YOUR_SCRAPE_CRON_SECRET`.

The scraper only fetches URLs stored in `scrape_sources`. It asks Groq to normalize page text into perk rows, upserts verified programs, and writes telemetry to `scrape_runs`.

## Catalog notes

Program amounts change. The bundled catalog uses public pages checked in November and December 2026, including:

- Groq free plan, OpenRouter free models, Together AI Accelerator, ElevenLabs grants
- Google for Startups Cloud, AWS Activate, Microsoft for Startups, Cloudflare for Startups
- Supabase, Vercel, MongoDB, PostHog, Sentry, Retool, Mixpanel, Resend, Algolia, Auth0
- Notion, Figma Starter, Linear, GitHub, Datadog, Stripe Atlas

Hugging Face Hub remains free to browse; monthly free inference credits ended in October 2026. Figma’s dedicated startup page is no longer published, so the catalog lists the Starter plan.

Always confirm eligibility on the official URL before you apply.

## Interface

The interface was redesigned with the Unslop method by Damir Sokolovsky ([heydamir/unslop](https://github.com/heydamir/unslop)), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Store builds

See `STORE_SUBMISSION.md` for listing copy, privacy answers, and EAS commands.

```bash
npx eas-cli build --platform all --profile production
npx eas-cli submit --platform all --profile production
```

## Stack

- Expo SDK 58, Expo Router, React Native, TypeScript
- AsyncStorage for the offline vault
- Supabase Postgres, RLS, and Edge Functions
- Groq for concierge matching and daily scrape parsing
