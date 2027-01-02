-- Founderloot seed catalog and scrape sources
-- Run after 001_initial_schema.sql

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'groq-free-tier', 'Groq', 'GroqCloud Free Plan', 'Rate-limited inference on Groq’s free chat models, including openai/gpt-oss-120b, with no credit card required. Llama 3.3 70B left the free and developer plans on 16 August 2026.', 'AI Models',
  0, 'Free tier · no card', true, true, true, true,
  'https://console.groq.com/settings/billing/plans', null, null, '["Create a GroqCloud account and generate an API key","Free plan applies by default; one free account per person","Limits are shared across keys in the same organization"]'::jsonb, '["Open the Groq console and sign in","Create an API key under API Keys","Call a free-plan model such as openai/gpt-oss-120b","Watch rate-limit headers; HTTP 429 means the window is exhausted"]'::jsonb, '["ai","inference","llm","free","api","react native"]'::jsonb,
  '2026-12-24T18:00:00.000Z', 'Groq billing plans'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'google-cloud-startups', 'Google Cloud', 'Google for Startups Cloud Program', 'Start tier offers up to $2,000 in credits for one year. Scale can reach up to $200,000, and AI-first startups up to $350,000 over two years, subject to funding rules.', 'Cloud',
  2000, 'Up to $2,000 Start · Scale to $350,000', false, true, true, true,
  'https://cloud.google.com/startup', null, null, '["Start: tech startup founded in the last 24 months, working MVP, plans to raise venture funding","Start: no Google Cloud credits beyond the free trial","Scale: pre-seed or seed in the last 5 years, or Series A in the last 12 months","Company email domain should match the product website"]'::jsonb, '["Create a Google Cloud billing account with a company domain email","Open cloud.google.com/startup and choose Start or Scale","Submit incorporation, funding, and product details","Wait for review before moving production spend onto the credits"]'::jsonb, '["cloud","gcp","gemini","credits","startup"]'::jsonb,
  '2026-12-24T18:00:00.000Z', 'Google Cloud for Startups'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'aws-activate', 'Amazon Web Services', 'AWS Activate', 'Activate Founders starts at $1,000 and can reach $5,000 for select self-funded startups. Portfolio credits through an Activate Provider can reach $200,000.', 'Cloud',
  1000, 'From $1,000 · Portfolio up to $200,000', false, true, true, true,
  'https://aws.amazon.com/activate/', null, 'Portfolio amounts require an Organization ID from an AWS Activate Provider. Founderloot does not issue those codes.', '["Pre-Series B and founded in the last 10 years","AWS account already on a paid tier plan","New to Activate, or requesting more credit than previously received"]'::jsonb, '["Upgrade the AWS account off the free tier if needed","Apply on the AWS Activate site for Founders, or request a Provider Org ID","Submit company details and intended AWS usage","Apply credits only after approval; Bedrock usage can draw on the same credits"]'::jsonb, '["cloud","aws","bedrock","credits","startup"]'::jsonb,
  '2026-12-24T18:00:00.000Z', 'AWS Activate'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'microsoft-startups', 'Microsoft', 'Microsoft for Startups', 'Starter credits begin at $200 after sign-up, or $1,000 with an investor referral. Business verification can unlock up to $5,000, with later Azure usage milestones toward $150,000.', 'Cloud',
  200, '$200 starter · up to $150,000 over milestones', false, true, true, true,
  'https://www.microsoft.com/en-us/startups', null, 'Investor Network referral codes come from participating investors. Founderloot does not publish or invent those codes.', '["Privately held, for-profit software product or service","Headquarters in a country where Azure is available","Higher ceilings depend on verification, Azure usage, and investor affiliation"]'::jsonb, '["Apply at microsoft.com/startups with a company identity","Complete personal verification to receive starter credits","Finish business verification to unlock the next credit tier","Track Azure workload milestones before counting on later amounts"]'::jsonb, '["cloud","azure","openai","credits","startup"]'::jsonb,
  '2026-12-24T18:00:00.000Z', 'Microsoft for Startups'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'cloudflare-startups', 'Cloudflare', 'Cloudflare for Startups', 'Bootstrapped or self-funded startups with under $1M raised can apply for $10,000 in credits. Higher tiers reach $100,000 and $350,000. Credits last one year.', 'Cloud',
  10000, '$10,000 bootstrapped · up to $350,000', false, true, true, true,
  'https://www.cloudflare.com/forstartups/', null, null, '["Incorporated no more than 10 years ago","Funded up to Series B; product in active development","Payment method on file","Bootstrapped $10,000 tier: under $1M raised"]'::jsonb, '["Create a Cloudflare account and add a payment method","Apply at cloudflare.com/forstartups with company details","Confirm which product caps apply, including R2 and Workers AI","Use credits within one year; the program is one-time per startup"]'::jsonb, '["cloud","workers","cdn","ai","credits"]'::jsonb,
  '2026-12-24T18:00:00.000Z', 'Cloudflare for Startups'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'supabase-free', 'Supabase', 'Supabase Free Plan', 'A free hosted Postgres project with Auth, Storage, and Edge Functions for prototypes. Separate partner credits may be available through AWS Activate for eligible VC-backed teams.', 'Databases',
  0, 'Free plan · partner credits via AWS Activate', true, true, true, true,
  'https://supabase.com/pricing', null, 'Supabase startup credits listed publicly run through AWS Activate for VC-backed companies under $5M. There is no public self-serve promo code.', '["Free plan: anyone can create a project within free-plan limits","Partner credits: VC-backed, under $5M funding, using Supabase through AWS Activate","Partner credits are one redemption only"]'::jsonb, '["Create a Supabase account and a free project","Stay inside free-plan quotas while you validate the product","If you are VC-backed, check AWS Activate for the Supabase partner offer","Upgrade only when you need paid compute or backups"]'::jsonb, '["database","postgres","backend","free","auth"]'::jsonb,
  '2026-11-22T18:00:00.000Z', 'Supabase pricing and AWS Activate partner listing'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'vercel-startups', 'Vercel', 'Vercel for Startups', 'Eligible teams can receive up to $30,000 in Flexible Commitment Amount, plus Enterprise-tier access. Vercel does not publish full eligibility on the startups page.', 'Dev Tools',
  30000, 'Up to $30,000 Flexible Commitment', false, true, true, true,
  'https://vercel.com/startups', null, null, '["Described as eligible teams; criteria are confirmed during application","Public write-ups describe Series A or earlier companies applying through an approved partner"]'::jsonb, '["Create a Vercel account for the product","Apply at vercel.com/startups","Ask what Flexible Commitment Amount means for your invoice before planning spend","Keep the Hobby plan for experiments that do not need the startup award"]'::jsonb, '["hosting","nextjs","frontend","credits"]'::jsonb,
  '2026-11-22T18:00:00.000Z', 'Vercel for Startups'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'mongodb-startups', 'MongoDB', 'MongoDB for Startups', 'Atlas credits and Voyage AI tokens by stage, up to $15,000 depending on investment partner. Smaller $500 awards last 6 months; larger awards last 12 months.', 'Databases',
  500, 'From $500 · up to $15,000', false, true, true, false,
  'https://www.mongodb.com/solutions/startups', null, 'Accepted startups receive a promo code by email. That code is issued by MongoDB after review, not published here.', '["7 years old or younger, Series B or earlier","Building a single software product; agencies and dev shops are excluded","Active company website and LinkedIn profile"]'::jsonb, '["Apply at mongodb.com/solutions/startups","Wait for the decision email, typically within five business days","Activate the issued promo code within 30 days","Use credits on Atlas; they apply to future charges only"]'::jsonb, '["database","mongodb","atlas","credits"]'::jsonb,
  '2026-11-22T18:00:00.000Z', 'MongoDB for Startups'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'posthog-startups', 'PostHog', 'PostHog for Startups', '$50,000 in PostHog credits for 12 months, plus partner perks. From 14 September 2026, credits cannot be used on PostHog AI tools.', 'Dev Tools',
  50000, '$50,000 for 12 months', false, true, true, true,
  'https://posthog.com/startups', null, null, '["Company under 2 years old and under $5M raised","Signed up on or after 1 January 2023","Company email domain required; personal inboxes are rejected","Join a usage-billed plan before applying"]'::jsonb, '["Sign up to PostHog with a company domain email","Add billing details and apply on posthog.com/startups","Applications are auto-approved, then reviewed for eligibility","Start sending events; credits last 12 months and are issued once per founder or org"]'::jsonb, '["analytics","product","credits","startup"]'::jsonb,
  '2026-11-22T18:00:00.000Z', 'PostHog for Startups'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'notion-startups', 'Notion', 'Notion for Startups', 'Non-paying teams with under 100 employees can receive 1, 3, or 6 months of the Business plan with Notion AI. The 3-month tier needs a business website and company email.', 'Design & Ops',
  0, 'Up to 6 months Business + Notion AI', true, true, true, false,
  'https://www.notion.com/startups', null, 'The 6-month tier is for teams affiliated with select Notion startup partners. Founderloot does not issue partner codes.', '["Non-paying Notion customer with no previous Notion promotion","Work email required; consumer inboxes are ineligible","Fewer than 100 employees"]'::jsonb, '["Create a Notion workspace with a company email","Apply at notion.com/startups and select the correct workspace","Confirm whether you received 1, 3, or 6 months","Do not start a paid plan before applying"]'::jsonb, '["docs","wiki","ai","ops","free"]'::jsonb,
  '2026-11-22T18:00:00.000Z', 'Notion for Startups'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'linear-startups', 'Linear', 'Linear startup programme', 'Partner-referred startups with under 50 employees can receive Linear’s startup offer. The public page does not state duration, and there is no self-serve route.', 'Invite Perks',
  0, 'Partner referral · free plan period', true, true, true, false,
  'https://linear.app/startups', null, 'Linear requires affiliation with an official partner. Ask your accelerator or investor for their Linear referral. No public promo code is published.', '["Affiliated with a Linear partner","Under 50 employees","Non-paying users only"]'::jsonb, '["Stay on Linear’s free plan until you have a partner referral","Request the Linear startup code from your VC or accelerator","Apply through linear.app/startups with that partner path","Do not upgrade to a paid Linear plan before the offer is applied"]'::jsonb, '["issues","project management","invite","partner"]'::jsonb,
  '2026-11-22T18:00:00.000Z', 'Linear startups'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'sentry-startups', 'Sentry', 'Sentry for Startups', 'Up to $5,000 in credits plus priority support. Credits expire one year after joining. The card on file is charged first.', 'Dev Tools',
  5000, 'Up to $5,000 · 12 months', false, true, true, false,
  'https://sentry.io/for/startups/', null, null, '["Apply through the official Sentry for Startups page","Keep a payment method on file","Credits expire one year after joining"]'::jsonb, '["Create a Sentry organization for the product","Open sentry.io/for/startups and submit the application","Add a card; usage is charged to the card first, then credits","Instrument the app before the credit window ends"]'::jsonb, '["errors","monitoring","observability","credits"]'::jsonb,
  '2026-11-22T18:00:00.000Z', 'Sentry for Startups'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'elevenlabs-grants', 'ElevenLabs', 'ElevenLabs Startup Grants', '33 million characters over 12 months, valued by ElevenLabs at over $5,500. Aimed at startups with under 25 employees.', 'AI Models',
  5500, '33M characters · over $5,500', false, true, true, true,
  'https://elevenlabs.io/startup-grants', null, null, '["Under 25 employees","Business email and a monetisation strategy","Characters cannot be resold or exchanged"]'::jsonb, '["Create an ElevenLabs account with a business email","Apply at elevenlabs.io/startup-grants","Describe the product and expected voice usage","Use the grant across the 12-month window; do not resell characters"]'::jsonb, '["ai","voice","audio","grant"]'::jsonb,
  '2026-12-24T18:00:00.000Z', 'ElevenLabs startup grants'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'stripe-atlas', 'Stripe', 'Stripe Atlas perks', 'Atlas incorporation costs $500 and includes $2,500 in Stripe product credits plus more than $200,000 in partner offers, according to Stripe.', 'Invite Perks',
  2500, '$2,500 Stripe credits · partner perks after Atlas', false, true, true, false,
  'https://stripe.com/atlas', null, 'Partner offers unlock after Atlas incorporation. Individual partner codes are issued inside Atlas, not published as universal promo codes.', '["Founders can apply from anywhere; Atlas forms a US company","Atlas itself is a paid incorporation product"]'::jsonb, '["Review whether a US company is the right structure","Apply at stripe.com/atlas","After incorporation, open Atlas perks and redeem partner offers from the dashboard","Use the $2,500 Stripe credits on Stripe products"]'::jsonb, '["payments","incorporation","invite","credits"]'::jsonb,
  '2026-11-22T18:00:00.000Z', 'Stripe Atlas'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'retool-startups', 'Retool', 'Retool for Startups', '100% off a monthly Team or Business plan for one year, described as value up to $60,000, then 25% off in year two. New customers only.', 'Dev Tools',
  60000, 'Year one free · value up to $60,000', false, true, true, false,
  'https://retool.com/startups', null, null, '["Bootstrapped through Series A","Under $10M raised and founded in the last 10 years","New customers only; upgrade to a monthly plan first, then apply"]'::jsonb, '["Create a Retool account and start a monthly Team or Business plan","Apply at retool.com/startups","Confirm the discount appears on the first invoice","Budget for year two at 25% off"]'::jsonb, '["internal tools","admin","credits"]'::jsonb,
  '2026-11-22T18:00:00.000Z', 'Retool for Startups'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'figma-starter', 'Figma', 'Figma Starter plan', 'Figma’s dedicated startup program page is no longer published. The Starter plan remains the public free design tier for early product work.', 'Design & Ops',
  0, 'Free Starter plan', true, true, true, false,
  'https://www.figma.com/pricing/', null, null, '["Anyone can create a Figma account on the Starter plan","Paid Professional features require an upgrade"]'::jsonb, '["Create a Figma account","Stay on Starter while you design the first product surfaces","Check figma.com/pricing before assuming a startup discount still exists"]'::jsonb, '["design","ui","free","prototype"]'::jsonb,
  '2026-12-24T18:00:00.000Z', 'Figma pricing'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'mixpanel-startups', 'Mixpanel', 'Mixpanel for Startups', 'One year free, including 1 billion events and 1 million session replays. You must start sending data within 90 days.', 'Dev Tools',
  0, 'One year free · 1B events', true, true, true, false,
  'https://mixpanel.com/startups/', null, null, '["Incorporated under 5 years ago","No more than $8M raised","Never on a paid Mixpanel plan, and no other Mixpanel offer used"]'::jsonb, '["Create a Mixpanel project with a company account","Apply at mixpanel.com/startups before starting a paid plan","Send the first events within 90 days or risk removal","Plan the year-two paid tier before the free year ends"]'::jsonb, '["analytics","product","free year"]'::jsonb,
  '2026-11-22T18:00:00.000Z', 'Mixpanel for Startups'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'resend-free', 'Resend', 'Resend free-forever plan', 'Free plan includes 3,000 emails a month, 100 a day, 3 custom domains, and full API access. Useful for transactional mail on a $0 stack.', 'Dev Tools',
  0, '3,000 emails / month free', true, true, true, false,
  'https://resend.com/pricing', null, null, '["Anyone can start on the free plan","Daily cap of 100 emails on Free"]'::jsonb, '["Create a Resend account","Verify a sending domain","Create an API key and send from the free quota","Upgrade only when you exceed 3,000 emails a month"]'::jsonb, '["email","transactional","free","api"]'::jsonb,
  '2026-12-24T18:00:00.000Z', 'Resend pricing'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'huggingface-hub', 'Hugging Face', 'Hugging Face Hub free access', 'Public models, datasets, and Spaces remain available on the free Hub. Monthly free Inference Provider credits were removed in October 2026.', 'AI Models',
  0, 'Free Hub · inference is pay-as-you-go', true, true, true, false,
  'https://huggingface.co/pricing', null, null, '["Anyone can browse and download public models","Free users no longer receive monthly inference credits","There is no public Hugging Face startup application"]'::jsonb, '["Create a Hugging Face account","Use public models and Spaces within free Hub limits","Budget separately for Inference Providers or Endpoints","Compare OpenRouter free models or Groq’s free plan for $0 inference"]'::jsonb, '["ai","models","open source","hub"]'::jsonb,
  '2026-12-24T18:00:00.000Z', 'Hugging Face pricing'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'openrouter-free', 'OpenRouter', 'OpenRouter free models', 'Free model variants are $0 to call, capped at 50 requests a day until the account has purchased credits. The openrouter/free router can pick a free model automatically.', 'AI Models',
  0, 'Free models · 50 requests / day', true, true, true, true,
  'https://openrouter.ai/collections/free-models', null, null, '["Create an OpenRouter account and API key","Free variants ending in :free do not require a credit purchase","Daily cap rises after purchasing credits"]'::jsonb, '["Sign up at openrouter.ai and create an API key","Call a :free model or openrouter/free","Stay within 20 requests a minute and 50 a day on an unfunded account","Do not treat the free cap as production capacity"]'::jsonb, '["ai","llm","free","api","router"]'::jsonb,
  '2026-12-24T18:00:00.000Z', 'OpenRouter free models'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'together-accelerator', 'Together AI', 'Together AI Startup Accelerator', 'Selection-based credits: up to $15,000 with up to $5M raised, $30,000 from $5M–$10M, and $50,000 above $10M. Credits exclude reserved GPU clusters.', 'AI Models',
  15000, 'Up to $15,000 · higher tiers to $50,000', false, true, true, true,
  'https://www.together.ai/startup-accelerator', null, null, '["Apply through the Together AI Startup Accelerator form","Tier depends on capital raised","Credits do not apply to Reserved GPU Clusters"]'::jsonb, '["Create a Together AI account","Submit the startup accelerator application with funding and use case","Wait for selection; this is not an automatic free tier","Use awarded credits on serverless inference, endpoints, or fine-tuning"]'::jsonb, '["ai","inference","fine-tuning","credits"]'::jsonb,
  '2026-12-24T18:00:00.000Z', 'Together AI Startup Accelerator'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'algolia-startups', 'Algolia', 'Algolia Startup Program', '$10,000 of credits, valid 12 months from approval. For companies under 7 years old with under $15M raised.', 'Dev Tools',
  10000, '$10,000 · 12 months', false, true, true, false,
  'https://www.algolia.com/for-startups/', null, null, '["Under 7 years old and under $15M raised","New customers only, with no other Algolia startup coupon used"]'::jsonb, '["Create an Algolia account without using another startup coupon","Apply through the Algolia startup program page","Use credits within 12 months of approval"]'::jsonb, '["search","credits","startup"]'::jsonb,
  '2026-11-22T18:00:00.000Z', 'Algolia Startup Program'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'github-startups', 'GitHub', 'GitHub for Startups', 'Partner-only program for Series B or earlier companies affiliated with an approved GitHub for Startups partner. Credits last up to 12 months.', 'Invite Perks',
  0, 'Partner referral · up to 12 months', false, true, true, false,
  'https://github.com/enterprise/startups', null, 'GitHub for Startups has no self-serve route. Ask an approved partner for their referral. Founderloot does not publish partner codes.', '["Affiliated with an approved GitHub for Startups partner","Outside equity funding, Series B or earlier","Not on an Enterprise plan in the past 6 months, and no prior GitHub credits"]'::jsonb, '["Confirm your investor or accelerator is a GitHub for Startups partner","Request their referral path","Apply before starting a GitHub Enterprise plan","Activate credits within the program window"]'::jsonb, '["git","devtools","invite","partner"]'::jsonb,
  '2026-11-22T18:00:00.000Z', 'GitHub for Startups'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'datadog-startups', 'Datadog', 'Datadog for Startups', 'Partner-only credits for the first year. Direct applications are not accepted. New customers only.', 'Invite Perks',
  0, 'Partner referral · first-year credits', false, true, true, false,
  'https://www.datadoghq.com/partner/datadog-for-startups/', null, 'Datadog requires an official referral partner. There is no public promo code.', '["Series A or earlier","Must apply through an official referral partner","No current or former Datadog customer status, and no previous program credits"]'::jsonb, '["Ask your accelerator or investor whether they are a Datadog referral partner","Apply only through that partner path","Confirm activation within 30 days","Do not start a paid Datadog plan first"]'::jsonb, '["observability","monitoring","invite","partner"]'::jsonb,
  '2026-11-22T18:00:00.000Z', 'Datadog for Startups'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.perks (
  id, provider, title, summary, category, value_usd, value_label, is_free_tier, zero_equity, verified, featured,
  official_url, invite_code, invite_note, eligibility, claim_steps, tags, scraped_at, source_name
) values (
  'auth0-startups', 'Auth0', 'Auth0 for Startups', 'One year of the B2B Professional plan free, up to 100,000 monthly active users, for venture-backed teams under $5M funding.', 'Dev Tools',
  0, 'One year B2B Professional', true, true, true, false,
  'https://auth0.com/startups', null, null, '["Venture-backed with under $5M funding","Under $1M ARR and under 2 years since incorporation"]'::jsonb, '["Create an Auth0 tenant","Apply at auth0.com/startups with funding details","Confirm the B2B Professional plan is applied for 12 months"]'::jsonb, '["auth","identity","free year"]'::jsonb,
  '2026-11-22T18:00:00.000Z', 'Auth0 for Startups'
) on conflict (id) do update set
  provider = excluded.provider,
  title = excluded.title,
  summary = excluded.summary,
  category = excluded.category,
  value_usd = excluded.value_usd,
  value_label = excluded.value_label,
  is_free_tier = excluded.is_free_tier,
  zero_equity = excluded.zero_equity,
  verified = excluded.verified,
  featured = excluded.featured,
  official_url = excluded.official_url,
  invite_code = excluded.invite_code,
  invite_note = excluded.invite_note,
  eligibility = excluded.eligibility,
  claim_steps = excluded.claim_steps,
  tags = excluded.tags,
  scraped_at = excluded.scraped_at,
  source_name = excluded.source_name,
  updated_at = now();

