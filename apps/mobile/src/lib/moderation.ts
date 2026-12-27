import { readJson, writeJson } from '@/lib/storage';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import type { ReferralReport, ReportReason } from '@/types/referral';

const REPORTS_KEY = 'apex-vault.referral-reports.v1';
const BLOCKS_KEY = 'apex-vault.blocked-authors.v1';

export async function loadLocalReports(): Promise<ReferralReport[]> {
  return readJson<ReferralReport[]>(REPORTS_KEY, []);
}

export async function loadBlockedAuthors(): Promise<string[]> {
  return readJson<string[]>(BLOCKS_KEY, []);
}

export async function saveLocalReports(reports: ReferralReport[]): Promise<void> {
  await writeJson(REPORTS_KEY, reports);
}

export async function saveBlockedAuthors(authors: string[]): Promise<void> {
  await writeJson(BLOCKS_KEY, authors);
}

export async function submitRemoteReport(referralId: string, reason: ReportReason): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase || !isSupabaseConfigured) return false;
  if (referralId.startsWith('example-') || referralId.startsWith('ref_')) return false;
  const { data } = await supabase.auth.getUser();
  const userId = data.user?.id;
  if (!userId) return false;

  const { error } = await supabase.from('referral_reports').upsert(
    {
      referral_id: referralId,
      reporter_id: userId,
      reason,
    },
    { onConflict: 'referral_id,reporter_id' },
  );
  return !error;
}
