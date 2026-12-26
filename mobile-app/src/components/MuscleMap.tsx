import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Body, { type ExtendedBodyPart, type Slug } from 'react-native-body-highlighter';

import { AppText } from '@/components/AppText';
import { colors, fonts, withAlpha } from '@/theme/tokens';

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
const unlit = colors.muscleUnlit;

/** The anatomy drawing's muscles for each group the exercise library uses. */
const SLUGS: Record<Group, Slug[]> = {
  Peito: ['chest'],
  Costas: ['upper-back', 'lower-back', 'trapezius'],
  Ombros: ['deltoids'],
  Braços: ['biceps', 'triceps', 'forearm'],
  Pernas: ['quadriceps', 'hamstring', 'gluteal', 'calves', 'adductors', 'tibialis'],
};
const GROUP_OF = new Map<string, Group>(
  (Object.entries(SLUGS) as [Group, Slug[]][]).flatMap(([group, slugs]) => slugs.map((slug) => [slug, group] as const)),
);

/** Drawn but never lit: a quiet frame around the muscles that count. */
const FRAME: Slug[] = ['head', 'hair', 'neck', 'hands', 'feet', 'knees', 'ankles', 'abs', 'obliques'];
const frameFill = colors.muscleFrame;

const volt = (alpha: number) => withAlpha(colors.volt, Number(alpha.toFixed(2)));

/**
 * Weekly volume on the body: an anatomical front and back drawing, brighter the
 * more sets a group got, and the groups listed with their sets. Tapping a group (on the body
 * or in the list) singles it out.
 */
export function MuscleMap({ title, note, height = 320, muscles = [], accessibilityLabel }: MuscleMapProps) {
  const sets = useMemo(() => new Map(muscles.map((m) => [m.label, Number(m.sets) || 0])), [muscles]);
  const max = Math.max(0, ...sets.values());
  const [selected, setSelected] = useState<string | null>(null);
  const picked = selected && sets.get(selected) ? selected : null;

  const fillFor = (group: Group) => {
    const count = sets.get(group) ?? 0;
    if (count === 0 || max === 0) return unlit;
    const alpha = 0.32 + 0.68 * (count / max);
    if (!picked) return volt(alpha);
    return group === picked ? volt(1) : volt(alpha * 0.3);
  };
  const data: ExtendedBodyPart[] = (Object.entries(SLUGS) as [Group, Slug[]][]).flatMap(([group, slugs]) =>
    slugs.map((slug) => ({ slug, styles: { fill: fillFor(group), stroke: card, strokeWidth: 1.5 } })),
  );
  for (const slug of FRAME) data.push({ slug, styles: { fill: frameFill, stroke: card, strokeWidth: 1.5 } });
  const scale = height / 400;
  const body = (side: 'front' | 'back') => (
    <Body
      data={data}
      side={side}
      scale={scale}
      border={colors.muscleOutline}
      defaultFill={frameFill}
      defaultStroke={card}
      defaultStrokeWidth={1.5}
      onBodyPartPress={(part) => {
        const group = part.slug && GROUP_OF.get(part.slug);
        if (group) pick(group);
      }}
    />
  );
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
          {body('front')}
          <AppText variant="caption" tone="muted" style={{ marginTop: -Math.round(height * 0.055) }}>
            Frente
          </AppText>
        </View>
        <View style={styles.figure}>
          {body('back')}
          <AppText variant="caption" tone="muted" style={{ marginTop: -Math.round(height * 0.055) }}>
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
    gap: 4,
    paddingTop: 12,
    paddingBottom: 14,
  },
  figure: { alignItems: 'center' },
  list: { paddingHorizontal: 10, paddingBottom: 12, gap: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 10,
  },
  rowOn: { backgroundColor: withAlpha(colors.volt, 0.07) },
  rowLabel: { width: 64, fontFamily: fonts.uiMedium, fontSize: 13, color: colors.text },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: unlit, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3, backgroundColor: colors.volt },
  rowSets: { minWidth: 64, textAlign: 'right', fontFamily: fonts.mono, fontSize: 13, color: colors.text },
  rowUnit: { fontFamily: fonts.ui, fontSize: 11, color: colors.textMuted },
  faded: { color: colors.textMuted },
});
