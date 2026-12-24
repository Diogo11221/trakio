import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Ellipse, G, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { MuscleBody3D, supports3D } from '@/components/MuscleBody3D';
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

/** Muscles nobody trained this week. */
const unlit = colors.placeholder;

/* One half of each figure, drawn on a 100 × 210 canvas and mirrored for the other half. */
type Part = { group: Group | null; d?: string; ellipse?: [number, number, number, number]; rect?: [number, number, number, number] };

const arms: Part[] = [
  { group: 'Braços', d: 'M23.2 80.5 C21 88 20 96 20.4 104 L26.8 104 C28.8 96 30.6 88 31.6 80.5 Z' },
  { group: null, ellipse: [23.6, 109.4, 3.4, 5] },
];

const front: Part[] = [
  { group: 'Ombros', d: 'M37 32.5 C30 32.5 25.5 37.5 25.2 45 C25 50 26.6 54 28.6 56.5 C30.5 50 33.8 44 40.5 39.5 C40.6 35.8 39.5 33.4 37 32.5 Z' },
  { group: 'Peito', d: 'M49 36 L41.5 36 C36 38.5 32.6 43.5 31.6 50 C33.6 56 40.5 58.5 49 56.5 Z' },
  { group: 'Braços', d: 'M27.5 57 C23.6 62 22.4 70.5 23.4 78 C25.8 80.2 29.6 80.2 31.8 78 C33.4 70 33 62 31 56 Z' },
  ...arms,
  { group: null, rect: [41.6, 58.6, 7.4, 9.4] },
  { group: null, rect: [41.6, 69.4, 7.4, 9.4] },
  { group: null, rect: [41.6, 80.2, 7.4, 10] },
  { group: null, d: 'M40.6 57.5 C36.4 64 35.4 76 36.2 88 C37.6 91 39 92.6 41 93.4 Z' },
  { group: 'Pernas', d: 'M48.6 97 C41.6 95.6 35.6 99.6 34 108 C32.8 122 34 136 37.4 146.4 C40.8 148.8 45.2 148.8 47.6 146.4 C49.6 134 49.6 112 48.6 97 Z' },
  { group: null, ellipse: [42.6, 151.5, 4, 3] },
  { group: 'Pernas', d: 'M36.8 156 C34.4 168 35.2 182 37.6 194.4 L44.8 194.4 C46.8 182 47 168 45.8 156 Z' },
  { group: null, ellipse: [41.4, 199.5, 4.6, 3] },
];

const back: Part[] = [
  { group: 'Costas', d: 'M49 27.5 L42 32.5 L37.5 33.5 L44.5 40 L49 52 Z' },
  { group: 'Ombros', d: 'M36.5 34.5 C30 34 25.5 38.5 25.2 45 C25 50 26.6 54 28.6 56.5 C30.5 50.5 33.6 45.5 38.8 42 Z' },
  { group: 'Costas', d: 'M49 54 L44 41.5 L39.4 42.4 C33.8 47.5 32.6 56 35 66.4 C38.8 74.4 44.2 80 49 82.4 Z' },
  { group: 'Costas', d: 'M49 84 L43.4 81 L41.6 92.6 L49 94.4 Z' },
  { group: 'Braços', d: 'M27.5 57 C23.6 62 22.4 70.5 23.4 78 C25.8 80.2 29.6 80.2 31.8 78 C33.4 70 33 62 31 56 Z' },
  ...arms,
  { group: 'Pernas', d: 'M49 96 C41.4 95 35.4 98.4 34.4 106 C34.2 113.4 39.8 119 49 118 Z' },
  { group: 'Pernas', d: 'M48.4 120 C42 120.4 36.6 122.8 35.6 128.8 C35.4 136.4 37.4 142.4 39.8 146.8 C43 148 46.2 147 47.6 144.8 C48.8 136.4 49.2 128.4 48.4 120 Z' },
  { group: 'Pernas', d: 'M37 154 C33.8 162 34.4 172.4 37.6 181 C40 184.4 44.4 184.4 45.8 181 C47.6 172.4 47.4 162 44.8 154 Z' },
  { group: null, d: 'M39.4 184 L44.2 184 L44.6 194 L39 194 Z' },
  { group: null, ellipse: [41.6, 199.5, 4.4, 3] },
];

