import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { AccessibilityInfo, Pressable, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { useTheme } from '@/theme/ThemeContext';
import { type } from '@/theme/tokens';

export type ChartSegment = {
  key: string;
  label: string;
  value: number;
  color: string;
};

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled?.().then((value) => setReduce(Boolean(value)));
  }, []);
  return reduce;
}

export function StackedBar({ segments, height = 12 }: { segments: ChartSegment[]; height?: number }) {
  const { colors } = useTheme();
  const total = segments.reduce((sum, item) => sum + Math.max(0, item.value), 0);
  return (
    <View
      accessibilityRole="summary"
      style={{
        height,
        borderRadius: 999,
        overflow: 'hidden',
        flexDirection: 'row',
        backgroundColor: colors.chartTrack,
      }}>
      {total > 0
        ? segments
            .filter((item) => item.value > 0)
            .map((item, index, list) => (
              <View
                key={item.key}
                style={{
                  flex: item.value,
                  backgroundColor: item.color,
                  height,
                  borderTopLeftRadius: index === 0 ? 999 : 0,
                  borderBottomLeftRadius: index === 0 ? 999 : 0,
                  borderTopRightRadius: index === list.length - 1 ? 999 : 0,
                  borderBottomRightRadius: index === list.length - 1 ? 999 : 0,
                }}
              />
            ))
        : null}
    </View>
  );
}

export function ProgressRing({
  progress,
  size = 72,
  stroke = 8,
  label,
  hideLabel = false,
}: {
  progress: number;
  size?: number;
  stroke?: number;
  label: string;
  hideLabel?: boolean;
}) {
  const { colors } = useTheme();
  const reduce = useReduceMotion();
  const clamped = Math.max(0, Math.min(1, progress));
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const [drawn, setDrawn] = useState(0);
  const shown = reduce ? clamped : drawn;

  useEffect(() => {
    if (reduce) return;
    const start = Date.now();
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / 420);
      setDrawn(clamped * (1 - (1 - t) * (1 - t)));
      if (t < 1) requestAnimationFrame(tick);
    };
    const id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [clamped, reduce]);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={colors.chartTrack} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.accent}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={circ * (1 - shown)}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {hideLabel ? null : (
        <View
          pointerEvents="none"
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' }}>
          <Text
            style={[
              size >= 100 ? type.headline : type.callout,
              { color: colors.label, fontVariant: ['tabular-nums'], textAlign: 'center' },
            ]}>
            {label}
          </Text>
        </View>
      )}
    </View>
  );
}

export function DonutChart({
  segments,
  size = 148,
  stroke = 16,
  centerValue,
  centerCaption,
}: {
  segments: ChartSegment[];
  size?: number;
  stroke?: number;
  centerValue: string;
  centerCaption: string;
}) {
  const { colors } = useTheme();
  const total = segments.reduce((sum, item) => sum + Math.max(0, item.value), 0);
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const gap = total > 0 ? 3 : 0;
  let offset = 0;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={colors.chartTrack} strokeWidth={stroke} fill="none" />
        {total > 0
          ? segments
              .filter((item) => item.value > 0)
              .map((item) => {
                const length = Math.max(0, (item.value / total) * circ - gap);
                const node = (
                  <G key={item.key} transform={`rotate(-90 ${size / 2} ${size / 2})`}>
                    <Circle
                      cx={size / 2}
                      cy={size / 2}
                      r={radius}
                      stroke={item.color}
                      strokeWidth={stroke}
                      fill="none"
                      strokeDasharray={`${length} ${circ - length}`}
                      strokeDashoffset={-offset}
                      strokeLinecap="round"
                    />
                  </G>
                );
                offset += (item.value / total) * circ;
                return node;
              })
          : null}
      </Svg>
      <View
        pointerEvents="none"
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: type.sectionTitle.fontFamily, fontSize: 22, lineHeight: 26, color: colors.label, fontVariant: ['tabular-nums'], textAlign: 'center' }}>
          {centerValue}
        </Text>
        <Text style={[type.caption, { color: colors.secondaryLabel, textAlign: 'center' }]}>{centerCaption}</Text>
      </View>
    </View>
  );
}

