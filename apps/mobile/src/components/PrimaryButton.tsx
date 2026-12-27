import { Pressable, Text } from 'react-native';

import { hapticImpact } from '@/lib/haptics';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { radii, type } from '@/theme/tokens';

function makeStyles(colors: Palette) {
  return {
    base: {
      minHeight: 52,
      borderRadius: radii.pill,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      paddingHorizontal: 16,
    },
    primary: {
      backgroundColor: colors.primary,
    },
    ghost: {
      backgroundColor: colors.surfaceRaised,
      borderWidth: 1,
      borderColor: colors.separator,
    },
    pressed: {
      opacity: 0.84,
      transform: [{ scale: 0.98 }],
    },
    label: {
      ...type.button,
      color: colors.onPrimary,
    },
    ghostLabel: {
      color: colors.label,
    },
  };
}

export function PrimaryButton({
  label,
  onPress,
  tone = 'primary',
}: {
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'ghost';
}) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable
      onPress={() => {
        void hapticImpact('light');
        onPress();
      }}
      style={({ pressed }) => [styles.base, tone === 'primary' ? styles.primary : styles.ghost, pressed && styles.pressed]}>
      <Text style={[styles.label, tone === 'ghost' && styles.ghostLabel]}>{label}</Text>
    </Pressable>
  );
}
