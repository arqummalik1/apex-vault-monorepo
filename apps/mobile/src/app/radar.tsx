import { useMemo, useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';
import { AppearanceButton } from '@/components/AppearanceButton';
import { PrimaryButton } from '@/components/PrimaryButton';
import { PerkCard } from '@/components/PerkCard';
import { Screen } from '@/components/Screen';
import { useCatalog, useRadar, useVault } from '@/context/AppProviders';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/ThemeContext';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { type } from '@/theme/tokens';

function makeStyles(colors: Palette) {
  return {
    topRow: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'center' as const,
    },
    title: {
      ...type.largeTitle,
      color: colors.label,
    },
    lede: {
      ...type.callout,
      color: colors.secondaryLabel,
    },
    run: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      gap: 4,
    },
    runLabel: {
      ...type.label,
      color: colors.secondaryLabel,
    },
    runTitle: {
      ...type.headline,
      color: colors.label,
    },
    runCopy: {
      ...type.label,
      color: colors.secondaryLabel,
      fontVariant: ['tabular-nums' as const],
    },
    section: {
      ...type.sectionTitle,
      color: colors.label,
    },
    subs: { gap: 8 },
    subCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      gap: 4,
    },
    provider: {
      ...type.label,
      color: colors.secondaryLabel,
    },
    subTitle: {
      ...type.headline,
      color: colors.label,
    },
    list: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      overflow: 'hidden' as const,
    },
    modalScrim: {
      flex: 1,
      backgroundColor: colors.scrim,
      justifyContent: 'flex-end' as const,
    },
    modal: {
      width: '100%' as const,
      maxWidth: 520,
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
    modalHeader: {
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
    modalTitle: {
      ...type.sectionTitle,
      color: colors.label,
    },
    input: {
      minHeight: 44,
      backgroundColor: colors.surfaceNested,
      borderRadius: 12,
      color: colors.label,
      paddingHorizontal: 12,
      ...type.body,
    },
    notes: { minHeight: 80, paddingVertical: 12 },
    error: { ...type.callout, color: colors.danger },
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

export default function RadarScreen() {
  const { perks } = useCatalog();
  const vault = useVault();
  const radar = useRadar();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [provider, setProvider] = useState('');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const feed = useMemo(
    () => [...perks].sort((a, b) => +new Date(b.scrapedAt) - +new Date(a.scrapedAt)),
    [perks],
  );

  async function submit() {
    if (!provider.trim() || !title.trim() || !url.trim().startsWith('http')) {
      setError('Add a provider, title, and official https URL');
      return;
    }
    await radar.submitPerk({
      provider: provider.trim(),
      title: title.trim(),
      url: url.trim(),
      notes: notes.trim(),
    });
    setProvider('');
    setTitle('');
    setUrl('');
    setNotes('');
    setError('');
    setOpen(false);
  }

  return (
    <Screen>
      <View style={styles.topRow}>
        <Text style={styles.title}>Radar</Text>
        <AppearanceButton />
      </View>
      <Text style={styles.lede}>Latest verified programs, last scrape status, and a place to submit an invite benefit for review</Text>

      <View style={styles.run}>
        <Text style={styles.runLabel}>Last scrape</Text>
        <Text style={styles.runTitle}>{radar.run.status}</Text>
        <Text style={styles.runCopy}>
          {radar.run.sourcesChecked} sources checked · {radar.run.newPerks} new · {radar.run.verifiedPerks} verified
        </Text>
        <Text style={styles.runCopy}>Model: {radar.run.model}</Text>
        <Text style={styles.runCopy}>{radar.run.notes}</Text>
        <Text style={styles.runCopy}>
          {isSupabaseConfigured ? 'Live Supabase telemetry when a scrape run exists' : 'Demo telemetry until Supabase is configured'}
        </Text>
      </View>

      <PrimaryButton label="Submit a perk" onPress={() => setOpen(true)} />

      {radar.submissions.length > 0 ? (
        <View style={styles.subs}>
          <Text style={styles.section}>Your submissions</Text>
          {radar.submissions.map((item) => (
            <View key={item.id} style={styles.subCard}>
              <Text style={styles.provider}>{item.provider}</Text>
              <Text style={styles.subTitle}>{item.title}</Text>
              <Text style={styles.runCopy}>{item.url}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <Text style={styles.section}>Latest verified feed</Text>
      <View style={styles.list}>
        {feed.map((perk, index) => (
          <PerkCard
            key={perk.id}
            perk={perk}
            grouped
            first={index === 0}
            last={index === feed.length - 1}
            saved={Boolean(vault.getEntry(perk.id))}
            onToggleSave={() => {
              if (vault.getEntry(perk.id)) void vault.removePerk(perk.id);
              else void vault.savePerk(perk.id);
            }}
          />
        ))}
      </View>

      <Modal visible={open} animationType="fade" transparent onRequestClose={() => setOpen(false)}>
        <View style={styles.modalScrim}>
          <Pressable style={{ flex: 1 }} onPress={() => setOpen(false)} accessibilityLabel="Dismiss" />
          <View style={[styles.modal, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}>
            <View style={styles.grabber} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Submit a perk</Text>
              <Pressable onPress={() => setOpen(false)} style={styles.close} accessibilityLabel="Close">
                <Ionicons name="close" size={20} color={colors.label} />
              </Pressable>
            </View>
            <Text style={styles.runCopy}>Share a public program or invite benefit. Do not paste private referral codes</Text>
            <TextInput value={provider} onChangeText={setProvider} placeholder="Provider" placeholderTextColor={colors.placeholder} style={styles.input} />
            <TextInput value={title} onChangeText={setTitle} placeholder="Perk title" placeholderTextColor={colors.placeholder} style={styles.input} />
            <TextInput value={url} onChangeText={setUrl} placeholder="https://official-program-page" placeholderTextColor={colors.placeholder} style={styles.input} autoCapitalize="none" />
            <TextInput value={notes} onChangeText={setNotes} placeholder="Eligibility notes" placeholderTextColor={colors.placeholder} style={[styles.input, styles.notes]} multiline />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <PrimaryButton label="Send for review" onPress={() => void submit()} />
            <Pressable onPress={() => setOpen(false)} style={styles.cancelBtn}>
              <Text style={styles.cancel}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
