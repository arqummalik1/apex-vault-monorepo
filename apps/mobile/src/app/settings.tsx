import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { VaultSync } from '@/components/VaultSync';
import { useRadar, useVault } from '@/context/AppProviders';
import { useAuth } from '@/context/AuthContext';
import { useMember } from '@/context/MemberContext';
import { useReferrals } from '@/context/ReferralsContext';
import { SUPPORT_EMAIL } from '@/data/legal';
import { deleteAccountAndLocalData } from '@/lib/account';
import { goBackOrHome } from '@/lib/navigation';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/ThemeContext';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette, ThemePreference } from '@/theme/palettes';
import { type } from '@/theme/tokens';

const APPEARANCE: { id: ThemePreference; label: string }[] = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

function makeStyles(colors: Palette) {
  return {
    backBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.surface,
      alignSelf: 'flex-start' as const,
    },
    title: {
      ...type.largeTitle,
      color: colors.label,
    },
    lede: {
      ...type.callout,
      color: colors.secondaryLabel,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      overflow: 'hidden' as const,
    },
    padded: {
      padding: 16,
      gap: 8,
    },
    label: {
      ...type.label,
      color: colors.secondaryLabel,
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 4,
    },
    row: {
      minHeight: 52,
      paddingHorizontal: 16,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    rowBorder: {
      borderBottomWidth: 1,
      borderBottomColor: colors.separator,
    },
    rowLabel: {
      ...type.body,
      color: colors.label,
    },
    copy: {
      ...type.callout,
      color: colors.secondaryLabel,
    },
    linkBtn: {
      minHeight: 44,
      justifyContent: 'center' as const,
    },
    link: {
      ...type.body,
      color: colors.accent,
    },
    warn: {
      ...type.callout,
      fontFamily: type.headline.fontFamily,
      color: colors.danger,
    },
    delete: {
      alignSelf: 'flex-start' as const,
      minHeight: 44,
      justifyContent: 'center' as const,
    },
    deleteLabel: {
      ...type.body,
      color: colors.danger,
    },
  };
}

export default function SettingsScreen() {
  const vault = useVault();
  const radar = useRadar();
  const referrals = useReferrals();
  const auth = useAuth();
  const member = useMember();
  const { preference, colors, setPreference } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [confirming, setConfirming] = useState(false);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function deleteAccount() {
    if (busy) return;
    setBusy(true);
    const result = await deleteAccountAndLocalData();
    await vault.resetLocal();
    await radar.resetLocal();
    await referrals.resetLocal();
    await member.resetLocal();
    await auth.signOut();
    setStatus(result.message);
    setConfirming(false);
    setBusy(false);
  }

  return (
    <Screen tabbed={false}>
      <Pressable onPress={goBackOrHome} style={styles.backBtn} accessibilityLabel="Back">
        <Ionicons name="chevron-back" size={22} color={colors.label} />
      </Pressable>
      <Text style={styles.title}>Settings</Text>
      <Text style={styles.lede}>Appearance, privacy, terms, and account controls. Demo mode keeps data on this device</Text>

      <View>
        <Text style={styles.label}>Appearance</Text>
        <View style={styles.card}>
          {APPEARANCE.map((option, index) => (
            <Pressable
              key={option.id}
              onPress={() => setPreference(option.id)}
              style={({ pressed }) => [
                styles.row,
                index < APPEARANCE.length - 1 && styles.rowBorder,
                pressed && { opacity: 0.72 },
              ]}>
              <Text style={styles.rowLabel}>{option.label}</Text>
              {preference === option.id ? <Ionicons name="checkmark" size={20} color={colors.accent} /> : null}
            </Pressable>
          ))}
        </View>
      </View>

      <VaultSync />

      <View style={[styles.card, styles.padded]}>
        <Text style={styles.rowLabel}>Legal</Text>
        <Pressable onPress={() => router.push('/privacy')} style={styles.linkBtn}>
          <Text style={styles.link}>Privacy Policy</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/terms')} style={styles.linkBtn}>
          <Text style={styles.link}>Terms of Service</Text>
        </Pressable>
        <Text style={styles.copy}>Support: {SUPPORT_EMAIL}</Text>
      </View>

      <View style={[styles.card, styles.padded]}>
        <Text style={styles.rowLabel}>Community safety</Text>
        <Text style={styles.copy}>
          Feed posts can be voted Good or Bad, reported, or hidden by blocking the author. Reported posts stay hidden
          on this device
        </Text>
      </View>

      <View style={[styles.card, styles.padded]}>
        <Text style={styles.rowLabel}>Delete account</Text>
        <Text style={styles.copy}>
          {isSupabaseConfigured
            ? 'Deletes your signed-in account and associated vault, posts, votes, and reports, then clears this device'
            : 'No cloud account exists in demo mode. Delete Account clears vault entries, votes, posts, reports, and blocks on this device'}
        </Text>
        {confirming ? (
          <>
            <Text style={styles.warn}>This cannot be undone</Text>
            <PrimaryButton label={busy ? 'Deleting…' : 'Confirm delete account'} onPress={() => void deleteAccount()} />
            <Pressable onPress={() => setConfirming(false)} style={styles.linkBtn}>
              <Text style={styles.link}>Cancel</Text>
            </Pressable>
          </>
        ) : (
          <Pressable onPress={() => setConfirming(true)} style={styles.delete}>
            <Text style={styles.deleteLabel}>Delete account</Text>
          </Pressable>
        )}
        {status ? <Text style={styles.copy}>{status}</Text> : null}
      </View>
    </Screen>
  );
}
