import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type LayoutRectangle,
  type ViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LiquidGlassSurface } from '@/components/LiquidGlassSurface';
import { hapticImpact } from '@/lib/haptics';
import { useKeyboardHeight } from '@/lib/keyboard';
import { useTheme } from '@/theme/ThemeContext';
import { tabBarReserved, type } from '@/theme/tokens';

export type FilterPopUpOption<T extends string> = {
  value: T;
  label: string;
};

type Anchor = Pick<LayoutRectangle, 'x' | 'y' | 'width' | 'height'>;

const MENU_GAP = 6;
const SCREEN_PAD = 12;
const ROW_HEIGHT = 44;

export function FilterPopUp<T extends string>({
  value,
  defaultValue,
  options,
  displayLabel,
  leadingIcon,
  accessibilityLabel,
  align = 'left',
  resetLabel = 'Reset',
  open: openProp,
  onOpenChange,
  onChange,
  onReset,
}: {
  value: T;
  defaultValue: T;
  options: FilterPopUpOption<T>[];
  displayLabel: string;
  leadingIcon?: keyof typeof Ionicons.glyphMap;
  accessibilityLabel: string;
  align?: 'left' | 'right';
  resetLabel?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onChange: (value: T) => void;
  onReset?: () => void;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const bottomClearance = Math.max(tabBarReserved(insets.bottom) + 8, keyboardHeight + 8);
  const triggerRef = useRef<ViewInstance>(null);
  const firstOptionRef = useRef<ViewInstance>(null);
  const openRequest = useRef(0);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const open = openProp ?? uncontrolledOpen;
  const active = value !== defaultValue;
  const showReset = Boolean(onReset) && active;

  function setOpen(next: boolean) {
    if (openProp === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  function close() {
    openRequest.current += 1;
    setOpen(false);
    triggerRef.current?.focus?.();
  }

  function measureAnchor() {
    triggerRef.current?.measureInWindow((x, y, width, height) => {
      setAnchor({ x, y, width, height });
    });
  }

  function openMenu() {
    void hapticImpact('light');
    Keyboard.dismiss();
    const request = ++openRequest.current;
    triggerRef.current?.measureInWindow((x, y, width, height) => {
      if (request !== openRequest.current) return;
      setAnchor({ x, y, width, height });
      setOpen(true);
    });
  }

  useEffect(() => {
    if (!open) return;
    measureAnchor();
    const focusTimer = setTimeout(() => firstOptionRef.current?.focus?.(), 40);
    return () => clearTimeout(focusTimer);
  }, [open, windowWidth, windowHeight]);

  useEffect(() => {
    if (!open || Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // close reads the latest trigger ref and open setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const visibleHeight = Math.max(0, windowHeight - keyboardHeight);
  const menuWidth = Math.min(Math.max(anchor?.width ?? 180, 196), windowWidth - SCREEN_PAD * 2);
  const estimatedHeight = (options.length + (showReset ? 1 : 0)) * ROW_HEIGHT + 16;
  const menuHeight = Math.min(estimatedHeight, visibleHeight - SCREEN_PAD - bottomClearance);

  let menuLeft = SCREEN_PAD;
  let menuTop = SCREEN_PAD;
  if (anchor) {
    menuLeft = align === 'right' ? anchor.x + anchor.width - menuWidth : anchor.x;
    menuLeft = Math.max(SCREEN_PAD, Math.min(menuLeft, windowWidth - menuWidth - SCREEN_PAD));
    const below = anchor.y + anchor.height + MENU_GAP;
    const above = anchor.y - MENU_GAP - menuHeight;
    menuTop =
      below + menuHeight <= visibleHeight - bottomClearance ? below : Math.max(SCREEN_PAD, above);
  }

  return (
    <View ref={triggerRef} collapsable={false} style={styles.flex}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ expanded: open }}
        accessibilityHint="Opens a list of options"
        onPress={() => (open ? close() : openMenu())}
        style={({ pressed }) => [
          styles.pill,
          {
            backgroundColor: active ? colors.accentSoft : colors.surfaceRaised,
            borderColor: active ? colors.accent : colors.separator,
          },
          pressed && styles.pressed,
        ]}>
        {leadingIcon ? <Ionicons name={leadingIcon} size={15} color={active ? colors.accentText : colors.secondaryLabel} /> : null}
        <Text
          numberOfLines={1}
          style={[styles.pillLabel, { color: active ? colors.accentText : colors.label }]}>
          {displayLabel}
        </Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={14} color={active ? colors.accentText : colors.secondaryLabel} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
        <View style={styles.overlay} accessibilityViewIsModal>
          <Pressable accessibilityLabel="Dismiss menu" onPress={close} style={StyleSheet.absoluteFill} />
          <View
            accessibilityRole="radiogroup"
            style={[styles.menuWrap, { top: menuTop, left: menuLeft, width: menuWidth, maxHeight: menuHeight }]}>
            <LiquidGlassSurface radius={18} prominent opaque>
              <ScrollView
                bounces={false}
                keyboardShouldPersistTaps="handled"
                style={{ maxHeight: menuHeight }}
                contentContainerStyle={styles.menuContent}>
                {options.map((option, index) => {
                  const selected = option.value === value;
                  return (
                    <Pressable
                      key={option.value}
                      ref={index === 0 ? firstOptionRef : undefined}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected, selected }}
                      accessibilityLabel={option.label}
                      onPress={() => {
                        void hapticImpact('light');
                        onChange(option.value);
                        close();
                      }}
                      style={({ pressed }) => [
                        styles.option,
                        index < options.length - 1 || showReset
                          ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.separator }
                          : null,
                        pressed && { backgroundColor: colors.surfaceNested },
                      ]}>
                      <Text numberOfLines={1} style={[styles.optionLabel, { color: colors.label }]}>
                        {option.label}
                      </Text>
                      {selected ? <Ionicons name="checkmark" size={18} color={colors.accent} /> : <View style={styles.checkSlot} />}
                    </Pressable>
                  );
                })}
                {showReset ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={resetLabel}
                    onPress={() => {
                      void hapticImpact('light');
                      onReset?.();
                      close();
                    }}
                    style={({ pressed }) => [styles.option, pressed && { backgroundColor: colors.surfaceNested }]}>
                    <Text style={[styles.resetLabel, { color: colors.accentText }]}>{resetLabel}</Text>
                  </Pressable>
                ) : null}
              </ScrollView>
            </LiquidGlassSurface>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    minWidth: 0,
  },
  pill: {
    minHeight: 44,
    height: 44,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  pillLabel: {
    ...type.label,
    flex: 1,
    minWidth: 0,
  },
  overlay: {
    flex: 1,
  },
  menuWrap: {
    position: 'absolute',
  },
  menuContent: {
    paddingVertical: 6,
  },
  option: {
    minHeight: ROW_HEIGHT,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  optionLabel: {
    ...type.callout,
    flex: 1,
    minWidth: 0,
  },
  resetLabel: {
    ...type.callout,
  },
  checkSlot: {
    width: 18,
    height: 18,
  },
});
