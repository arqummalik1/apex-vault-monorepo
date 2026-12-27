import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { ProgressRing } from '@/components/charts';
import { BrandIcon } from '@/components/BrandIcon';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { useCatalog, useVault } from '@/context/AppProviders';
import { useEligibility } from '@/context/EligibilityContext';
import { PERKS } from '@/data/perks';
import { evaluatePerk } from '@/lib/eligibility';
import { formatUsdFull } from '@/lib/format';
import { hapticImpact, hapticSuccess } from '@/lib/haptics';
import { goBackOrHome } from '@/lib/navigation';
import { useTheme } from '@/theme/ThemeContext';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { type } from '@/theme/tokens';

export async function generateStaticParams(): Promise<Record<string, string>[]> {
  return PERKS.map((perk) => ({ id: perk.id }));
}

function makeStyles(colors: Palette) {
  return {
    back: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.surface,
    },
    banner: {
      minHeight: 168,
      borderRadius: 28,
      padding: 20,
      gap: 10,
      backgroundColor: colors.bgSky,
      overflow: 'hidden' as const,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 24,
      padding: 20,
      gap: 12,
    },
    row: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 10,
      minHeight: 44,
    },
    chip: {
      height: 32,
      paddingHorizontal: 12,
      borderRadius: 999,
      backgroundColor: colors.accentSoft,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      alignSelf: 'flex-start' as const,
    },
    rail: {
      width: 2,
      backgroundColor: colors.chartTrack,
      position: 'absolute' as const,
      left: 11,
      top: 22,
      bottom: 22,
    },
    node: {
      width: 24,
      height: 24,
      borderRadius: 12,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
  };
}

export default function PerkDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getPerk } = useCatalog();
  const vault = useVault();
  const eligibility = useEligibility();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const perk = getPerk(id ?? '');

  if (!perk) {
    return (
      <Screen tabbed={false}>
        <Text style={[type.detailTitle, { color: colors.label }]}>Perk not found</Text>
        <PrimaryButton label="Back to Discover" onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  const saved = Boolean(vault.getEntry(perk.id));
  const match = eligibility.profile.completed ? evaluatePerk(perk, eligibility.profile) : null;
  const checked = eligibility.checks[perk.id] ?? {};
  const met = match ? match.checks.filter((item) => item.ok).length : 0;
  const total = match ? match.checks.length : 0;
  const score = match && total > 0 ? met / total : 0;
  const doneCount = perk.claimSteps.filter((_, index) => checked[index]).length;

  return (
    <Screen tabbed={false}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Pressable onPress={goBackOrHome} style={styles.back} accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={22} color={colors.label} />
        </Pressable>
        <Pressable
          onPress={() => {
            if (saved) {
              void vault.removePerk(perk.id);
              void hapticImpact('light');
            } else {
              void vault.savePerk(perk.id);
              void hapticSuccess();
            }
          }}
          style={styles.back}
          accessibilityLabel={saved ? 'Remove from vault' : 'Save to vault'}>
          <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={20} color={saved ? colors.accent : colors.label} />
        </Pressable>
      </View>

      <View style={styles.banner}>
        <Svg pointerEvents="none" width="100%" height={168} viewBox="0 0 320 168" style={{ position: 'absolute', right: 0, top: 0, opacity: 0.18 }}>
          <Circle cx="260" cy="36" r="54" fill="none" stroke={colors.label} strokeWidth={1.7} />
          <Circle cx="260" cy="36" r="34" fill="none" stroke={colors.label} strokeWidth={1.7} />
          <Path d="M180 140 H320 M200 120 H320 M220 100 H320" stroke={colors.label} strokeWidth={1.7} />
        </Svg>
        <BrandIcon provider={perk.provider} size="detail" />
        <Text style={[type.label, { color: colors.secondaryLabel }]}>{perk.provider}</Text>
        <Text style={[type.detailTitle, { color: colors.label }]} numberOfLines={2}>
          {perk.title}
        </Text>
        <View style={styles.chip}>
          <Text style={[type.value, { color: colors.accentText }]}>
            {match ? match.valueLabel : perk.valueUsd > 0 ? formatUsdFull(perk.valueUsd) : 'Free'}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <ProgressRing
            size={112}
            stroke={10}
            progress={match ? score : 0}
            label={match ? `${Math.round(score * 100)}%` : '—'}
          />
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={[type.headline, { color: colors.label }]}>
              {match ? (match.qualifiesToday ? 'Match' : 'Check') : 'Unknown'}
            </Text>
            {!match ? (
              <PrimaryButton tone="ghost" label="Match my perks" onPress={eligibility.openSheet} />
            ) : (
              match.checks.slice(0, 3).map((item) => (
                <View key={item.label} style={styles.row}>
                  <Ionicons
                    name={item.ok ? 'checkmark-circle' : 'close-circle'}
                    size={20}
                    color={item.ok ? colors.success : colors.danger}
                  />
                  <Text style={[type.caption, { color: colors.label, flex: 1 }]}>{item.label}</Text>
                </View>
              ))
            )}
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={[type.headline, { color: colors.label }]}>Claim timeline</Text>
        <View>
          <View style={styles.rail} />
          {perk.claimSteps.map((step, index) => {
            const done = Boolean(checked[index]);
            const current = !done && doneCount === index;
            return (
              <Pressable
                key={step}
                onPress={() => {
                  void eligibility.toggleCheck(perk.id, index);
                  if (!done) void hapticSuccess();
                }}
                style={[styles.row, { alignItems: 'flex-start', paddingVertical: 10, minHeight: 44 }]}>
                <View
                  style={[
                    styles.node,
                    {
                      backgroundColor: done ? colors.accent : current ? colors.surface : colors.chartTrack,
                      borderWidth: done ? 0 : 2,
                      borderColor: current ? colors.accent : colors.chartTrack,
                    },
                  ]}>
                  {done ? <Ionicons name="checkmark" size={14} color={colors.onAccent} /> : null}
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[type.callout, { color: colors.label }]}>
                    {['Check eligibility', 'Open the offer', 'Apply the code or complete signup', 'Confirm the credit'][index] ??
                      `Step ${index + 1}`}
                  </Text>
                  <Text style={[type.caption, { color: colors.secondaryLabel }]}>{step}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <PrimaryButton label="Open offer" onPress={() => void WebBrowser.openBrowserAsync(perk.officialUrl)} />
      <PrimaryButton
        tone="ghost"
        label="Ask AI about this perk"
        onPress={() =>
          router.push({
            pathname: '/concierge',
            params: {
              q: `Stuck or don't qualify for ${perk.provider} ${perk.title}. Explain eligibility with zero false claims, recommend alternatives I can use today, and draft application answers.`,
              perkId: perk.id,
            },
          })
        }
      />
    </Screen>
  );
}
