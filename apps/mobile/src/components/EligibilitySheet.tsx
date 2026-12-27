import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useEligibility } from '@/context/EligibilityContext';
import { hapticSuccess } from '@/lib/haptics';
import { useTheme } from '@/theme/ThemeContext';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { type } from '@/theme/tokens';
import {
  BUILDING_OPTIONS,
  NEED_OPTIONS,
  SETUP_OPTIONS,
  STAGE_OPTIONS,
  type EligibilityProfile,
  type SetupFlag,
} from '@/types/eligibility';

function makeStyles(colors: Palette) {
  return {
    scrim: {
      flex: 1,
      backgroundColor: colors.scrim,
      justifyContent: 'flex-end' as const,
    },
    sheet: {
      width: '100%' as const,
      maxWidth: 520,
      maxHeight: '90%' as const,
      alignSelf: 'center' as const,
      backgroundColor: colors.surface,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 28,
      gap: 12,
    },
    grabber: {
      alignSelf: 'center' as const,
      width: 36,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.grabber,
    },
    header: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    close: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.surfaceRaised,
      borderWidth: 1,
      borderColor: colors.separator,
    },
    title: {
      ...type.sectionTitle,
      color: colors.label,
    },
    copy: {
      ...type.callout,
      color: colors.secondaryLabel,
    },
    progress: {
      ...type.label,
      color: colors.secondaryLabel,
      fontVariant: ['tabular-nums' as const],
    },
    choices: { gap: 8 },
    choice: {
      minHeight: 44,
      justifyContent: 'center' as const,
      borderRadius: 12,
      paddingHorizontal: 12,
      backgroundColor: colors.surfaceNested,
      borderWidth: 1,
      borderColor: 'transparent',
    },
    choiceOn: {
      backgroundColor: colors.surfaceNested,
      borderColor: colors.label,
    },
    choiceLabel: {
      ...type.body,
      color: colors.label,
    },
    choiceLabelOn: {
      fontFamily: type.headline.fontFamily,
      color: colors.label,
    },
    input: {
      ...type.body,
      minHeight: 44,
      backgroundColor: colors.surfaceNested,
      borderRadius: 12,
      color: colors.label,
      paddingHorizontal: 12,
    },
    footer: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
    },
    footerBtn: {
      minHeight: 44,
      justifyContent: 'center' as const,
    },
    link: {
      ...type.body,
      color: colors.label,
    },
  };
}

export function EligibilitySheet() {
  const eligibility = useEligibility();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<EligibilityProfile>(eligibility.profile);

  function openReset() {
    setDraft(eligibility.profile);
    setStep(0);
  }

  async function finish(next: EligibilityProfile) {
    await eligibility.saveProfile(next);
    void hapticSuccess();
    eligibility.closeSheet();
    setStep(0);
  }

  function toggleSetup(flag: SetupFlag) {
    setDraft((current) => {
      const has = current.setup.includes(flag);
      const setup = has ? current.setup.filter((item) => item !== flag) : [...current.setup, flag];
      return { ...current, setup };
    });
  }

  return (
    <Modal
      visible={eligibility.sheetOpen}
      animationType="fade"
      transparent
      onShow={openReset}
      onRequestClose={eligibility.closeSheet}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.scrim}>
        <Pressable style={{ flex: 1 }} onPress={eligibility.closeSheet} accessibilityLabel="Dismiss" />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 12 }}>
          <View style={styles.grabber} />
          <View style={styles.header}>
            <Text style={styles.title}>Match my perks</Text>
            <Pressable onPress={eligibility.closeSheet} style={styles.close} accessibilityLabel="Close">
              <Ionicons name="close" size={20} color={colors.label} />
            </Pressable>
          </View>
          <Text style={styles.copy}>Four questions. Discover then ranks programs you can claim today.</Text>
          <Text style={styles.progress}>Step {Math.min(step + 1, 4)} of 4</Text>

          {step === 0 ? (
            <Choices
              options={BUILDING_OPTIONS}
              selected={draft.building}
              onPick={(building) => {
                setDraft((current) => ({ ...current, building }));
                setStep(1);
              }}
            />
          ) : null}

          {step === 1 ? (
            <Choices
              options={STAGE_OPTIONS}
              selected={draft.stage}
              onPick={(stage) => {
                setDraft((current) => ({ ...current, stage }));
                setStep(2);
              }}
            />
          ) : null}

          {step === 2 ? (
            <View style={styles.choices}>
              <Text style={styles.copy}>Select every setup you have, then Continue</Text>
              {SETUP_OPTIONS.map((flag) => {
                const on = draft.setup.includes(flag);
                return (
                  <Pressable
                    key={flag}
                    onPress={() => toggleSetup(flag)}
                    style={({ pressed }) => [styles.choice, on && styles.choiceOn, pressed && { opacity: 0.78 }]}>
                    <Text style={[styles.choiceLabel, on && styles.choiceLabelOn]}>{flag}</Text>
                  </Pressable>
                );
              })}
              <PrimaryButton
                label="Continue"
                onPress={() => {
                  if (draft.setup.length > 0) setStep(3);
                }}
              />
            </View>
          ) : null}

          {step === 3 ? (
            <Choices
              options={NEED_OPTIONS}
              selected={draft.topNeed}
              onPick={(topNeed) => {
                const next = { ...draft, topNeed };
                setDraft(next);
                void finish(next);
              }}
            />
          ) : null}

          {eligibility.profile.completed && step === 0 ? (
            <View style={styles.choices}>
              <Text style={styles.copy}>Optional company summary for Ask AI</Text>
              <TextInput
                value={draft.companyName}
                onChangeText={(companyName) => setDraft((current) => ({ ...current, companyName }))}
                placeholder="Company name"
                placeholderTextColor={colors.placeholder}
                style={styles.input}
              />
              <TextInput
                value={draft.pitch}
                onChangeText={(pitch) => setDraft((current) => ({ ...current, pitch }))}
                placeholder="One-line pitch"
                placeholderTextColor={colors.placeholder}
                style={styles.input}
              />
              <TextInput
                value={draft.website}
                onChangeText={(website) => setDraft((current) => ({ ...current, website }))}
                placeholder="https://your-domain.com"
                placeholderTextColor={colors.placeholder}
                autoCapitalize="none"
                style={styles.input}
              />
              <PrimaryButton label="Save company summary" onPress={() => void finish(draft)} />
            </View>
          ) : null}

          <View style={styles.footer}>
            {step > 0 ? (
              <Pressable onPress={() => setStep((current) => current - 1)} style={styles.footerBtn}>
                <Text style={styles.link}>Back</Text>
              </Pressable>
            ) : (
              <View />
            )}
            <Pressable onPress={eligibility.closeSheet} style={styles.footerBtn}>
              <Text style={styles.link}>Not now</Text>
            </Pressable>
          </View>
          </ScrollView>
        </View>
      </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function Choices<T extends string>({
  options,
  selected,
  onPick,
}: {
  options: readonly T[];
  selected: T | null;
  onPick: (value: T) => void;
}) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.choices}>
      {options.map((option) => (
        <Pressable
          key={option}
          onPress={() => onPick(option)}
          style={({ pressed }) => [styles.choice, selected === option && styles.choiceOn, pressed && { opacity: 0.78 }]}>
          <Text style={[styles.choiceLabel, selected === option && styles.choiceLabelOn]}>{option}</Text>
        </Pressable>
      ))}
    </View>
  );
}
