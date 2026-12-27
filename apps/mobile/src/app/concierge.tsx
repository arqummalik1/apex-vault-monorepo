import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BrandIcon } from '@/components/BrandIcon';
import { ProgressRing } from '@/components/charts';
import { ConciergeWelcomeArt } from '@/components/illustrations';
import { LiquidGlassSurface } from '@/components/LiquidGlassSurface';
import { useCatalog } from '@/context/AppProviders';
import { useEligibility } from '@/context/EligibilityContext';
import { askConcierge, welcomeMessage } from '@/lib/concierge';
import { evaluatePerk, profileIsComplete } from '@/lib/eligibility';
import { formatUsdFull, uid } from '@/lib/format';
import { hapticError, hapticImpact, hapticSuccess } from '@/lib/haptics';
import { goBackOrHome } from '@/lib/navigation';
import { useKeyboardHeight } from '@/lib/keyboard';
import { useTheme } from '@/theme/ThemeContext';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { chrome, contentMaxWidth, layout, type } from '@/theme/tokens';
import type { ChatMessage, Perk } from '@/types/perk';

const PROMPTS = ['What can I claim?', 'Match my perks', 'Explain this offer'];

function perkSubtitle(provider: string, title: string) {
  const prefix = provider.trim();
  if (title.toLowerCase().startsWith(prefix.toLowerCase())) {
    const rest = title.slice(prefix.length).replace(/^[\s:·–—-]+/, '');
    return rest || title;
  }
  return title;
}

function RecommendationCard({
  perk,
  matchProgress,
}: {
  perk: Perk;
  matchProgress?: number;
}) {
  const styles = useThemedStyles(makeStyles);
  const value = perk.valueUsd > 0 ? formatUsdFull(perk.valueUsd) : 'Free';
  return (
    <Pressable
      onPress={() => router.push(`/perk/${perk.id}`)}
      style={styles.rec}
      accessibilityRole="button"
      accessibilityLabel={`${perk.provider}, ${perk.title}`}>
      <BrandIcon provider={perk.provider} size="compact" />
      <View style={styles.recCopy}>
        <Text style={styles.recProvider} numberOfLines={1}>
          {perk.provider}
        </Text>
        <Text style={styles.recTitle} numberOfLines={1}>
          {perkSubtitle(perk.provider, perk.title)}
        </Text>
      </View>
      <View style={styles.recPill}>
        <Text style={styles.recPillText}>{value}</Text>
      </View>
      {matchProgress == null ? null : (
        <ProgressRing progress={matchProgress} size={28} stroke={3} label="" hideLabel />
      )}
    </Pressable>
  );
}

function makeStyles(colors: Palette) {
  return {
    root: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingHorizontal: 20,
      paddingBottom: 8,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 12,
    },
    backBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.surface,
    },
    title: {
      ...type.largeTitle,
      color: colors.label,
      flex: 1,
    },
    rec: {
      minHeight: 64,
      borderRadius: 16,
      paddingHorizontal: 12,
      paddingVertical: 10,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 10,
      backgroundColor: colors.surfaceNested,
    },
    recCopy: {
      flex: 1,
      gap: 2,
    },
    recProvider: {
      ...type.headline,
      color: colors.label,
    },
    recTitle: {
      ...type.caption,
      color: colors.secondaryLabel,
    },
    recPill: {
      height: 28,
      paddingHorizontal: 10,
      borderRadius: 999,
      backgroundColor: colors.valuePillBg,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    recPillText: {
      ...type.caption,
      color: colors.valuePillText,
      fontVariant: ['tabular-nums'] as ('tabular-nums')[],
    },
    thread: {
      flex: 1,
    },
    threadContent: {
      paddingHorizontal: 20,
      gap: 12,
    },
    bubble: {
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 12,
      gap: 8,
      maxWidth: '92%' as const,
    },
    user: {
      alignSelf: 'flex-end' as const,
      backgroundColor: colors.userBubble,
      maxWidth: '78%' as const,
    },
    assistant: {
      alignSelf: 'stretch' as const,
      maxWidth: '100%' as const,
      backgroundColor: colors.assistantBubble,
      borderWidth: 1,
      borderColor: colors.separator,
    },
    bubbleText: {
      ...type.body,
      color: colors.label,
    },
    savings: {
      ...type.value,
      color: colors.accent,
    },
    results: {
      gap: 8,
    },
    prompts: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      gap: 8,
      paddingBottom: 8,
    },
    chip: {
      minHeight: 44,
      borderRadius: 22,
      paddingHorizontal: 14,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.separator,
      maxWidth: 240,
      justifyContent: 'center' as const,
    },
    chipLabel: {
      ...type.label,
      color: colors.label,
    },
    composerDock: {
      position: 'absolute' as const,
      left: 0,
      right: 0,
      alignItems: 'center' as const,
      paddingHorizontal: 16,
    },
    column: {
      width: '100%' as const,
      alignSelf: 'center' as const,
    },
    composer: {
      minHeight: 56,
      borderRadius: 28,
      paddingLeft: 16,
      paddingRight: 6,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 8,
    },
    input: {
      ...type.body,
      flex: 1,
      minHeight: 44,
      color: colors.label,
    },
    send: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
  };
}

