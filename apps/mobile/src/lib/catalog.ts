import { PERKS } from '@/data/perks';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import type { Perk, PerkCategory } from '@/types/perk';

type PerkRow = {
  id: string;
  provider: string;
  title: string;
  summary: string;
  category: string;
  value_usd: number | null;
  value_label: string;
  is_free_tier: boolean;
  zero_equity: boolean;
  verified: boolean;
  featured: boolean;
  official_url: string;
  invite_code: string | null;
  invite_note: string | null;
  eligibility: string[] | null;
  claim_steps: string[] | null;
  tags: string[] | null;
  scraped_at: string | null;
  source_name: string | null;
};

const CATEGORIES: PerkCategory[] = [
  'AI Models',
  'Cloud',
  'Databases',
  'Dev Tools',
  'Design & Ops',
  'Invite Perks',
];

function asCategory(value: string): PerkCategory {
  return CATEGORIES.includes(value as PerkCategory) ? (value as PerkCategory) : 'Dev Tools';
}

function mapRow(row: PerkRow): Perk {
  return {
    id: row.id,
    provider: row.provider,
    title: row.title,
    summary: row.summary,
    category: asCategory(row.category),
    valueUsd: Number(row.value_usd ?? 0),
    valueLabel: row.value_label,
    isFreeTier: Boolean(row.is_free_tier),
    zeroEquity: Boolean(row.zero_equity),
    verified: Boolean(row.verified),
    featured: Boolean(row.featured),
    officialUrl: row.official_url,
    inviteCode: row.invite_code,
    inviteNote: row.invite_note,
    eligibility: row.eligibility ?? [],
    claimSteps: row.claim_steps ?? [],
    tags: row.tags ?? [],
    scrapedAt: row.scraped_at ?? new Date().toISOString(),
    sourceName: row.source_name ?? 'Supabase catalog',
  };
}

export async function loadCatalog(): Promise<{ perks: Perk[]; source: 'local' | 'supabase'; error: string | null }> {
  const supabase = getSupabase();
  if (!supabase || !isSupabaseConfigured) {
    return { perks: PERKS, source: 'local', error: null };
  }

  const { data, error } = await supabase
    .from('perks')
    .select('*')
    .eq('verified', true)
    .eq('is_active', true)
    .order('value_usd', {
      ascending: false,
    });

  if (error) {
    return { perks: PERKS, source: 'local', error: error.message || "Couldn't load perks" };
  }
  if (!data || data.length === 0) {
    return { perks: [], source: 'supabase', error: null };
  }

  return { perks: (data as PerkRow[]).map(mapRow), source: 'supabase', error: null };
}
