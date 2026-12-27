import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
} from 'react-native';

import { LiquidGlassSurface } from '@/components/LiquidGlassSurface';
import { hapticImpact } from '@/lib/haptics';
import { useTheme } from '@/theme/ThemeContext';
import { type } from '@/theme/tokens';

export function DiscoverSearchBar({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (value: string) => void;
}) {
  const { colors } = useTheme();
  const inputRef = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [scale] = useState(() => new Animated.Value(1));
  const [glow] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let cancelled = false;
    let preferenceChanged = false;
    void AccessibilityInfo.isReduceMotionEnabled?.().then((enabled) => {
      if (!cancelled && !preferenceChanged) setReduceMotion(Boolean(enabled));
    });
    const subscription = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (enabled) => {
      preferenceChanged = true;
      setReduceMotion(Boolean(enabled));
    });
    return () => {
      cancelled = true;
      subscription?.remove?.();
    };
  }, []);

  function springTo(nextScale: number, nextGlow: number) {
    if (reduceMotion) {
      scale.setValue(1);
      glow.setValue(nextGlow > 0 ? 1 : 0);
      return;
    }
    Animated.spring(scale, {
      toValue: nextScale,
      damping: 18,
      stiffness: 280,
      mass: 0.7,
      useNativeDriver: true,
    }).start();
    Animated.spring(glow, {
      toValue: nextGlow,
      damping: 20,
      stiffness: 240,
      mass: 0.8,
      useNativeDriver: true,
    }).start();
  }

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        accessible={false}
        onPress={() => inputRef.current?.focus()}
        onPressIn={() => springTo(0.985, focused ? 1 : 0.45)}
        onPressOut={() => springTo(focused ? 1.012 : 1, focused ? 1 : 0)}>
        <LiquidGlassSurface
          radius={22}
          prominent
          interactive
          style={[
            styles.shell,
            focused && {
              borderColor: colors.accent,
            },
          ]}>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.glow,
              {
                borderColor: colors.accent,
                opacity: glow,
              },
            ]}
          />
          <View style={styles.row}>
            <Ionicons name="search-outline" size={18} color={focused ? colors.label : colors.secondaryLabel} />
            <TextInput
              ref={inputRef}
              value={value}
              onChangeText={onChangeText}
              placeholder="Search perks"
              placeholderTextColor={colors.secondaryLabel}
              accessibilityLabel="Search perks"
              returnKeyType="search"
              autoCorrect={false}
              autoCapitalize="none"
              onFocus={() => {
                setFocused(true);
                void hapticImpact('light');
                springTo(reduceMotion ? 1 : 1.012, 1);
              }}
              onBlur={() => {
                setFocused(false);
                springTo(1, 0);
              }}
              style={[
                styles.input,
                { color: colors.label },
                Platform.OS === 'web' ? ({ outlineStyle: 'none', outlineWidth: 0 } as object) : null,
              ]}
            />
            {value.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                hitSlop={8}
                onPress={() => {
                  void hapticImpact('light');
                  onChangeText('');
                  inputRef.current?.focus();
                }}
                style={styles.clear}>
                <View style={[styles.clearGlyph, { backgroundColor: colors.surfaceNested }]}>
                  <Ionicons name="close" size={14} color={colors.secondaryLabel} />
                </View>
              </Pressable>
            ) : null}
          </View>
        </LiquidGlassSurface>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shell: {
    minHeight: 44,
  },
  glow: {
    ...StyleSheet.absoluteFill,
    borderRadius: 22,
    borderWidth: 1.5,
  },
  row: {
    minHeight: 44,
    paddingLeft: 14,
    paddingRight: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    ...type.body,
    flex: 1,
    minHeight: 44,
    paddingVertical: 10,
    paddingHorizontal: 0,
  },
  clear: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearGlyph: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
