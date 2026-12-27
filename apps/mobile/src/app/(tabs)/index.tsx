import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';

import { Chip } from '@/components/Chip';
import { ProgressRing, StackedBar } from '@/components/charts';
import { FloatingAiButton } from '@/components/FloatingAiButton';
import { LiquidGlassSurface } from '@/components/LiquidGlassSurface';
import { PerkCard, PerkCardSkeleton } from '@/components/PerkCard';
import { ApexMark } from '@/components/illustrations';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useAuth } from '@/context/AuthContext';
import { useCatalog, useVault } from '@/context/AppProviders';
import { useEligibility } from '@/context/EligibilityContext';
import { catalogHeadlineValue } from '@/data/perks';
import { evaluatePerk, matchedValueUsd, rankMatchedPerks } from '@/lib/eligibility';
import { formatUsdFull } from '@/lib/format';
import { hapticImpact, hapticSuccess } from '@/lib/haptics';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/ThemeContext';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { chrome, radii, spacing, type } from '@/theme/tokens';
import { CATEGORIES, SORTS, type Category, type SortKey } from '@/types/perk';

function makeStyles(colors: Palette) {
  return {
    hero: {
      minHeight: 196,
      padding: 20,
      gap: 12,
    },
    heroTop: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'center' as const,
    },
    caption: {
      ...type.caption,
      color: colors.secondaryLabel,
    },
    legend: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      gap: 8,
    },
    legendItem: {
      flex: 1,
      gap: 2,
    },
    legendRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    actions: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      paddingRight: 72,
    },
    action: {
      alignItems: 'center' as const,
      gap: 6,
      minWidth: 64,
    },
    actionCircle: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.separator,
    },
    actionLabel: {
      ...type.micro,
      color: colors.secondaryLabel,
    },
    sheet: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: radii.sheet,
      borderTopRightRadius: radii.sheet,
      marginHorizontal: -spacing.xl,
      marginTop: -20,
      paddingHorizontal: spacing.xl,
      paddingTop: 12,
      paddingBottom: 8,
      gap: spacing.lg,
    },
    grabber: {
      alignSelf: 'center' as const,
      width: 36,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.grabber,
    },
    search: {
      ...type.body,
      minHeight: 44,
      backgroundColor: colors.surfaceRaised,
      borderRadius: radii.pill,
      borderWidth: 1,
      borderColor: colors.separator,
      color: colors.label,
      paddingHorizontal: spacing.lg,
      paddingRight: 76,
    },
    pills: {
      gap: spacing.sm,
      paddingRight: spacing.xl,
    },
    sorts: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
    },
    list: {
      gap: spacing.sm,
    },
    empty: {
      ...type.callout,
      color: colors.secondaryLabel,
      padding: spacing.lg,
    },
    section: {
      ...type.sectionTitle,
      color: colors.label,
    },
  };
}

