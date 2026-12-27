/* Gesture handlers and Animated values are read from refs during interaction, which the React compiler lint treats as render-time ref access. */
/* eslint-disable react-hooks/refs */
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LiquidGlassSurface } from '@/components/LiquidGlassSurface';
import { hapticImpact, hapticSelection } from '@/lib/haptics';
import { useTabBarHidden } from '@/lib/keyboard';
import { useTheme } from '@/theme/ThemeContext';
import { chrome, fonts } from '@/theme/tokens';

const LENS_INSET = 8;
const SPRING = { damping: 22, stiffness: 280, mass: 0.8, useNativeDriver: false } as const;

const ICONS: Record<string, { idle: keyof typeof Ionicons.glyphMap; active: keyof typeof Ionicons.glyphMap }> = {
  index: { idle: 'grid-outline', active: 'grid' },
  feed: { idle: 'newspaper-outline', active: 'newspaper' },
  vault: { idle: 'file-tray-outline', active: 'file-tray' },
  invite: { idle: 'people-outline', active: 'people' },
};

export function LiquidGlassTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const hidden = useTabBarHidden();
  const { colors, scheme } = useTheme();
  const [width, setWidth] = useState(0);
  const [preview, setPreview] = useState(state.index);
  const [interacting, setInteracting] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const dragged = useRef(false);
  const pointerCommitted = useRef(false);
  const startX = useRef(0);
  const widthRef = useRef(0);
  const previewRef = useRef(state.index);
  const [lensX] = useState(() => new Animated.Value(0));
  const [lift] = useState(() => new Animated.Value(0));
  const [stretch] = useState(() => new Animated.Value(0));
  const count = state.routes.length;
  const shown = interacting ? preview : state.index;

  useEffect(() => {
    let cancelled = false;
    let preferenceChanged = false;
    void AccessibilityInfo.isReduceMotionEnabled?.().then((value) => {
      if (!cancelled && !preferenceChanged) setReduceMotion(Boolean(value));
    });
    const subscription = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (value) => {
      preferenceChanged = true;
      setReduceMotion(Boolean(value));
    });
    return () => {
      cancelled = true;
      subscription?.remove?.();
    };
  }, []);

  useEffect(() => {
    previewRef.current = state.index;
    if (widthRef.current <= 0 || interacting) return;
    const center = (widthRef.current / count) * state.index + widthRef.current / count / 2;
    if (reduceMotion) {
      lensX.setValue(center);
      return;
    }
    Animated.spring(lensX, { toValue: center, ...SPRING }).start();
  }, [count, interacting, lensX, reduceMotion, state.index]);

  function centerFor(index: number) {
    const slot = widthRef.current / count;
    return slot * index + slot / 2;
  }

  function springLens(toValue: number) {
    if (reduceMotion) {
      lensX.setValue(toValue);
      return;
    }
    Animated.spring(lensX, { toValue, ...SPRING }).start();
  }

  function commit(index: number, withHaptic: boolean) {
    const route = state.routes[index];
    if (!route) return;
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (index !== state.index && !event.defaultPrevented) navigateToTab(route.key);
    if (withHaptic && index !== state.index) void hapticImpact('light');
  }

  function indexForX(x: number) {
    const slot = widthRef.current / count;
    if (slot <= 0) return 0;
    return Math.max(0, Math.min(count - 1, Math.floor(x / slot)));
  }

  function begin(x: number) {
    dragged.current = false;
    pointerCommitted.current = false;
    startX.current = x;
    setInteracting(true);
    const next = indexForX(x);
    previewRef.current = next;
    setPreview(next);
    springLens(centerFor(next));
    Animated.timing(lift, {
      toValue: 1,
      duration: reduceMotion ? 0 : 140,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
    void hapticImpact('light');
  }

  function move(x: number) {
    const delta = x - startX.current;
    if (Math.abs(delta) > 8) dragged.current = true;
    if (!dragged.current) return;
    const slot = widthRef.current / count;
    const half = slot / 2;
    lensX.setValue(Math.max(half, Math.min(widthRef.current - half, x)));
    if (!reduceMotion) {
      stretch.setValue(Math.max(-1, Math.min(1, delta / Math.max(slot, 1))));
    }
    const next = indexForX(x);
    if (next !== previewRef.current) {
      previewRef.current = next;
      setPreview(next);
      void hapticSelection();
    }
  }

  function settle() {
    Animated.timing(lift, {
      toValue: 0,
      duration: reduceMotion ? 0 : 160,
      useNativeDriver: false,
    }).start();
    Animated.timing(stretch, {
      toValue: 0,
      duration: reduceMotion ? 0 : 160,
      useNativeDriver: false,
    }).start();
    setInteracting(false);
  }

  function end(x: number) {
    const next = indexForX(x);
    springLens(centerFor(next));
    settle();
    setPreview(next);
    pointerCommitted.current = true;
    commit(next, false);
    setTimeout(() => {
      pointerCommitted.current = false;
    }, 80);
  }

  function cancel() {
    springLens(centerFor(state.index));
    lift.setValue(0);
    stretch.setValue(0);
    setPreview(state.index);
    setInteracting(false);
    pointerCommitted.current = false;
  }

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .runOnJS(true)
        .onBegin((event) => begin(event.x))
        .onUpdate((event) => move(event.x))
        .onEnd((event) => end(event.x))
        .onFinalize((_event, success) => {
          if (!success) cancel();
        }),
    // Gesture callbacks close over the latest layout and navigation handlers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [count, reduceMotion, state.index],
  );

  if (hidden) return null;

  const bottom = Math.max(insets.bottom, 10);
  const slot = width > 0 ? width / count : 0;
  const lensWidth = Math.max(0, slot - LENS_INSET * 2);
  const lensFill = scheme === 'dark' ? 'rgba(255, 255, 255, 0.16)' : colors.lensFill;

  return (
    <View pointerEvents="box-none" style={[styles.dock, { bottom, paddingHorizontal: 16 }]}>
      <GestureDetector gesture={pan}>
        <View
          onLayout={(event) => {
            const next = event.nativeEvent.layout.width;
            widthRef.current = next;
            setWidth(next);
            lensX.setValue((next / count) * state.index + next / count / 2);
          }}
          style={[styles.bar, Platform.OS === 'web' ? ({ touchAction: 'none' } as object) : null]}>
          <LiquidGlassSurface radius={32} style={styles.glass} interactive prominent>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.lens,
                {
                  backgroundColor: lensFill,
                  borderColor: colors.glassRim,
                  width: lensWidth,
                  height: 48,
                  borderRadius: 24,
                  transform: [
                    { translateX: Animated.subtract(lensX, lensWidth / 2) },
                    {
                      scaleX: Animated.add(
                        lift.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, reduceMotion ? 1 : 1.08],
                        }),
                        stretch.interpolate({
                          inputRange: [-1, 0, 1],
                          outputRange: reduceMotion ? [0, 0, 0] : [0.08, 0, 0.08],
                        }),
                      ),
                    },
                    {
                      scaleY: lift.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, reduceMotion ? 1 : 1.04],
                      }),
                    },
                  ],
                },
              ]}
            />
            <View style={styles.row}>
              {state.routes.map((route, index) => {
                const selected = shown === index;
                const label = String(descriptors[route.key]?.options.title ?? route.name);
                const icons = ICONS[route.name] ?? ICONS.index;
                return (
                  <Pressable
                    key={route.key}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: state.index === index }}
                    accessibilityLabel={label}
                    onPress={() => {
                      if (pointerCommitted.current) {
                        pointerCommitted.current = false;
                        return;
                      }
                      commit(index, true);
                    }}
                    onAccessibilityTap={() => commit(index, true)}
                    style={styles.item}>
                    <Ionicons
                      name={selected ? icons.active : icons.idle}
                      size={24}
                      color={selected ? colors.label : colors.secondaryLabel}
                    />
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={10 / 11}
                      style={[
                        styles.label,
                        {
                          color: selected ? colors.label : colors.secondaryLabel,
                          fontFamily: selected ? fonts.sansSemibold : fonts.sansMedium,
                        },
                      ]}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </LiquidGlassSurface>
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  bar: {
    height: chrome.tabBarHeight,
  },
  glass: {
    flex: 1,
    height: chrome.tabBarHeight,
  },
  lens: {
    position: 'absolute',
    top: LENS_INSET,
    left: 0,
    borderWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  item: {
    flex: 1,
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 2,
    paddingTop: 1,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.22,
    textAlign: 'center',
  },
});
