import { PERKS } from '@/data/perks';
import { evaluatePerk, profileIsComplete, profileSummary, rankMatchedPerks } from '@/lib/eligibility';
import { getSupabase, getSupabaseFunctionsUrl, isSupabaseConfigured } from '@/lib/supabase';
import type { EligibilityProfile } from '@/types/eligibility';
import type { ChatMessage, Perk } from '@/types/perk';

export type ConciergeResult = {
  reply: string;
  perkIds: string[];
  totalSavingsUsd: number;
  engine: 'groq-edge' | 'local' | 'openai-edge' | 'anthropic-edge' | 'openrouter-edge' | 'fallback-edge';
  draftAnswers?: string;
  navigation?: string[];
  offline?: boolean;
};

function scorePerk(perk: Perk, query: string): number {
  const haystack = `${perk.provider} ${perk.title} ${perk.summary} ${perk.tags.join(' ')} ${perk.category}`.toLowerCase();
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9+]+/)
    .filter((token) => token.length > 2);
  let score = 0;
  for (const token of tokens) {
    if (haystack.includes(token)) score += 3;
  }
  if (query.includes('ai') && perk.category === 'AI Models') score += 4;
  if ((query.includes('react') || query.includes('mobile') || query.includes('app')) && perk.tags.includes('react native')) {
    score += 2;
  }
  if ((query.includes('$0') || query.includes('budget') || query.includes('free') || query.includes('boot')) && perk.isFreeTier) {
    score += 5;
  }
  if (query.includes('cloud') && perk.category === 'Cloud') score += 4;
  if ((query.includes('database') || query.includes('postgres') || query.includes('supabase')) && perk.category === 'Databases') {
    score += 4;
  }
  if (perk.featured) score += 1;
  score += Math.min(6, Math.round(perk.valueUsd / 10000));
  return score;
}

function draftForPerk(perk: Perk, profile?: EligibilityProfile): string {
  const company = profile?.companyName?.trim() || '[Your company name]';
  const pitch = profile?.pitch?.trim() || `We are building ${profile?.building ?? 'a software product'}.`;
  return [
    `Company: ${company}`,
    `Website: ${profile?.website?.trim() || '[Your company website, if you have one]'}`,
    `Stage: ${profile?.stage ?? 'Not set'}`,
    `Pitch: ${pitch}`,
    `Why ${perk.provider}: ${perk.summary}`,
    `Requested program: ${perk.title}`,
    'We will apply only through the official page and will not use unpublished promo codes.',
  ].join('\n');
}

export function localConcierge(query: string, perks: Perk[] = PERKS, profile?: EligibilityProfile, perkId?: string): ConciergeResult {
  const focus = perkId ? perks.find((perk) => perk.id === perkId) : undefined;
  const matched = profile && profileIsComplete(profile) ? rankMatchedPerks(perks, profile, false) : [];
  const ranked = (matched.length > 0 ? matched : [...perks].sort((a, b) => scorePerk(b, query) - scorePerk(a, query))).slice(0, 5);
  const alternatives = (focus ? ranked.filter((perk) => perk.id !== focus.id) : ranked).slice(0, 4);
  const shown = alternatives;
  const totalSavingsUsd = shown.reduce((sum, perk) => {
    if (profile && profileIsComplete(profile)) {
      const match = evaluatePerk(perk, profile);
      return match.qualifiesToday ? sum + match.valueUsd : sum;
    }
    return sum + perk.valueUsd;
  }, 0);

  const lines: string[] = [];

  if (profile && profileIsComplete(profile)) {
    lines.push(`Matched against your profile: ${profileSummary(profile)}.`);
  } else {
    lines.push('These catalog matches fit the request. Complete Match my perks on Discover to check eligibility.');
  }

  if (focus && profile && profileIsComplete(profile)) {
    const match = evaluatePerk(focus, profile);
    lines.push(
      `${focus.provider}: ${match.badge}. ${match.qualifiesToday ? 'You appear eligible to apply today.' : 'You do not qualify for this program today.'} Confirm the live rules on the official page.`,
    );
  } else if (focus) {
    lines.push(`${focus.provider} is open below with the next claim step.`);
  } else {
    lines.push('Open a card for the claim steps. Always apply on the official URL.');
  }

  const navigation = focus
    ? focus.claimSteps.map((step, index) => `${index + 1}. ${step}`)
    : shown[0]?.claimSteps.map((step, index) => `${index + 1}. ${step}`) ?? [];

  const draftAnswers = draftForPerk(focus ?? shown[0] ?? perks[0], profile);

  return {
    reply: lines.join(' '),
    perkIds: shown.map((perk) => perk.id),
    totalSavingsUsd,
    engine: 'local',
    draftAnswers,
    navigation,
    offline: true,
  };
}

async function callEdge(
  query: string,
  profile?: EligibilityProfile,
  perkId?: string,
): Promise<ConciergeResult | null> {
  const functionsUrl = getSupabaseFunctionsUrl();
  const anon = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!functionsUrl || !anon || !isSupabaseConfigured) return null;

  const supabase = getSupabase();
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  if (!session?.access_token) return null;

  const response = await fetch(`${functionsUrl}/ai-concierge`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      apikey: anon,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query: query.slice(0, 2000),
      perkId: perkId ?? null,
      profile: profile ?? null,
    }),
  });

  if (!response.ok) return null;
  const payload = (await response.json()) as {
    reply?: string;
    perkIds?: string[];
    totalSavingsUsd?: number;
    draftAnswers?: string;
    navigation?: string[];
    engine?: ConciergeResult['engine'];
  };
  if (!payload.reply) return null;
  return {
    reply: payload.reply,
    perkIds: payload.perkIds ?? [],
    totalSavingsUsd: payload.totalSavingsUsd ?? 0,
    engine: payload.engine ?? 'groq-edge',
    draftAnswers: payload.draftAnswers,
    navigation: payload.navigation,
  };
}

export async function askConcierge(
  query: string,
  perks: Perk[] = PERKS,
  profile?: EligibilityProfile,
  perkId?: string,
): Promise<ConciergeResult> {
  let attemptedEdge = false;
  try {
    const supabase = getSupabase();
    const session = supabase ? (await supabase.auth.getSession()).data.session : null;
    if (session?.access_token) {
      attemptedEdge = true;
      const edge = await callEdge(query, profile, perkId);
      if (edge) return edge;
    }
  } catch {
    attemptedEdge = true;
  }

  const local = localConcierge(query, perks, profile, perkId);
  return { ...local, offline: attemptedEdge };
}

export function welcomeMessage(): ChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    content:
      'Tell me what you are building, or open Ask AI from a perk. I will use your Match my perks profile, explain eligibility from published rules, and point you to programs you can use today.',
  };
}
