import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { hapticImpact } from '@/lib/haptics';
import { useTabBarHidden } from '@/lib/keyboard';
import { useTheme } from '@/theme/ThemeContext';
import { chrome, tabBarReserved } from '@/theme/tokens';

export function FloatingAiButton({ onPress }: { onPress: () => void }) {
  const insets = useSafeAreaInsets();
  const hidden = useTabBarHidden();
  const { colors, scheme } = useTheme();
  const bottom = tabBarReserved(insets.bottom) + chrome.fabGap;

  if (hidden) return null;

  return (
    <View pointerEvents="box-none" style={[styles.dock, { bottom }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open AI Concierge"
        onPress={() => {
          void hapticImpact('light');
          onPress();
        }}
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: colors.primary,
            shadowColor: colors.shadow,
            borderColor: scheme === 'dark' ? 'rgba(16, 22, 26, 0.12)' : 'rgba(255, 255, 255, 0.18)',
          },
          pressed && styles.pressed,
        ]}>
        <Ionicons name="sparkles" size={24} color={colors.onPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    right: 20,
  },
  fab: {
    width: chrome.fabSize,
    height: chrome.fabSize,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    shadowOpacity: 1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
});
