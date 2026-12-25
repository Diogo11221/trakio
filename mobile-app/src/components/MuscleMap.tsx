import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Ellipse, G, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { colors, fonts } from '@/theme/tokens';

export type MuscleTag = { label: string; sets: string; hot: boolean };

/** Muscle groups as the exercise library names them ("Peito", "Costas"…). */
type Group = 'Peito' | 'Costas' | 'Ombros' | 'Braços' | 'Pernas';

type MuscleMapProps = {
  title: string;
  /** Right-hand note in the header. */
  note: string;
  /** Height of the two figures. */
  height?: number;
  /** Sets per muscle group this week, most worked first. Groups left out stay unlit. */
  muscles?: MuscleTag[];
  accessibilityLabel: string;
};

const card = colors.viewport3d;
/** Muscles nobody trained this week. */
const unlit = '#262A31';
/** Head, hands, knees, abs: never lit, a touch darker so the groups read first. */
const frame = '#1D2026';

/*
 * One half of each figure on a 120 × 252 canvas, mirrored for the other half.
 * Shapes are separated by thin gaps (a stroke in the card colour), the usual
 * look of a flat muscle map.
 */
type Part = {
  group: Group | null;
  d?: string;
  ellipse?: [number, number, number, number];
  rect?: [number, number, number, number];
};

const arm: Part[] = [
  { group: 'Braços', d: 'M27.6 70 C23.8 76 22.8 85 23.8 93 C26.6 96.4 31.4 96.4 33.8 93 C35.4 85 34.8 77 32.6 70 Z' },
  { group: 'Braços', d: 'M24 97.5 C21.5 105 20.5 114 21 122 L27.6 122 C29.6 114 31.6 105 32.6 97.5 C30 100 26.5 100 24 97.5 Z' },
  { group: null, ellipse: [24.2, 128.5, 3.6, 5.4] },
];

const front: Part[] = [
  { group: 'Ombros', d: 'M40.5 46 C32 45 26 50.5 25.6 58 C25.4 62.6 26.6 66.4 28.4 69 C30.8 62 34.8 56.4 41.6 52.4 Z' },
  { group: 'Peito', d: 'M58.6 48 L43 48 C37 51 33.4 56.6 33 63.4 C35.6 70.4 45.4 73.4 58.6 70.6 Z' },
  ...arm,
  { group: null, rect: [50.6, 74.4, 8, 10.4] },
  { group: null, rect: [50.6, 86.6, 8, 10.4] },
  { group: null, rect: [50.6, 98.8, 8, 10.4] },
  { group: null, d: 'M50.6 111 L58.6 111 L58.6 123 C55 122.6 52.4 120.4 50.6 117 Z' },
  { group: null, d: 'M48.8 74.4 C43 76.4 39.6 84 39.2 95.4 C39.4 105.4 42.6 113.6 48.8 119.4 Z' },
  { group: 'Pernas', d: 'M58.4 128 C50.6 124 41.6 126.6 38.6 136.6 C36 151.6 37 169.6 41 182.6 C44.6 186 50.4 186 53.4 182.6 C56.4 168 58.4 146 58.4 128 Z' },
  { group: null, ellipse: [47.2, 190.4, 5, 3.6] },
  { group: 'Pernas', d: 'M41 196.4 C38.4 210 38.8 226 41.4 239.6 L50 239.6 C52.2 226 52.8 210 51.8 196.4 C48.2 198.8 44.4 198.8 41 196.4 Z' },
  { group: null, ellipse: [45.8, 245.6, 5.6, 3.4] },
];

const back: Part[] = [
  { group: 'Costas', d: 'M58.6 34 L53.4 40.2 L41.4 45.6 C46.4 49 50.2 54 52.8 60 L58.6 77 Z' },
  { group: 'Ombros', d: 'M38.6 47 C31 46.6 26 51.4 25.6 58.4 C25.4 63 26.6 66.6 28.4 69.4 C30.8 62.6 34.4 57.4 40.8 53.6 Z' },
  { group: 'Costas', d: 'M50.6 62 C47 58.4 43 57 39.6 57.6 C36.6 64.6 36 75.6 38.4 86.6 C41.2 96.4 45.6 103.4 51 109 C53.2 103 54.6 96.4 55 90 C54.2 80 53 70 50.6 62 Z' },
  { group: 'Costas', d: 'M58.6 81 C57.6 92 56.4 102 54 112.6 L58.6 117.6 Z' },
  ...arm,
  { group: 'Pernas', d: 'M58.6 122.4 C50 120.4 41.2 123.4 39.2 133.4 C38.6 142.4 45 148.4 58.6 147.4 Z' },
  { group: 'Pernas', d: 'M57.6 150.6 C50 150 42 152.4 39.6 159.4 C38.6 168.4 40 178.4 42.6 185.4 C46 188 51 187.6 53 184.4 C56 174.4 57.6 162.4 57.6 150.6 Z' },
  { group: 'Pernas', d: 'M40.6 193.6 C37.2 202.4 37.6 215.4 41.2 225.4 C44.2 229.8 50 229.8 52 225.4 C54.6 215.4 54.2 202.4 51.2 193.6 C47.6 191.6 44.2 191.6 40.6 193.6 Z' },
  { group: null, d: 'M43.2 231.4 L49.6 231.4 L50 240 L42.6 240 Z' },
  { group: null, ellipse: [46, 245.6, 5.4, 3.4] },
];