function partShape(part: Part, fill: string, key: string) {
  const stroke = { stroke: colors.viewport3d, strokeWidth: 0.8, strokeLinejoin: 'round' as const };
  if (part.ellipse) {
    const [cx, cy, rx, ry] = part.ellipse;
    return <Ellipse key={key} cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} {...stroke} />;
  }
  if (part.rect) {
    const [x, y, width, height] = part.rect;
    return <Rect key={key} x={x} y={y} width={width} height={height} rx={2.4} fill={fill} {...stroke} />;
  }
  return <Path key={key} d={part.d} fill={fill} {...stroke} />;
}

/** Front or back figure, each muscle group lit in Volt by how many sets it got. */
function Figure({ parts, sets, max, height }: { parts: Part[]; sets: Map<string, number>; max: number; height: number }) {
  const fillFor = (group: Group | null) => {
    const count = group ? (sets.get(group) ?? 0) : 0;
    if (count === 0 || max === 0) return unlit;
    return `rgba(212, 255, 0, ${(0.35 + 0.65 * (count / max)).toFixed(2)})`;
  };
  const half = parts.map((part, i) => partShape(part, fillFor(part.group), `p${i}`));
  return (
    <Svg width={height * (100 / 210)} height={height} viewBox="0 0 100 210">
      <Ellipse cx={50} cy={14} rx={9} ry={11} fill={unlit} />
      <Rect x={45} y={23} width={10} height={6} rx={2} fill={unlit} />
      <G>{half}</G>
      <G transform="translate(100 0) scale(-1 1)">{half}</G>
      <Path
        d="M41 92.5 C44 95 47 96 50 96 C53 96 56 95 59 92.5 L59 97 C56 99 53 100 50 100 C47 100 44 99 41 97 Z"
        fill={unlit}
      />
    </Svg>
  );
}

/**
 * Weekly volume on the body: the more sets a muscle group got, the brighter it is.
 * In the browser it is a 3D body you can turn and tap; elsewhere a flat front and back map.
 */
export function MuscleMap({ title, note, height = 230, muscles = [], accessibilityLabel }: MuscleMapProps) {
  const sets = useMemo(() => new Map(muscles.map((m) => [m.label, Number(m.sets) || 0])), [muscles]);
  const max = Math.max(0, ...sets.values());
  const [threeD] = useState(supports3D);
  const [selected, setSelected] = useState<string | null>(null);
  const tags = threeD ? muscles : muscles.slice(0, 3);

  return (
    <View style={styles.map}>
      <View style={styles.header}>
        <AppText style={styles.title}>{title}</AppText>
        <AppText variant="caption" tone="muted">
          {note}
        </AppText>
      </View>
      {threeD ? (
        <MuscleBody3D
          sets={sets}
          height={Math.round(height * 1.5)}
          selected={selected}
          onSelect={setSelected}
          accessibilityLabel={accessibilityLabel}
        />
      ) : (
        <View style={styles.figures} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
          <View style={styles.figure}>
            <Figure parts={front} sets={sets} max={max} height={height} />
            <AppText variant="caption" tone="muted">
              Frente
            </AppText>
          </View>
          <View style={styles.figure}>
            <Figure parts={back} sets={sets} max={max} height={height} />
            <AppText variant="caption" tone="muted">
              Costas
            </AppText>
          </View>
        </View>
      )}
      {tags.length > 0 ? (
        <View style={styles.muscles}>
          {tags.map((m) => {
            const on = selected === m.label;
            const dim = !m.hot && !on && { color: colors.textMuted };
            return (
              <Pressable
                key={m.label}
                disabled={!threeD}
                onPress={() => setSelected(on ? null : m.label)}
                style={[styles.muscle, on && styles.muscleOn]}
                accessibilityRole={threeD ? 'button' : undefined}
                accessibilityState={threeD ? { selected: on } : undefined}
              >
                {m.hot ? <Icon name="dotVolt" size={6} /> : null}
                <AppText style={[styles.muscleLabel, dim]}>{m.label}</AppText>
                <AppText style={[styles.muscleSets, dim]}>{m.sets} séries</AppText>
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
    backgroundColor: colors.viewport3d,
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
    gap: 40,
    paddingTop: 14,
    paddingBottom: 14,
  },
  figure: { alignItems: 'center', gap: 6 },
  muscles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, paddingBottom: 16 },
  muscle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  muscleOn: { borderColor: colors.voltBorder, backgroundColor: 'rgba(212,255,0,0.08)' },
  muscleLabel: { fontFamily: fonts.uiMedium, fontSize: 12, color: colors.text },
  muscleSets: { fontFamily: fonts.mono, fontSize: 11, color: colors.text },
});