export default function ConciergeScreen() {
  const { perks } = useCatalog();
  const eligibility = useEligibility();
  const { colors, scheme } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  const { width: viewportWidth } = useWindowDimensions();
  const columnMaxWidth = viewportWidth >= layout.tabletBreakpoint ? contentMaxWidth(viewportWidth) : undefined;
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage()]);
  const [lastFailed, setLastFailed] = useState<{ query: string; perkId?: string } | null>(null);
  const threadRef = useRef<ScrollViewInstance>(null);

  const perkMap = useMemo(() => Object.fromEntries(perks.map((perk) => [perk.id, perk])), [perks]);
  const params = useLocalSearchParams<{ q?: string; perkId?: string }>();
  const emptyThread = messages.length === 1;
  const composerBottom = keyboard > 0 ? keyboard + chrome.composerGap : Math.max(insets.bottom, 8);
  const transcriptBottom = composerBottom + 72 + 16;
  const matched = profileIsComplete(eligibility.profile);

  useEffect(() => {
    if (!eligibility.ready) return;
    if (typeof params.q === 'string' && params.q.trim()) {
      void send(params.q, typeof params.perkId === 'string' ? params.perkId : undefined);
    }
    // Run once when arriving from a perk detail prompt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eligibility.ready, params.q, params.perkId]);

  async function send(text: string, perkId?: string) {
    const query = text.trim();
    if (!query || busy) return;
    const userMessage: ChatMessage = { id: uid('msg'), role: 'user', content: query };
    setMessages((current) => [...current, userMessage]);
    setInput('');
    setBusy(true);
    void hapticImpact('light');
    try {
      const result = await askConcierge(query, perks, eligibility.profile, perkId);
      setMessages((current) => [
        ...current,
        {
          id: uid('msg'),
          role: 'assistant',
          content: result.offline ? `${result.reply}\n\nOffline answer` : result.reply,
          perkIds: result.perkIds,
          totalSavingsUsd: result.totalSavingsUsd,
          draftAnswers: result.draftAnswers,
          proHighlight: Boolean(result.draftAnswers),
        },
      ]);
      setLastFailed(null);
      void hapticSuccess();
    } catch {
      void hapticError();
      setLastFailed({ query, perkId });
      setMessages((current) => [
        ...current,
        {
          id: uid('msg'),
          role: 'assistant',
          content: 'Concierge could not answer just now. Retry the same question.',
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    threadRef.current?.scrollToEnd({ animated: false });
  }, [messages, busy, transcriptBottom]);

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 12) }]}>
      <LinearGradient colors={[colors.bgSkyTop, colors.bgSky, colors.background]} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 220 }} />
      <View style={[styles.column, { flex: 1, maxWidth: columnMaxWidth }]}>
      <View style={styles.header}>
        <Pressable onPress={goBackOrHome} style={styles.backBtn} accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={22} color={colors.label} />
        </Pressable>
        <Text style={styles.title}>Concierge</Text>
      </View>

      <ScrollView
        ref={threadRef}
        style={styles.thread}
        contentContainerStyle={[styles.threadContent, { paddingBottom: transcriptBottom }]}
        keyboardShouldPersistTaps="handled">
        {emptyThread ? (
          <View style={{ alignItems: 'center', gap: 8, paddingVertical: 8 }}>
            <ConciergeWelcomeArt />
            <Text style={[type.sectionTitle, { color: colors.label }]}>What are you trying to claim?</Text>
            <Text style={[type.body, { color: colors.secondaryLabel, textAlign: 'center' }]}>
              Ask about a perk, eligibility, or the next step.
            </Text>
            <View style={[styles.prompts, { justifyContent: 'center', paddingTop: 8 }]}>
              {PROMPTS.map((prompt) => (
                <Pressable
                  key={prompt}
                  onPress={() => void send(prompt)}
                  style={({ pressed }) => [styles.chip, pressed && { opacity: 0.78, transform: [{ scale: 0.98 }] }]}>
                  <Text style={styles.chipLabel}>{prompt}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
        {messages.map((message) =>
          message.id === 'welcome' ? null : (
          <View key={message.id} style={[styles.bubble, message.role === 'user' ? styles.user : styles.assistant]}>
            <Text
              style={[
                styles.bubbleText,
                message.role === 'user' ? { color: scheme === 'dark' ? colors.label : colors.onPrimary } : null,
              ]}>
              {message.content}
            </Text>
            {message.totalSavingsUsd ? (
              <Text style={styles.savings}>Matched self-serve value {formatUsdFull(message.totalSavingsUsd)}</Text>
            ) : null}
            {message.perkIds && message.perkIds.length > 0 ? (
              <View style={styles.results}>
                {message.perkIds.map((id) => {
                  const perk = perkMap[id];
                  if (!perk) return null;
                  const match = matched ? evaluatePerk(perk, eligibility.profile) : null;
                  return (
                    <RecommendationCard
                      key={id}
                      perk={perk}
                      matchProgress={
                        match && match.checks.length > 0
                          ? match.checks.filter((item) => item.ok).length / match.checks.length
                          : undefined
                      }
                    />
                  );
                })}
              </View>
            ) : null}
          </View>
          )
        )}
        {busy ? <ActivityIndicator color={colors.accent} /> : null}
        {lastFailed && !busy ? (
          <Pressable
            onPress={() => void send(lastFailed.query, lastFailed.perkId)}
            style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text style={[type.callout, { color: colors.accentText }]}>Retry</Text>
          </Pressable>
        ) : null}
      </ScrollView>
      </View>

      <View pointerEvents="box-none" style={[styles.composerDock, { bottom: composerBottom }]}>
        <View style={[styles.column, { maxWidth: columnMaxWidth }]}>
        <LiquidGlassSurface radius={28} style={styles.composer}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Ask about a perk"
            placeholderTextColor={colors.placeholder}
            style={styles.input}
            onSubmitEditing={() => void send(input)}
          />
          <Pressable onPress={() => void send(input)} style={styles.send} accessibilityLabel="Send">
            <Ionicons name="arrow-up" size={18} color={colors.onPrimary} />
          </Pressable>
        </LiquidGlassSurface>
        </View>
      </View>
    </View>
  );
}
