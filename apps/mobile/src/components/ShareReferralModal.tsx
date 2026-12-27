import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { PrimaryButton } from '@/components/PrimaryButton';
import { hapticError } from '@/lib/haptics';
import { useTheme } from '@/theme/ThemeContext';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { type } from '@/theme/tokens';
import { REFERRAL_CATEGORIES, type ReferralCategory, type ReferralDraft } from '@/types/referral';

const EMPTY: ReferralDraft = {
  platform: '',
  headline: '',
  category: 'Invite Only',
  code: '',
  url: '',
  note: '',
};

function makeStyles(colors: Palette) {
  return {
    scrim: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.36)',
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
      padding: 20,
    },
    modal: {
      width: '100%' as const,
      maxWidth: 520,
      maxHeight: '90%' as const,
      backgroundColor: colors.surface,
      borderRadius: 20,
    },
    content: {
      padding: 24,
      gap: 12,
    },
    title: {
      ...type.sectionTitle,
      color: colors.label,
    },
    copy: {
      ...type.callout,
      color: colors.secondaryLabel,
    },
    input: {
      minHeight: 44,
      backgroundColor: colors.surfaceNested,
      borderRadius: 12,
      color: colors.label,
      paddingHorizontal: 12,
      ...type.body,
    },
    note: { minHeight: 72, paddingVertical: 12 },
    pills: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      gap: 8,
    },
    error: {
      ...type.callout,
      color: colors.danger,
    },
    cancelBtn: {
      minHeight: 44,
      justifyContent: 'center' as const,
    },
    cancel: {
      ...type.body,
      color: colors.secondaryLabel,
      textAlign: 'center' as const,
    },
  };
}

export function ShareReferralModal({
  visible,
  onClose,
  onSubmit,
}: {
  visible: boolean;
  onClose: () => void;
  onSubmit: (draft: ReferralDraft) => Promise<string | null>;
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [draft, setDraft] = useState<ReferralDraft>(EMPTY);
  const [error, setError] = useState('');

  function updateDraft(patch: Partial<ReferralDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
    setError('');
  }

  async function submit() {
    const result = await onSubmit(draft);
    if (result) {
      setError(result);
      void hapticError();
      return;
    }
    setDraft(EMPTY);
    setError('');
    onClose();
  }

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.scrim}>
        <View style={styles.modal}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>Share invite or link</Text>
            <Text style={styles.copy}>Post a referral you are allowed to share. Example posts stay labeled, and Apex Vault never invents official promo codes</Text>
            <TextInput
              value={draft.platform}
              onChangeText={(platform) => updateDraft({ platform })}
              placeholder="Tool or platform name"
              placeholderTextColor={colors.placeholder}
              style={styles.input}
            />
            <TextInput
              value={draft.headline}
              onChangeText={(headline) => updateDraft({ headline })}
              placeholder="Benefit headline"
              placeholderTextColor={colors.placeholder}
              style={styles.input}
            />
            <View style={styles.pills}>
              {REFERRAL_CATEGORIES.map((category) => (
                <Chip
                  key={category}
                  label={category}
                  active={draft.category === category}
                  onPress={() => updateDraft({ category: category as ReferralCategory })}
                />
              ))}
            </View>
            <TextInput
              value={draft.code}
              onChangeText={(code) => updateDraft({ code })}
              placeholder="Invite or referral code (optional)"
              placeholderTextColor={colors.placeholder}
              autoCapitalize="none"
              style={styles.input}
            />
            <TextInput
              value={draft.url}
              onChangeText={(url) => updateDraft({ url })}
              placeholder="https:// referral or invite URL (optional)"
              placeholderTextColor={colors.placeholder}
              autoCapitalize="none"
              style={styles.input}
            />
            <TextInput
              value={draft.note}
              onChangeText={(note) => updateDraft({ note })}
              placeholder="Short note or eligibility tip"
              placeholderTextColor={colors.placeholder}
              style={[styles.input, styles.note]}
              multiline
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <PrimaryButton label="Publish to community" onPress={() => void submit()} />
            <Pressable onPress={onClose} style={styles.cancelBtn}>
              <Text style={styles.cancel}>Cancel</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
