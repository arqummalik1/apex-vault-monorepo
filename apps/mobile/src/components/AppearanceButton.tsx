import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { LiquidGlassSurface } from '@/components/LiquidGlassSurface';
import { useTheme } from '@/theme/ThemeContext';
import type { ThemePreference } from '@/theme/palettes';
import { type } from '@/theme/tokens';

const OPTIONS: { id: ThemePreference; label: string }[] = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

export function AppearanceButton() {
  const { preference, scheme, colors, setPreference } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Appearance"
        onPress={() => setOpen(true)}
        style={styles.hit}>
        <LiquidGlassSurface radius={22} style={styles.button}>
          <Ionicons name={scheme === 'dark' ? 'moon' : 'sunny'} size={18} color={colors.label} />
        </LiquidGlassSurface>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={[styles.scrim, { backgroundColor: colors.scrim }]} onPress={() => setOpen(false)}>
          <View style={[styles.menu, { backgroundColor: colors.surface, borderColor: colors.separator }]}>
            <Text style={[styles.menuTitle, { color: colors.secondaryLabel }]}>Appearance</Text>
            {OPTIONS.map((option) => {
              const selected = preference === option.id;
              return (
                <Pressable
                  key={option.id}
                  onPress={() => {
                    setPreference(option.id);
                    setOpen(false);
                  }}
                  style={[
                    styles.option,
                    option.id !== 'dark' ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.separator } : null,
                  ]}>
                  <Text style={[styles.optionLabel, { color: colors.label }]}>{option.label}</Text>
                  {selected ? <Ionicons name="checkmark" size={18} color={colors.accent} /> : null}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  hit: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrim: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 64,
    paddingRight: 16,
  },
  menu: {
    width: 220,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 8,
  },
  menuTitle: {
    ...type.label,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  option: {
    minHeight: 44,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionLabel: {
    ...type.body,
  },
});
