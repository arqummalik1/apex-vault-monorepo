import { LinearGradient } from 'expo-linear-gradient';
import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { BrandIcon } from '@/components/BrandIcon';
import { ApexMark } from '@/components/illustrations';
import { formatUsdFull } from '@/lib/format';
import { membership } from '@/theme/palettes';
import { type } from '@/theme/tokens';

const VISIBLE_BADGES = 5;

export function MembershipCard({
  valueUsd,
  programs,
  tierLabel,
}: {
  valueUsd: number;
  programs: string[];
  tierLabel?: string;
}) {
  const visible = programs.slice(0, VISIBLE_BADGES);
  const overflow = Math.max(0, programs.length - VISIBLE_BADGES);

  return (
    <View
      style={{
        borderRadius: 24,
        overflow: 'hidden',
        backgroundColor: membership.fill,
        minHeight: 188,
        borderWidth: 1,
        borderColor: membership.rim,
      }}>
      <LinearGradient colors={[membership.raised, membership.fill]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }}>
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, backgroundColor: membership.rim }} />
        <Svg pointerEvents="none" width="100%" height={188} viewBox="0 0 320 188" style={{ position: 'absolute' }}>
          <Path d="M-20 48 H340 M-20 96 H340 M-20 144 H340" stroke={membership.line} strokeWidth={1} />
          <Path d="M56 -10 V200 M128 -10 V200 M200 -10 V200 M272 -10 V200" stroke={membership.line} strokeWidth={1} />
          <Path d="M-10 188 L188 -10 M48 198 L248 -10 M128 198 L328 -10" stroke="rgba(255,255,255,0.045)" strokeWidth={1} />
        </Svg>
        <View style={{ padding: 20, gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <ApexMark color={membership.text} />
              <Text style={[type.wordmark, { color: membership.text }]}>Apex Vault</Text>
            </View>
            {tierLabel ? (
              <View style={{ paddingHorizontal: 10, height: 24, borderRadius: 999, backgroundColor: membership.pill, justifyContent: 'center' }}>
                <Text style={[type.caption, { color: membership.text }]}>{tierLabel}</Text>
              </View>
            ) : null}
          </View>
          <Text style={[type.heroValue, { color: membership.text, fontSize: 32, lineHeight: 38 }]}>{formatUsdFull(valueUsd)}</Text>
          <View style={{ width: 28, height: 3, borderRadius: 2, backgroundColor: membership.rim }} />
          <Text style={[type.caption, { color: membership.textMuted }]}>Unlocked credit value</Text>
          <View
            accessible
            accessibilityLabel={`Unlocked programs: ${programs.join(', ')}`}
            style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, minHeight: 32 }}>
            {visible.map((program, index) => (
              <View key={program} style={{ marginLeft: index === 0 ? 0 : -6, zIndex: index + 1 }}>
                <BrandIcon provider={program} size="badge" variant="membership" />
              </View>
            ))}
            {overflow > 0 ? (
              <View
                style={{
                  marginLeft: -6,
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: membership.badgeTile,
                  borderWidth: 1,
                  borderColor: membership.badgeRing,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Text style={[type.caption, { color: membership.text }]}>+{overflow}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}