export function SentimentBar({ good, bad }: { good: number; bad: number }) {
  const { colors } = useTheme();
  const total = good + bad;
  return (
    <View style={{ gap: 6 }}>
      <View style={{ height: 8, borderRadius: 999, overflow: 'hidden', flexDirection: 'row', backgroundColor: colors.chartTrack }}>
        {total > 0 ? (
          <>
            <View
              style={{
                flex: Math.max(good, 0.0001),
                backgroundColor: colors.success,
                borderTopLeftRadius: 999,
                borderBottomLeftRadius: 999,
                borderTopRightRadius: bad <= 0 ? 999 : 0,
                borderBottomRightRadius: bad <= 0 ? 999 : 0,
              }}
            />
            {bad > 0 ? (
              <View
                style={{
                  flex: Math.max(bad, 0.0001),
                  backgroundColor: colors.danger,
                  borderTopRightRadius: 999,
                  borderBottomRightRadius: 999,
                  borderTopLeftRadius: good <= 0 ? 999 : 0,
                  borderBottomLeftRadius: good <= 0 ? 999 : 0,
                }}
              />
            ) : null}
          </>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[type.caption, { color: colors.secondaryLabel }]}>
          {total > 0 ? `${Math.round((good / total) * 100)}% good` : 'No votes yet'}
        </Text>
        <Text style={[type.caption, { color: colors.secondaryLabel, fontVariant: ['tabular-nums'] }]}>
          {good} good · {bad} bad
        </Text>
      </View>
    </View>
  );
}

export function MilestoneLadder({
  count,
  nodes,
  onPressNode,
}: {
  count: number;
  nodes: { count: number; label: string }[];
  onPressNode?: (count: number) => void;
}) {
  const { colors } = useTheme();
  const max = nodes[nodes.length - 1]?.count ?? 10;
  const fill = Math.max(0, Math.min(1, count / max));
  const next = nodes.find((node) => count < node.count)?.count;

  return (
    <View style={{ gap: 12 }}>
      <Text style={[type.callout, { color: colors.label, fontVariant: ['tabular-nums'] }]}>{count} friends joined</Text>
      <View>
        <View style={{ position: 'absolute', left: '12.5%', right: '12.5%', top: 11, height: 6, borderRadius: 999, backgroundColor: colors.chartTrack, overflow: 'hidden' }}>
          <View style={{ width: `${fill * 100}%`, height: 6, backgroundColor: colors.accent }} />
        </View>
        <View style={{ flexDirection: 'row' }}>
          {nodes.map((node) => {
            const reached = count >= node.count;
            const current = next === node.count;
            return (
              <View key={node.count} style={{ flex: 1, alignItems: 'center', gap: 8 }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${node.count} friends, ${node.label}`}
                  hitSlop={8}
                  onPress={() => onPressNode?.(node.count)}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: reached ? colors.accent : colors.surface,
                    borderWidth: reached ? 0 : current ? 2 : 1.5,
                    borderColor: reached ? colors.accent : current ? colors.accent : colors.chartMuted,
                  }}>
                  {reached ? (
                    <Ionicons name="checkmark" size={14} color={colors.onAccent} />
                  ) : (
                    <Text style={[type.caption, { color: colors.inkMuted, fontVariant: ['tabular-nums'] }]}>{node.count}</Text>
                  )}
                </Pressable>
                <Text style={[type.caption, { color: colors.label, fontVariant: ['tabular-nums'] }]}>{node.count}</Text>
                {node.label ? (
                  <Text style={[type.micro, { color: colors.secondaryLabel, textAlign: 'center', minHeight: 28 }]} numberOfLines={2}>
                    {node.label}
                  </Text>
                ) : null}
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}