export default function DiscoverScreen() {
  const { perks, source, loading, error, refresh } = useCatalog();
  const vault = useVault();
  const auth = useAuth();
  const { width } = useWindowDimensions();
  const eligibility = useEligibility();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category>('All');
  const [sort, setSort] = useState<SortKey>('Highest Value');
  const [showAll, setShowAll] = useState(false);
  const [delayPassed, setDelayPassed] = useState(false);
  const matched = eligibility.profile.completed;
  const catalogValue = catalogHeadlineValue(perks);
  const claimedValue = vault.entries
    .filter((entry) => entry.status === 'claimed')
    .reduce((sum, entry) => sum + (perks.find((perk) => perk.id === entry.perkId)?.valueUsd ?? 0), 0);
  const savedValue = vault.entries.reduce((sum, entry) => sum + (perks.find((perk) => perk.id === entry.perkId)?.valueUsd ?? 0), 0);
  const claimableValue = matched ? matchedValueUsd(perks, eligibility.profile) : catalogValue;
  const restValue = Math.max(0, catalogValue - claimedValue - (matched ? claimableValue : savedValue));
  const headline = matched ? claimableValue : catalogValue;
  const showSkeleton = loading && delayPassed;

  useEffect(() => {
    const timer = setTimeout(() => setDelayPassed(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    let list = perks.filter((perk) => {
      const matchesCategory = category === 'All' || perk.category === category;
      const matchesQuery =
        !needle ||
        `${perk.provider} ${perk.title} ${perk.summary} ${perk.tags.join(' ')}`.toLowerCase().includes(needle);
      return matchesCategory && matchesQuery;
    });

    if (matched) {
      list = rankMatchedPerks(list, eligibility.profile, true).filter(
        (perk) => showAll || evaluatePerk(perk, eligibility.profile).qualifiesToday,
      );
    } else {
      list = [...list].sort((a, b) => {
        if (sort === 'Highest Value') return b.valueUsd - a.valueUsd;
        if (sort === 'Free Tier') return Number(b.isFreeTier) - Number(a.isFreeTier) || b.valueUsd - a.valueUsd;
        if (sort === 'Newest') return +new Date(b.scrapedAt) - +new Date(a.scrapedAt);
        return Number(b.zeroEquity) - Number(a.zeroEquity) || b.valueUsd - a.valueUsd;
      });
    }

    if (sort === 'Free Tier') list = list.filter((perk) => perk.isFreeTier);
    if (sort === 'Zero-Equity') list = list.filter((perk) => perk.zeroEquity);
    return list;
  }, [category, eligibility.profile, matched, perks, query, showAll, sort]);

  const ineligible = matched && !showAll
    ? rankMatchedPerks(perks, eligibility.profile, true).filter((perk) => !evaluatePerk(perk, eligibility.profile).qualifiesToday)
    : [];

  function toggleSave(perkId: string) {
    if (vault.getEntry(perkId)) {
      void vault.removePerk(perkId);
      void hapticImpact('light');
      return;
    }
    void vault.savePerk(perkId);
    void hapticSuccess();
  }

  const segments = matched
    ? [
        { key: 'unlocked', label: 'Unlocked', value: claimedValue, color: colors.accent },
        { key: 'claimable', label: 'Claimable', value: claimableValue, color: colors.chartInk },
        { key: 'rest', label: 'Catalog', value: restValue, color: colors.chartMuted },
      ]
    : [
        { key: 'saved', label: 'Saved', value: savedValue, color: colors.accent },
        { key: 'claimable', label: 'Claimable', value: Math.max(0, catalogValue - savedValue), color: colors.chartInk },
      ];

  return (
    <View style={{ flex: 1 }}>
      <Screen extraBottom={chrome.discoverFabClearance + (width < 360 ? 24 : 0)}>
        <ScreenHeader
          eyebrow="Your credit overview"
          title={
            auth.signedIn && auth.session.kind !== 'guest'
              ? `Welcome, ${
                  (auth.session.kind === 'demo' ? auth.session.name : auth.session.email.split('@')[0] || 'founder')
                    .split(' ')[0]
                }`
              : 'Welcome to Apex Vault'
          }
        />
        {error ? (
          <View style={{ gap: 8 }}>
            <Text style={[type.callout, { color: colors.danger }]}>Couldn’t load perks. {error}</Text>
            <Pressable onPress={() => void refresh()} style={{ minHeight: 44, justifyContent: 'center' }}>
              <Text style={[type.callout, { color: colors.accentText }]}>Retry</Text>
            </Pressable>
          </View>
        ) : null}

        {showSkeleton ? (
          <View style={{ height: 196, borderRadius: 28, backgroundColor: colors.surface }} />
        ) : (
          <LiquidGlassSurface radius={28} style={styles.hero}>
            <View style={styles.heroTop}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <ApexMark />
                <Text style={styles.caption}>{matched ? 'Claimable value' : 'Catalog value'}</Text>
              </View>
              <Text style={styles.caption}>Across {perks.length} perks</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={[type.heroValue, { color: colors.label }]}>{formatUsdFull(headline)}</Text>
                <Text style={styles.caption}>
                  {source === 'supabase' && isSupabaseConfigured ? 'Live catalog' : 'Showing demo catalog'}
                </Text>
              </View>
              <ProgressRing
                progress={catalogValue > 0 ? claimedValue / catalogValue : 0}
                label={`${catalogValue > 0 ? Math.round((claimedValue / catalogValue) * 100) : 0}%`}
              />
            </View>
            <StackedBar segments={segments} />
            <View style={styles.legend}>
              {segments.map((item) => (
                <View key={item.key} style={styles.legendItem}>
                  <View style={styles.legendRow}>
                    <View style={[styles.dot, { backgroundColor: item.color }]} />
                    <Text style={styles.caption}>{item.label}</Text>
                  </View>
                  <Text style={[type.caption, { color: colors.label, fontVariant: ['tabular-nums'], paddingLeft: 14 }]}>
                    {formatUsdFull(item.value)}
                  </Text>
                </View>
              ))}
            </View>
          </LiquidGlassSurface>
        )}

        <View style={styles.actions}>
          {[
            { label: 'Match', icon: 'options-outline' as const, onPress: () => { void hapticImpact('medium'); eligibility.openSheet(); } },
            { label: 'Saved', icon: 'bookmark-outline' as const, onPress: () => router.push('/vault') },
            { label: 'Feed', icon: 'chatbubbles-outline' as const, onPress: () => router.push('/feed') },
            { label: 'Invite', icon: 'person-add-outline' as const, onPress: () => router.push('/invite') },
          ].map((item) => (
            <Pressable
              key={item.label}
              onPress={item.onPress}
              style={({ pressed }) => [styles.action, pressed && { opacity: 0.72, transform: [{ scale: 0.98 }] }]}>
              <View style={styles.actionCircle}>
                <Ionicons name={item.icon} size={20} color={colors.label} />
              </View>
              <Text style={styles.actionLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.sheet}>
          <View style={styles.grabber} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search perks"
            placeholderTextColor={colors.placeholder}
            style={styles.search}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
            {CATEGORIES.map((item) => (
              <Chip key={item} label={item} active={category === item} onPress={() => setCategory(item)} />
            ))}
          </ScrollView>
          <View style={styles.sorts}>
            {SORTS.map((item) => (
              <Chip
                key={item}
                label={item === 'Zero-Equity' ? 'No equity' : item === 'Highest Value' ? 'Highest' : item === 'Free Tier' ? 'Free' : item}
                active={sort === item}
                onPress={() => setSort(item)}
              />
            ))}
          </View>
          {matched ? (
            <Pressable onPress={() => setShowAll((current) => !current)}>
              <Text style={[type.callout, { color: colors.label }]}>
                {showAll ? 'Showing all programs including VC-only' : 'Show all programs including VC-only'}
              </Text>
            </Pressable>
          ) : null}

          <View style={styles.list}>
            {showSkeleton
              ? [0, 1, 2].map((index) => <PerkCardSkeleton key={index} />)
              : visible.map((perk) => (
                  <PerkCard
                    key={perk.id}
                    perk={perk}
                    saved={Boolean(vault.getEntry(perk.id))}
                    onToggleSave={() => toggleSave(perk.id)}
                    reserveFab
                  />
                ))}
            {!showSkeleton && visible.length === 0 ? (
              <View style={{ gap: 8 }}>
                <Text style={styles.empty}>
                  {query.trim() ? `No perks match “${query.trim()}”` : 'No perks match that filter'}
                </Text>
                <Pressable
                  onPress={() => {
                    setQuery('');
                    setCategory('All');
                    setSort('Highest Value');
                  }}
                  style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.lg }}>
                  <Text style={[type.callout, { color: colors.accentText }]}>Clear filters</Text>
                </Pressable>
              </View>
            ) : null}
          </View>

          {ineligible.length > 0 ? (
            <View style={{ gap: spacing.md }}>
              <Text style={styles.section}>Not eligible yet</Text>
              <View style={styles.list}>
                {ineligible.map((perk) => (
                  <PerkCard
                    key={perk.id}
                    perk={perk}
                    saved={Boolean(vault.getEntry(perk.id))}
                    onToggleSave={() => toggleSave(perk.id)}
                    reserveFab
                  />
                ))}
              </View>
            </View>
          ) : null}
        </View>
      </Screen>
      <FloatingAiButton onPress={() => router.push('/concierge')} />
    </View>
  );
}
