import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { brandFor } from '@/data/brands';
import { useTheme } from '@/theme/ThemeContext';
import { membership } from '@/theme/palettes';
import { fonts } from '@/theme/tokens';

const SIZES = {
  compact: { tile: 40, radius: 12, mark: 22, monogram: 14 },
  card: { tile: 44, radius: 14, mark: 24, monogram: 15 },
  feed: { tile: 56, radius: 16, mark: 28, monogram: 16 },
  detail: { tile: 56, radius: 16, mark: 32, monogram: 18 },
  badge: { tile: 32, radius: 10, mark: 18, monogram: 11 },
} as const;

export function BrandIcon({
  provider,
  size = 'card',
  variant = 'theme',
}: {
  provider: string;
  size?: keyof typeof SIZES;
  variant?: 'theme' | 'membership';
}) {
  const { scheme, colors } = useTheme();
  const spec = brandFor(provider);
  const metrics = SIZES[size];
  const showMark = Boolean(spec.mark?.length);
  const onCard = variant === 'membership';
  const monogram = spec.monogram.length > 2 ? spec.monogram.slice(0, 1) : spec.monogram;

  const tile = onCard ? membership.badgeTile : spec.tile[scheme];
  const glyph = onCard ? (spec.color ? spec.glyph.dark : membership.text) : spec.glyph[scheme];
  const ring = onCard ? membership.badgeRing : colors.glassHairline;

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={{
        width: metrics.tile,
        height: metrics.tile,
        borderRadius: metrics.radius,
        borderCurve: 'continuous',
        backgroundColor: tile,
        borderWidth: 1,
        borderColor: ring,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}>
      {showMark ? (
        <Svg width={metrics.mark} height={metrics.mark} viewBox="0 0 24 24">
          {spec.mark?.map((d, index) => <Path key={`${provider}-${index}`} d={d} fill={glyph} />)}
        </Svg>
      ) : (
        <Text
          style={{
            color: glyph,
            fontFamily: fonts.sansSemibold,
            fontSize: metrics.monogram,
            lineHeight: metrics.monogram + 2,
            letterSpacing: spec.monogram.length > 2 ? -0.4 : 0,
          }}>
          {monogram}
        </Text>
      )}
    </View>
  );
}
