import { EXAMPLE_REFERRALS } from '@/data/referrals';
import { clearApexVaultStorage } from '@/lib/storage';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';

export async function deleteAccountAndLocalData(): Promise<{ remoteDeleted: boolean; message: string }> {
  const supabase = getSupabase();
  let remoteDeleted = false;

  if (supabase && isSupabaseConfigured) {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      const { error } = await supabase.rpc('delete_own_account');
      if (error) {
        await supabase.auth.signOut();
        await clearApexVaultStorage();
        return {
          remoteDeleted: false,
          message: `Signed out and cleared this device. Cloud deletion needs migration 004_account_and_moderation.sql: ${error.message}`,
        };
      }
      remoteDeleted = true;
      await supabase.auth.signOut();
    }
  }

  await clearApexVaultStorage();
  return {
    remoteDeleted,
    message: remoteDeleted
      ? 'Account deleted. Vault, posts, votes, and reports were removed.'
      : 'Local Founderloot data on this device was deleted.',
  };
}

export function restoredExamplePosts() {
  return EXAMPLE_REFERRALS;
}
