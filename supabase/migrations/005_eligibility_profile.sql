-- Optional 4-tap eligibility profile stored on the signed-in founder.

alter table public.profiles
  add column if not exists building_type text,
  add column if not exists setup_flags jsonb not null default '[]'::jsonb,
  add column if not exists top_need text,
  add column if not exists pitch text,
  add column if not exists website text;
