import { Pressable, Text } from 'react-native';

import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { radii, type } from '@/theme/tokens';

function makeStyles(colors: Palette) {
  return {
    chip: {
      minHeight: 36,
      justifyContent: 'center' as const,
      borderRadius: radii.pill,
      paddingHorizontal: 14,
      backgroundColor: colors.surfaceRaised,
    },
    chipOn: {
      backgroundColor: colors.label,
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
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipOn]}>
      <Text style={[styles.label, active && styles.labelOn]}>{label}</Text>
    </Pressable>
  );
}
