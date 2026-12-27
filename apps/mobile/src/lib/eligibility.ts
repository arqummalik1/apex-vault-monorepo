import { rulesForPerk } from '@/data/eligibility';
import { readJson, writeJson } from '@/lib/storage';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import type { EligibilityBadge, EligibilityCheck, EligibilityProfile, PerkMatch, TopNeed } from '@/types/eligibility';
import type { Perk, PerkCategory } from '@/types/perk';

const PROFILE_KEY = 'apex-vault.eligibility.v1';
const CHECKS_KEY = 'apex-vault.claim-checks.v1';

export function emptyEligibilityProfile(): EligibilityProfile {
  return {
    building: null,
    stage: null,
    setup: [],
    topNeed: null,
    companyName: '',
    pitch: '',
    website: '',
    completed: false,
  };
}

export function profileIsComplete(profile: EligibilityProfile): boolean {
  return Boolean(profile.building && profile.stage && profile.setup.length > 0 && profile.topNeed);
}

export async function loadEligibilityProfile(): Promise<EligibilityProfile> {
  const stored = await readJson<EligibilityProfile | null>(PROFILE_KEY, null);
  if (!stored) return emptyEligibilityProfile();
  const next = { ...emptyEligibilityProfile(), ...stored, setup: stored.setup ?? [] };
  return { ...next, completed: profileIsComplete(next) };
}

export async function saveEligibilityProfile(profile: EligibilityProfile): Promise<void> {
  await writeJson(PROFILE_KEY, { ...profile, completed: profileIsComplete(profile) });
}

export async function syncEligibilityProfile(profile: EligibilityProfile): Promise<void> {
  const supabase = getSupabase();
  if (!supabase || !isSupabaseConfigured) return;
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  await supabase.from('profiles').upsert({
    id: data.user.id,
    company_name: profile.companyName || null,
    stage: profile.stage,
    building_type: profile.building,
    setup_flags: profile.setup,
    top_need: profile.topNeed,
    pitch: profile.pitch || null,
    website: profile.website || null,
    updated_at: new Date().toISOString(),
  });
}

export async function loadClaimChecks(): Promise<Record<string, Record<number, boolean>>> {
  return readJson(CHECKS_KEY, {});
}

export async function saveClaimChecks(checks: Record<string, Record<number, boolean>>): Promise<void> {
  await writeJson(CHECKS_KEY, checks);
}

function hasCompanyEmail(profile: EligibilityProfile): boolean {
  return profile.setup.includes('Company Domain Email');
}

function isIncorporated(profile: EligibilityProfile): boolean {
  return profile.setup.includes('Incorporated (LLC/Pvt Ltd/C-Corp)');
}

function hasMvp(profile: EligibilityProfile): boolean {
  return profile.stage === 'Live MVP' || profile.stage === 'Revenue' || profile.stage === 'VC / Accelerator Backed';
}

function isFunded(profile: EligibilityProfile): boolean {
  return profile.stage === 'VC / Accelerator Backed';
}

function needCategories(need: TopNeed | null): PerkCategory[] {
  if (need === 'AI APIs') return ['AI Models'];
  if (need === 'Cloud & Hosting') return ['Cloud'];
  if (need === 'Database') return ['Databases'];
  if (need === 'Dev & Design') return ['Dev Tools', 'Design & Ops'];
  return [];
}

