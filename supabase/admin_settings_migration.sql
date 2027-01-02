-- Founderloot admin settings
-- Project: wcajtlhtwjwrdfgkvabv
-- Admin-only key/value store for AI providers, backend secrets, and mobile/OAuth config.
-- Requires public.is_apex_admin() from supabase/admin_rls_migration.sql.

create table if not exists public.admin_app_settings (
  key text primary key,
  value text,
  is_secret boolean not null default true,
  category text,
  label text,
  description text,
  updated_at timestamptz not null default now(),
  updated_by text
);

alter table public.admin_app_settings enable row level security;
alter table public.admin_app_settings force row level security;

revoke all on table public.admin_app_settings from public, anon, authenticated;
grant select, insert, update, delete on table public.admin_app_settings to authenticated;
grant select, insert, update, delete on table public.admin_app_settings to service_role;

drop policy if exists "Apex admin settings only" on public.admin_app_settings;
create policy "Apex admin settings only"
  on public.admin_app_settings
  for all
  to authenticated
  using ((select public.is_apex_admin()))
  with check ((select public.is_apex_admin()));

insert into public.admin_app_settings (key, value, is_secret, category, label, description)
values
  ('AI_PROVIDER', 'groq', false, 'ai', 'AI provider', 'Primary OpenAI-compatible provider preset.'),
  ('AI_API_KEY', null, true, 'ai', 'AI API key', 'Secret key for the primary AI provider.'),
  ('AI_BASE_URL', 'https://api.groq.com/openai/v1', false, 'ai', 'AI base URL', 'OpenAI-compatible base URL for the primary provider.'),
  ('AI_MODEL', 'llama-3.3-70b-versatile', false, 'ai', 'AI model', 'Model ID used by concierge and scraper parsing.'),
  ('AI_FALLBACK_BASE_URL', null, false, 'ai', 'Fallback base URL', 'Optional fallback OpenAI-compatible base URL.'),
  ('AI_FALLBACK_MODEL', null, false, 'ai', 'Fallback model', 'Optional fallback model ID.'),
  ('AI_FALLBACK_API_KEY', null, true, 'ai', 'Fallback API key', 'Optional fallback provider API key.'),
  ('NEXT_PUBLIC_SUPABASE_URL', 'https://wcajtlhtwjwrdfgkvabv.supabase.co', false, 'supabase', 'Supabase URL', 'Public Supabase project URL for the admin dashboard.'),
  ('NEXT_PUBLIC_SUPABASE_ANON_KEY', null, false, 'supabase', 'Supabase anon key', 'Public anon or publishable key for browser clients.'),
  ('SUPABASE_SERVICE_ROLE_KEY', null, true, 'supabase', 'Service role key', 'Optional server-only key used to look up founder emails.'),
  ('SCRAPE_CRON_SECRET', null, true, 'supabase', 'Scrape cron secret', 'Bearer secret required by the daily-perks-scraper Edge Function.'),
  ('EXPO_PUBLIC_SUPABASE_URL', 'https://wcajtlhtwjwrdfgkvabv.supabase.co', false, 'supabase', 'Expo Supabase URL', 'Public Supabase URL copied into the Expo/EAS env.'),
  ('EXPO_PUBLIC_SUPABASE_ANON_KEY', null, false, 'supabase', 'Expo anon key', 'Public anon key copied into the Expo/EAS env.'),
  ('GOOGLE_OAUTH_CLIENT_ID', null, false, 'oauth', 'Google OAuth client ID', 'Google OAuth client ID used by the consumer app.'),
  ('APPLE_BUNDLE_ID', 'com.apexvault.app', false, 'oauth', 'Apple bundle ID', 'iOS bundle identifier for Sign in with Apple.'),
  ('OAUTH_REDIRECT_URLS', null, false, 'oauth', 'OAuth redirect URLs', 'Comma-separated or newline-separated redirect URLs.')
on conflict (key) do nothing;