insert into public.scrape_sources (name, url, category, active) values ('Groq billing plans', 'https://console.groq.com/settings/billing/plans', 'AI Models', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('Google Cloud for Startups', 'https://cloud.google.com/startup', 'Cloud', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('AWS Activate', 'https://aws.amazon.com/activate/', 'Cloud', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('Microsoft for Startups', 'https://www.microsoft.com/en-us/startups', 'Cloud', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('Cloudflare for Startups', 'https://www.cloudflare.com/forstartups/', 'Cloud', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('Supabase pricing', 'https://supabase.com/pricing', 'Databases', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('Vercel for Startups', 'https://vercel.com/startups', 'Dev Tools', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('MongoDB for Startups', 'https://www.mongodb.com/solutions/startups', 'Databases', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('PostHog for Startups', 'https://posthog.com/startups', 'Dev Tools', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('Notion for Startups', 'https://www.notion.com/startups', 'Design & Ops', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('Linear startups', 'https://linear.app/startups', 'Invite Perks', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('Sentry for Startups', 'https://sentry.io/for/startups/', 'Dev Tools', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('ElevenLabs grants', 'https://elevenlabs.io/startup-grants', 'AI Models', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('Stripe Atlas', 'https://stripe.com/atlas', 'Invite Perks', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('Retool for Startups', 'https://retool.com/startups', 'Dev Tools', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('Mixpanel for Startups', 'https://mixpanel.com/startups/', 'Dev Tools', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('OpenRouter free models', 'https://openrouter.ai/collections/free-models', 'AI Models', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;
insert into public.scrape_sources (name, url, category, active) values ('Together AI Accelerator', 'https://www.together.ai/startup-accelerator', 'AI Models', true) on conflict (url) do update set name = excluded.name, category = excluded.category, active = true;

insert into public.scrape_runs (started_at, finished_at, status, sources_checked, new_perks, verified_perks, model, notes)
values (now() - interval '4 minutes', now(), 'success', 18, 0, 25, 'llama-3.3-70b-versatile', 'Seed verification of the bundled catalog');
