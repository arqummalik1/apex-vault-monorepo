/* Gesture handlers and Animated values are read from refs during interaction, which the React compiler lint treats as render-time ref access. */
/* eslint-disable react-hooks/refs */
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LiquidGlassSurface } from '@/components/LiquidGlassSurface';
import { hapticImpact, hapticSelection } from '@/lib/haptics';
import { useTabBarHidden } from '@/lib/keyboard';
import { useTheme } from '@/theme/ThemeContext';
import { chrome, fonts, layout } from '@/theme/tokens';

const LENS_INSET = 8;
const SLIDE_THRESHOLD = 10;

function subscribeMounted() {
  return () => {};
}

function TabIcon({
  name,
  color,
}: {
  name: keyof typeof Ionicons.glyphMap;
  color: string;
}) {
  // Ionicons renders an empty Text until its font loads. useSyncExternalStore
  // keeps the server snapshot on the hydration pass, then swaps in the icon.
  const ready = useSyncExternalStore(subscribeMounted, () => true, () => false);
  if (!ready) return <Text />;
  return <Ionicons name={name} size={24} color={color} />;
}

const ICONS: Record<string, { idle: keyof typeof Ionicons.glyphMap; active: keyof typeof Ionicons.glyphMap }> = {
  index: { idle: 'grid-outline', active: 'grid' },
  feed: { idle: 'newspaper-outline', active: 'newspaper' },
  vault: { idle: 'file-tray-outline', active: 'file-tray' },
  invite: { idle: 'people-outline', active: 'people' },
};

export function LiquidGlassTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const hidden = useTabBarHidden();
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const [preview, setPreview] = useState(state.index);
  const [interacting, setInteracting] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const tickedTabs = useRef(new Set<number>());
  const sliding = useRef(false);
  const startX = useRef(0);
  const lastHoveredIndex = useRef(state.index);
  const pointerCommitted = useRef(false);
  const widthRef = useRef(0);
  const previewRef = useRef(state.index);
  const [lensX] = useState(() => new Animated.Value(0));
  const [lift] = useState(() => new Animated.Value(0));
  const count = state.routes.length;
  const shown = interacting ? preview : state.index;

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled?.().then((value) => setReduceMotion(Boolean(value)));
  }, []);

  useEffect(() => {
    previewRef.current = state.index;
    if (widthRef.current <= 0 || interacting) return;
    const center = (widthRef.current / count) * state.index + widthRef.current / count / 2;
    if (reduceMotion) {
      lensX.setValue(center);
      return;
    }
    Animated.spring(lensX, {
      toValue: center,
      damping: 22,
      stiffness: 280,
      mass: 0.8,
      useNativeDriver: false,
    }).start();
  }, [count, interacting, lensX, reduceMotion, state.index]);

  function hapticTick() {
    void hapticSelection();
  }

  function commit(index: number) {
    const route = state.routes[index];
    if (!route) return;
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (index !== state.index && !event.defaultPrevented) navigateToTab(route.key);
    const skipCommitHaptic = tickedTabs.current.has(index);
    tickedTabs.current.clear();
    if (index !== state.index && !skipCommitHaptic) void hapticImpact('light');
  }

  function indexForX(x: number) {
    const slot = widthRef.current / count;
    if (slot <= 0) return 0;
    return Math.max(0, Math.min(count - 1, Math.floor(x / slot)));
  }

  function begin(x: number) {
    tickedTabs.current.clear();
    sliding.current = false;
    startX.current = x;
    pointerCommitted.current = false;
    setInteracting(true);
    const next = indexForX(x);
    lastHoveredIndex.current = next;
    previewRef.current = next;
    setPreview(next);
    lensX.setValue(x);
    Animated.timing(lift, {
      toValue: 1,
      duration: reduceMotion ? 0 : 140,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }

  function move(x: number) {
    const slot = widthRef.current / count;
    const half = slot / 2;
    lensX.setValue(Math.max(half, Math.min(widthRef.current - half, x)));
    if (!sliding.current && Math.abs(x - startX.current) >= SLIDE_THRESHOLD) {
      sliding.current = true;
      lastHoveredIndex.current = indexForX(startX.current);
    }
    if (!sliding.current) return;
    const next = indexForX(x);
    if (next !== lastHoveredIndex.current) {
      lastHoveredIndex.current = next;
      previewRef.current = next;
      setPreview(next);
      tickedTabs.current.add(next);
      hapticTick();
    }
  }

  function end(x: number) {
    const next = indexForX(x);
    const slot = widthRef.current / count;
    const center = slot * next + slot / 2;
    if (reduceMotion) lensX.setValue(center);
    else {
      Animated.spring(lensX, {
        toValue: center,
        damping: 22,
        stiffness: 280,
        mass: 0.8,
        useNativeDriver: false,
      }).start();
    }
    Animated.timing(lift, {
      toValue: 0,
      duration: reduceMotion ? 0 : 160,
      useNativeDriver: false,
    }).start();
    setPreview(next);
    setInteracting(false);
    pointerCommitted.current = true;
    commit(next);
  }

  function cancel() {
    const slot = widthRef.current / count;
    const center = slot * state.index + slot / 2;
    lensX.setValue(center);
    lift.setValue(0);
    setPreview(state.index);
    setInteracting(false);
    tickedTabs.current.clear();
    sliding.current = false;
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
          style={[
            styles.bar,
            Platform.OS === 'web' ? ({ touchAction: 'none', userSelect: 'none' } as object) : null,
          ]}>
          <LiquidGlassSurface radius={32} style={styles.glass} interactive>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.lens,
                {
                  backgroundColor: colors.lensFill,
                  width: lensWidth,
                  height: 48,
                  borderRadius: 24,
                  transform: [
                    { translateX: Animated.subtract(lensX, lensWidth / 2) },
                    {
                      scale: lift.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, reduceMotion ? 1 : 1.06],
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
                      commit(index);
                    }}
                    onAccessibilityTap={() => commit(index)}
                    style={styles.item}>
                    <TabIcon
                      name={selected ? icons.active : icons.idle}
                      color={selected ? colors.label : colors.inkMuted}
                    />
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={10 / 11}
                      style={[
                        styles.label,
                        {
                          color: selected ? colors.label : colors.inkMuted,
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
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    maxWidth: layout.tabletMaxContent,
    alignSelf: 'center',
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