function shape(part: Part, fill: string, key: string) {
  const gap = { stroke: card, strokeWidth: 1.6, strokeLinejoin: 'round' as const };
  if (part.ellipse) {
    const [cx, cy, rx, ry] = part.ellipse;
    return <Ellipse key={key} cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} {...gap} />;
  }
  if (part.rect) {
    const [x, y, width, height] = part.rect;
    return <Rect key={key} x={x} y={y} width={width} height={height} rx={2.8} fill={fill} {...gap} />;
  }
  return <Path key={key} d={part.d} fill={fill} {...gap} />;
}

/** Front or back figure, each muscle group lit in Volt by how many sets it got. */
function Figure({
  parts,
  fillFor,
  height,
  onPick,
}: {
  parts: Part[];
  fillFor: (group: Group | null) => string;
  height: number;
  onPick: (group: Group) => void;
}) {
  const half = parts.map((part, i) => {
    const group = part.group;
    if (!group) return shape(part, frame, `p${i}`);
    return (
      <G key={`p${i}`} onPress={() => onPick(group)}>
        {shape(part, fillFor(group), `s${i}`)}
      </G>
    );
  });
  return (
    <Svg width={height * (120 / 252)} height={height} viewBox="0 0 120 252">
      <Ellipse cx={60} cy={19} rx={11} ry={13.6} fill={frame} />
      <Rect x={54.4} y={31} width={11.2} height={8} rx={3} fill={frame} />
      <G>{half}</G>
      <G transform="translate(120 0) scale(-1 1)">{half}</G>
    </Svg>
  );
}

const volt = (alpha: number) => `rgba(212, 255, 0, ${alpha.toFixed(2)})`;

/**
 * Weekly volume on the body: a flat front and back map, brighter the more sets a
 * group got, and the groups listed with their sets. Tapping a group (on the body
 * or in the list) singles it out.
 */
export function MuscleMap({ title, note, height = 250, muscles = [], accessibilityLabel }: MuscleMapProps) {
  const sets = useMemo(() => new Map(muscles.map((m) => [m.label, Number(m.sets) || 0])), [muscles]);
  const max = Math.max(0, ...sets.values());
  const [selected, setSelected] = useState<string | null>(null);
  const picked = selected && sets.get(selected) ? selected : null;

  const fillFor = (group: Group | null) => {
    const count = group ? (sets.get(group) ?? 0) : 0;
    if (count === 0 || max === 0) return unlit;
    const alpha = 0.3 + 0.7 * (count / max);
    if (!picked) return volt(alpha);
    return group === picked ? volt(1) : volt(alpha * 0.28);
  };
  const pick = (group: string) => setSelected((current) => (current === group || !sets.get(group) ? null : group));

  return (
    <View style={styles.map}>
      <View style={styles.header}>
        <AppText style={styles.title}>{title}</AppText>
        <AppText variant="caption" tone="muted">
          {note}
        </AppText>
      </View>

      <View style={styles.figures} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
        <View style={styles.figure}>
          <Figure parts={front} fillFor={fillFor} height={height} onPick={pick} />
          <AppText variant="caption" tone="muted">
            Frente
          </AppText>
        </View>
        <View style={styles.figure}>
          <Figure parts={back} fillFor={fillFor} height={height} onPick={pick} />
          <AppText variant="caption" tone="muted">
            Costas
          </AppText>
        </View>
      </View>

      {muscles.length > 0 ? (
        <View style={styles.list}>
          {muscles.map((m) => {
            const count = sets.get(m.label) ?? 0;
            const on = picked === m.label;
            const faded = picked !== null && !on;
            return (
              <Pressable
                key={m.label}
                onPress={() => pick(m.label)}
                style={[styles.row, on && styles.rowOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${m.label}, ${m.sets} séries`}
              >
                <AppText style={[styles.rowLabel, faded && styles.faded]}>{m.label}</AppText>
                <View style={styles.track}>
                  <View
                    style={[
                      styles.bar,
                      { width: `${max ? Math.max(6, (count / max) * 100) : 0}%`, opacity: faded ? 0.3 : 1 },
                    ]}
                  />
                </View>
                <AppText style={[styles.rowSets, faded && styles.faded]}>
                  {m.sets}
                  <AppText style={styles.rowUnit}> séries</AppText>
                </AppText>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  map: {
    backgroundColor: card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 14,
    paddingHorizontal: 16,
  },
  title: { fontFamily: fonts.uiSemiBold, fontSize: 15, color: colors.text },
  figures: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 36,
    paddingTop: 18,
    paddingBottom: 14,
  },
  figure: { alignItems: 'center', gap: 8 },
  list: { paddingHorizontal: 10, paddingBottom: 12, gap: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 10,
  },
  rowOn: { backgroundColor: 'rgba(212,255,0,0.07)' },
  rowLabel: { width: 64, fontFamily: fonts.uiMedium, fontSize: 13, color: colors.text },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: unlit, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3, backgroundColor: colors.volt },
  rowSets: { minWidth: 64, textAlign: 'right', fontFamily: fonts.mono, fontSize: 13, color: colors.text },
  rowUnit: { fontFamily: fonts.ui, fontSize: 11, color: colors.textMuted },
  faded: { color: colors.textMuted },
});
