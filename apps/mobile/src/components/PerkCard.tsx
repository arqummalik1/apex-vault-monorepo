import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';

import { BrandIcon } from '@/components/BrandIcon';
import { useEligibility } from '@/context/EligibilityContext';
import { evaluatePerk } from '@/lib/eligibility';
import { formatUsdFull } from '@/lib/format';
import { useTheme } from '@/theme/ThemeContext';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { radii, spacing, type } from '@/theme/tokens';
import type { Perk } from '@/types/perk';

function perkSubtitle(provider: string, title: string) {
  const prefix = provider.trim();
  if (title.toLowerCase().startsWith(prefix.toLowerCase())) {
    const rest = title.slice(prefix.length).replace(/^[\s:·–—-]+/, '');
    return rest || title;
  }
  return title;
}

function makeStyles(colors: Palette) {
  return {
    row: {
      backgroundColor: colors.surface,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      minHeight: 84,
      borderRadius: radii.md,
    },
    grouped: {
      borderRadius: 0,
    },
    card: {
      borderRadius: radii.md,
    },
    last: {
      borderBottomLeftRadius: radii.md,
      borderBottomRightRadius: radii.md,
    },
    first: {
      borderTopLeftRadius: radii.md,
      borderTopRightRadius: radii.md,
    },
    separator: {
      borderBottomWidth: 1,
      borderBottomColor: colors.separator,
    },
    main: {
      flex: 1,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
    },
    copy: {
      flex: 1,
      minWidth: 0,
      gap: 4,
    },
    provider: {
      ...type.headline,
      color: colors.label,
    },
    title: {
      ...type.callout,
      color: colors.secondaryLabel,
    },
    tag: {
      alignSelf: 'flex-start' as const,
      height: 20,
      paddingHorizontal: 8,
      borderRadius: radii.pill,
      backgroundColor: colors.skySoft,
      justifyContent: 'center' as const,
    },
    tagLabel: {
      ...type.micro,
      color: colors.secondaryLabel,
    },
    cueRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.accent,
    },
    cue: {
      ...type.caption,
      color: colors.secondaryLabel,
    },
    pill: {
      height: 28,
      paddingHorizontal: 10,
      borderRadius: radii.pill,
      backgroundColor: colors.valuePillBg,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    trailing: {
      alignItems: 'flex-end' as const,
      justifyContent: 'center' as const,
      gap: 2,
    },
    value: {
      ...type.value,
      color: colors.valuePillText,
    },
    save: {
      width: 44,
      height: 44,
      borderRadius: radii.pill,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    saveOn: {
      backgroundColor: colors.savedTint,
    },
    reserveFab: {
      paddingRight: 76,
    },
    skeletonTile: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: colors.brandTileNeutral,
    },
    skeletonLine: {
      height: 12,
      borderRadius: radii.sm,
      backgroundColor: colors.surfaceNested,
    },
  };
}

export function PerkCard({
  perk,
  saved,
  onToggleSave,
  grouped = false,
  first = false,
  last = false,
  reserveFab = false,
}: {
  perk: Perk;
  saved: boolean;
  onToggleSave: () => void;
  compact?: boolean;
  embedded?: boolean;
  grouped?: boolean;
  first?: boolean;
  last?: boolean;
  reserveFab?: boolean;
}) {
  const eligibility = useEligibility();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const styles = useThemedStyles(makeStyles);
  const match = eligibility.profile.completed ? evaluatePerk(perk, eligibility.profile) : null;
  const amount = match ? match.valueUsd : perk.valueUsd;
  const subtitle = perkSubtitle(perk.provider, perk.title);

  return (
    <View
      style={[
        styles.row,
        grouped ? styles.grouped : styles.card,
        grouped && first && styles.first,
        grouped && last && styles.last,
        grouped && !last && styles.separator,
        reserveFab && width >= 360 && styles.reserveFab,
      ]}>
      <Link href={`/perk/${perk.id}`} asChild>
        <Pressable style={styles.main} accessibilityRole="link" accessibilityLabel={`${perk.provider}, ${perk.title}`}>
          <BrandIcon provider={perk.provider} />
          <View style={styles.copy}>
            <Text style={styles.provider} numberOfLines={1}>
              {perk.provider}
            </Text>
            <Text style={styles.title} numberOfLines={2}>
              {subtitle}
            </Text>
            {match ? (
              <View style={styles.cueRow}>
                <View style={styles.dot} />
                <Text style={styles.cue} numberOfLines={1}>
                  {match.qualifiesToday ? 'Match' : 'Check'}
                </Text>
              </View>
            ) : (
              <View style={styles.tag}>
                <Text style={styles.tagLabel}>{perk.category}</Text>
              </View>
            )}
          </View>
        </Pressable>
      </Link>
      <View style={styles.trailing}>
        <View style={styles.pill}>
          <Text style={styles.value}>{amount > 0 ? formatUsdFull(amount) : 'Free'}</Text>
        </View>
        <Pressable
          onPress={onToggleSave}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={saved ? `Remove ${perk.provider} from vault` : `Save ${perk.provider}`}
          accessibilityState={{ selected: saved }}
          style={({ pressed }) => [styles.save, saved && styles.saveOn, pressed && { opacity: 0.72 }]}>
          <Ionicons
            name={saved ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={saved ? colors.savedGlyph : colors.secondaryLabel}
          />
        </Pressable>
      </View>
    </View>
  );
}

export function PerkCardSkeleton({
  grouped = false,
  first = false,
  last = false,
}: {
  grouped?: boolean;
  first?: boolean;
  last?: boolean;
}) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View
      style={[
        styles.row,
        grouped ? styles.grouped : styles.card,
        grouped && first && styles.first,
        grouped && last && styles.last,
        grouped && !last && styles.separator,
      ]}>
      <View style={styles.skeletonTile} />
      <View style={[styles.copy, { gap: spacing.sm }]}>
        <View style={[styles.skeletonLine, { width: '46%' }]} />
        <View style={[styles.skeletonLine, { width: '72%' }]} />
      </View>
      <View style={[styles.pill, { width: 64 }]} />
    </View>
  );
}
