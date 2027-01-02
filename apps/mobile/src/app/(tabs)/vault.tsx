import { Link, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { DonutChart } from '@/components/charts';
import { PrimaryButton } from '@/components/PrimaryButton';
import { VaultEmptyArt } from '@/components/illustrations';
import { MembershipCard } from '@/components/MembershipCard';
import { PerkCard } from '@/components/PerkCard';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { VaultSync } from '@/components/VaultSync';
import { useAuth } from '@/context/AuthContext';
import { useCatalog, useVault } from '@/context/AppProviders';
import { formatUsdFull } from '@/lib/format';
import { hapticImpact, hapticSelection, hapticSuccess } from '@/lib/haptics';
import { useTheme } from '@/theme/ThemeContext';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { radii, spacing, type } from '@/theme/tokens';
import type { PerkStatus } from '@/types/perk';

function makeStyles(colors: Palette) {
  return {
    card: {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      padding: 16,
      gap: spacing.md,
    },
    legend: { gap: 8, flex: 1 },
    legendRow: {
      minHeight: 44,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    legendLeft: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8 },
    dot: { width: 8, height: 8, borderRadius: 4 },
    empty: { alignItems: 'center' as const, gap: 4, paddingTop: 0, paddingBottom: 0 },
    notes: { gap: spacing.sm },
    input: {
      ...type.body,
      backgroundColor: colors.surfaceRaised,
      borderRadius: radii.sm,
      color: colors.label,
      padding: spacing.md,
      minHeight: 44,
    },
    more: { ...type.callout, color: colors.secondaryLabel },
    remove: { ...type.callout, color: colors.danger },
  };
}

export default function VaultScreen() {
  const { getPerk, perks } = useCatalog();
  const vault = useVault();
  const auth = useAuth();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState<PerkStatus | 'all'>('all');

  const totals = useMemo(() => {
    const sum = (status: PerkStatus) =>
      vault.entries
        .filter((entry) => entry.status === status)
        .reduce((acc, entry) => acc + (getPerk(entry.perkId)?.valueUsd ?? 0), 0);
    const count = (status: PerkStatus) => vault.entries.filter((entry) => entry.status === status).length;
    return {
      saved: sum('saved'),
      applied: sum('applied'),
      claimed: sum('claimed'),
      savedCount: count('saved'),
      appliedCount: count('applied'),
      claimedCount: count('claimed'),
      total: vault.entries.reduce((acc, entry) => acc + (getPerk(entry.perkId)?.valueUsd ?? 0), 0),
    };
  }, [getPerk, vault.entries]);

  const programs = useMemo(() => {
    const saved = vault.entries.map((entry) => getPerk(entry.perkId)?.provider).filter(Boolean) as string[];
    const featured = perks.filter((perk) => perk.featured).map((perk) => perk.provider);
    return [...saved, ...featured].filter((item, index, list) => list.indexOf(item) === index).slice(0, 6);
  }, [getPerk, perks, vault.entries]);

  const visible = vault.entries.filter((entry) => filter === 'all' || entry.status === filter);

  return (
    <Screen extraBottom={48} gap={spacing.sm}>
      <ScreenHeader title="My Vault" />

      <View style={styles.card}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <DonutChart
            size={128}
            segments={[
              { key: 'claimed', label: 'Claimed', value: totals.claimed, color: colors.accent },
              { key: 'applied', label: 'In progress', value: totals.applied, color: colors.chartInk },
              { key: 'saved', label: 'Available', value: totals.saved, color: colors.chartMuted },
            ]}
            centerValue={formatUsdFull(totals.total)}
            centerCaption="Saved value"
          />
          <View style={styles.legend}>
            {(
              [
                ['claimed', 'Claimed', totals.claimedCount, totals.claimed, colors.accent],
                ['applied', 'In progress', totals.appliedCount, totals.applied, colors.chartInk],
                ['saved', 'Available', totals.savedCount, totals.saved, colors.chartMuted],
              ] as const
            ).map(([status, label, count, value, color]) => (
              <Pressable
                key={status}
                onPress={() => {
                  void hapticSelection();
                  setFilter((current) => (current === status ? 'all' : status));
                }}
                style={styles.legendRow}>
                <View style={styles.legendLeft}>
                  <View style={[styles.dot, { backgroundColor: color }]} />
                  <Text style={[type.callout, { color: colors.label }]}>{label}</Text>
                </View>
                <Text style={[type.caption, { color: colors.secondaryLabel, fontVariant: ['tabular-nums'] }]}>
                  {count} · {formatUsdFull(value)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      <MembershipCard valueUsd={totals.claimed} programs={programs} />

      {vault.entries.length === 0 ? (
        <View style={styles.empty}>
          <VaultEmptyArt width={112} height={84} />
          <Text style={[type.sectionTitle, { color: colors.label }]}>Nothing saved yet</Text>
          <Text style={[type.body, { color: colors.secondaryLabel, textAlign: 'center' }]}>
            Save a perk from Discover and it will show up here.
          </Text>
          <PrimaryButton label="Browse Discover" onPress={() => router.push('/')} />
        </View>
      ) : null}

      <VaultSync />

      {visible.map((entry) => {
        const perk = getPerk(entry.perkId);
        if (!perk) return null;
        const open = openId === entry.perkId;
        return (
          <View key={entry.perkId} style={{ gap: 8 }}>
            <PerkCard
              perk={perk}
              saved
              onToggleSave={() => {
                void vault.removePerk(entry.perkId);
                void hapticImpact('light');
              }}
            />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['saved', 'applied', 'claimed'] as PerkStatus[]).map((status) => (
                <Pressable
                  key={status}
                  onPress={() => {
                    void vault.setStatus(entry.perkId, status);
                    void hapticSuccess();
                  }}
                  style={{
                    flex: 1,
                    minHeight: 44,
                    borderRadius: 14,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: entry.status === status ? colors.accentSoft : colors.surfaceRaised,
                  }}>
                  <Text style={[type.caption, { color: entry.status === status ? colors.accentText : colors.label }]}>
                    {status === 'saved' ? 'Saved' : status === 'applied' ? 'Applied' : 'Claimed'}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Pressable onPress={() => setOpenId(open ? null : entry.perkId)} style={{ minHeight: 44, justifyContent: 'center' }}>
              <Text style={styles.more}>{open ? 'Hide notes' : 'Notes and reminder'}</Text>
            </Pressable>
            {open ? (
              <View style={styles.notes}>
                <TextInput
                  value={entry.notes}
                  onChangeText={(notes) => void vault.setNotes(entry.perkId, notes)}
                  placeholder="Application notes, contact, next step"
                  placeholderTextColor={colors.placeholder}
                  style={styles.input}
                  multiline
                />
                {auth.signedIn ? (
                  <TextInput
                    value={entry.reminderAt ?? ''}
                    onChangeText={(value) => void vault.setReminder(entry.perkId, value.trim() ? value : null)}
                    placeholder="Expiry or renewal reminder, e.g. 2027-03-01"
                    placeholderTextColor={colors.placeholder}
                    style={styles.input}
                  />
                ) : (
                  <Pressable
                    onPress={() => void auth.requireSignIn('Sign in to set expiry and renewal reminders.')}
                    style={styles.input}>
                    <Text style={styles.more}>Sign in to set a reminder</Text>
                  </Pressable>
                )}
                <Link href={`/perk/${perk.id}`}>
                  <Text style={[type.callout, { color: colors.accentText }]}>Open perk</Text>
                </Link>
              </View>
            ) : null}
          </View>
        );
      })}
    </Screen>
  );
}
