# Founderloot store submission

Use this file for App Store Connect and Google Play Console listing copy, privacy answers, and EAS commands. Replace every `REPLACE_WITH_…` value and the support email before you submit.

## Identifiers

| Field | Value |
| --- | --- |
| App name | Founderloot |
| iOS bundle ID | `com.apexvault.app` |
| Android package | `com.apexvault.app` |
| Version | `1.0.0` |
| iOS build number | `1` (EAS production `autoIncrement`) |
| Android version code | `1` (EAS production `autoIncrement`) |
| Encryption | `ITSAppUsesNonExemptEncryption = false` |
| Category | Business / Productivity |
| Age rating | 12+ or Teen, because of user-generated invite posts |

## Listing copy

### Title

Founderloot

### Subtitle (iOS, 30 characters max)

Startup credits, quietly kept

### Short description (Google Play, 80 characters max)

Find startup credits, save a vault, and share community invite links.

### Full description

Founderloot is a private founders’ club for startup credits, free AI tiers, and invite-only programs.

Browse Discover, Concierge, Daily Radar, and Community Referrals as a guest. Optional Apple or Google sign-in unlocks reminders, vault sync, community posts and votes, push alerts, and referral milestones.

Discover a curated catalog of public programs from cloud, AI, and SaaS providers. Save perks to My Vault, track Saved → Applied → Claimed, and keep notes and reminders on device. Ask the concierge which programs fit your stack. Daily Radar shows catalog freshness.

Invites is the community board. Members can post a referral code or https link, then vote Good or Bad. Trust labels such as Works, Community Verified, Needs check, Flagged, and Trusted Contributor help the club see what still works. Report a post or block an author if something looks spammy, expired, or abusive. Share your personal invite code and Black Card to unlock the referral ladder.

Founderloot never invents official promo codes. Example community posts are labeled and point at official pages. Always confirm eligibility on the provider’s site.

Demo mode works offline. Optional Supabase sync and signed-in concierge answers are available when you connect a backend.

### Keywords (iOS, 100 characters max)

startup,credits,founders,SaaS,AI,cloud,perks,vault,invite,referral,concierge

### Promotional text (iOS, optional)

A quiet vault for startup credits, free AI tiers, and community invite links.

## Privacy Policy and Terms URLs

Host the in-app documents at public HTTPS URLs before submission, for example:

- Privacy Policy: `https://YOUR_DOMAIN/privacy`
- Terms of Service: `https://YOUR_DOMAIN/terms`
- Support: `support@apexvault.app` (replace with a monitored inbox)

The same copy ships in the app under Settings → Privacy Policy and Terms of Service.

## Apple Privacy Nutrition Label

Answer as follows for the current app:

| Data type | Collected | Linked to user | Used for tracking | Purpose |
| --- | --- | --- | --- | --- |
| Email address | Yes, only if the user signs in | Yes | No | App functionality |
| User content (vault notes, invite posts, votes, reports) | Yes | Yes, when signed in; otherwise on-device only | No | App functionality |
| Product interaction | No analytics SDK | — | No | — |
| Location, contacts, photos, camera, microphone, advertising ID | No | — | No | — |

- Tracking: No
- Third-party advertising: No
- Account creation: Optional Apple, Google, or email sign-in. Guest browsing does not require an account
- Account deletion: In-app, Settings → Delete Account

## Google Play Data safety

- Collects or shares user data: Yes, if the user signs in or posts to the community board
- Data collected:
  - Email address — account management, optional
  - Other user-generated content — vault notes, invite posts, votes, reports
- Data shared: No sale of data. Optional processors are Supabase (sync) and Groq (signed-in concierge)
- Encrypted in transit: Yes, HTTPS
- Users can request deletion: Yes, in-app Delete Account
- Independent security review: No
- Families / children: Not designed for children
- Ads: No

## User-generated content (Apple 1.2 / Play UGC)

- Good / Bad voting on every community post
- Report / Flag Post with a reason
- Block author
- Reported and blocked posts hide on device
- Support contact in Settings and the Privacy Policy

## Before you build

1. Create the iOS app in App Store Connect with bundle ID `com.apexvault.app`.
2. Create the Android app in Play Console with package `com.apexvault.app`.
3. Replace the submit stub values in `eas.json`.
4. Put the Play service-account JSON at `credentials/google-play-service-account.json` (gitignored).
5. Apply Supabase migrations `001`, `002`, `003_tighten_rls`, `003_referrals_auth_push`, and `004` if you are shipping cloud accounts.
6. Enable Google and Apple in Supabase Auth. Add redirect URLs `apexvault://auth/callback` and your web `/auth/callback`. For Apple, create a Services ID and Sign in with Apple key, and add bundle ID `com.apexvault.app` to Apple Client IDs for native iOS. For Google, create a Web OAuth client and paste the client ID and secret into Supabase. Native Google uses the `apexvault://auth/callback` deep link.
7. Replace `support@apexvault.app` in `src/data/legal.ts` with a monitored inbox.
8. Host Privacy Policy and Terms at public URLs.

## EAS commands

```bash
npm install
npx eas-cli login
npx eas-cli build --platform ios --profile development
npx eas-cli build --platform android --profile development

npx eas-cli build --platform android --profile preview
npx eas-cli build --platform ios --profile preview

npx eas-cli build --platform android --profile production
npx eas-cli build --platform ios --profile production

npx eas-cli submit --platform ios --profile production
npx eas-cli submit --platform android --profile production
```

Production Android builds an `.aab`. Production iOS builds an `.ipa`. Preview Android builds an `.apk`. Preview iOS builds a simulator/internal binary. Development builds use `expo-dev-client`.

## Review notes

- Demo mode needs no login. Reviewers can browse Discover, Concierge, Vault, Invites, Radar, Settings, Privacy, and Terms immediately. Sign-in is optional and appears only for reminders, sync, community posts/votes, push alerts, and referral milestones.
- If Supabase OAuth is unset, Continue with Apple / Google completes a local demo session.
- Delete Account is in Settings. In demo mode it clears local data. With a signed-in Supabase user it also calls `delete_own_account`.
- Community posts are optional. Example posts are labeled.
- The app uses only standard HTTPS. Export compliance: non-exempt encryption is false.