export function evaluatePerk(perk: Perk, profile: EligibilityProfile): PerkMatch {
  const rules = rulesForPerk(perk);
  const checks: EligibilityCheck[] = [];
  const funded = isFunded(profile);

  if (rules.openToAnyone) {
    checks.push({ ok: true, label: 'Open self-serve plan for this stage' });
  } else if (profile.stage === 'Idea / Solo ($0 raised)') {
    checks.push({ ok: !rules.needsMvp, label: rules.needsMvp ? 'Solo idea stage still needs a working MVP' : 'Solo / bootstrapped eligible' });
  } else {
    checks.push({ ok: true, label: `${profile.stage ?? 'Current'} stage reviewed against published rules` });
  }

  if (rules.needsMvp) {
    checks.push({
      ok: hasMvp(profile),
      label: hasMvp(profile) ? 'Live product or MVP is in place' : 'Requires a working MVP',
    });
  }

  if (rules.needsCompanyEmail) {
    checks.push({
      ok: hasCompanyEmail(profile),
      label: hasCompanyEmail(profile) ? 'Company domain email is ready' : 'Requires company domain email',
    });
  }

  if (rules.needsIncorporation) {
    checks.push({
      ok: isIncorporated(profile),
      label: isIncorporated(profile) ? 'Company is incorporated' : 'Requires incorporation',
    });
  }

  if (rules.needsVcOrAccelerator) {
    checks.push({
      ok: funded,
      label: funded ? 'VC or accelerator backing is on file' : 'Requires VC or accelerator partner',
    });
  }

  if (rules.excludesAgencies) {
    const agency = profile.building === 'Agency / Indie';
    checks.push({
      ok: !agency,
      label: agency ? 'Agencies and dev shops are excluded' : 'Product company path is allowed',
    });
  }

  if (rules.selectionBased) {
    checks.push({ ok: false, label: 'Credits are selection-based, not automatic' });
  }

  if (profile.building) {
    checks.push({ ok: true, label: `Building ${profile.building}` });
  }

  let badge: EligibilityBadge = 'Eligible Now';
  if (rules.selectionBased) badge = 'Check Official Page';
  else if (rules.needsVcOrAccelerator && !funded) badge = 'Needs VC Partner';
  else if (rules.needsCompanyEmail && !hasCompanyEmail(profile)) badge = 'Needs Company Email';
  else if (rules.needsIncorporation && !isIncorporated(profile)) badge = 'Needs Incorporation';
  else if (rules.needsMvp && !hasMvp(profile)) badge = 'Needs Live MVP';
  else if (rules.excludesAgencies && profile.building === 'Agency / Indie') badge = 'Check Official Page';

  const qualifiesToday = badge === 'Eligible Now';
  const valueUsd = funded && rules.fundedValueUsd != null ? rules.fundedValueUsd : rules.soloValueUsd;
  const valueLabel = funded && rules.fundedValueLabel ? rules.fundedValueLabel : rules.soloValueLabel;

  return {
    badge,
    qualifiesToday,
    valueUsd,
    valueLabel,
    claimMinutes: rules.claimMinutes,
    checks,
  };
}

export function rankMatchedPerks(perks: Perk[], profile: EligibilityProfile, showAll: boolean): Perk[] {
  const preferred = new Set(needCategories(profile.topNeed));
  return [...perks]
    .map((perk) => ({ perk, match: evaluatePerk(perk, profile) }))
    .filter((entry) => showAll || entry.match.qualifiesToday)
    .sort((a, b) => {
      const eligible = Number(b.match.qualifiesToday) - Number(a.match.qualifiesToday);
      if (eligible) return eligible;
      const need = Number(preferred.has(b.perk.category)) - Number(preferred.has(a.perk.category));
      if (need) return need;
      return b.match.valueUsd - a.match.valueUsd || a.match.claimMinutes - b.match.claimMinutes;
    })
    .map((entry) => entry.perk);
}

export function matchedValueUsd(perks: Perk[], profile: EligibilityProfile): number {
  return perks.reduce((sum, perk) => {
    const match = evaluatePerk(perk, profile);
    return match.qualifiesToday ? sum + match.valueUsd : sum;
  }, 0);
}

export function profileSummary(profile: EligibilityProfile): string {
  if (!profileIsComplete(profile)) return 'Eligibility profile not set';
  return [
    profile.building,
    profile.stage,
    profile.setup.join(', '),
    `Need: ${profile.topNeed}`,
    profile.companyName ? `Company: ${profile.companyName}` : null,
    profile.pitch ? `Pitch: ${profile.pitch}` : null,
    profile.website ? `Website: ${profile.website}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}
