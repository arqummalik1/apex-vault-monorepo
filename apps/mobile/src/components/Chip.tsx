import { Pressable, Text } from 'react-native';

import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { radii, type } from '@/theme/tokens';

function makeStyles(colors: Palette) {
  return {
    chip: {
      height: 36,
      minHeight: 36,
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
      borderRadius: radii.pill,
      paddingHorizontal: 12,
      backgroundColor: colors.surfaceRaised,
      borderWidth: 1,
      borderColor: colors.separator,
    },
    chipOn: {
      backgroundColor: colors.label,
      borderColor: colors.label,
    },
    label: {
      ...type.callout,
      color: colors.secondaryLabel,
    },
    labelOn: {
      color: colors.onPrimary,
    },
  };
}

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [styles.chip, active && styles.chipOn, pressed && { opacity: 0.8, transform: [{ scale: 0.98 }] }]}>
      <Text style={[styles.label, active && styles.labelOn]}>{label}</Text>
    </Pressable>
  );
}
