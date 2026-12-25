import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Body, { type ExtendedBodyPart, type Slug } from 'react-native-body-highlighter';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/components/AppText';
import { SegmentedControl } from '@/components/SegmentedControl';
import { haptics } from '@/lib/haptics';
import { colors, fonts, springs } from '@/theme/tokens';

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
const unlit = '#2A2F37';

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
const frameFill = '#20242B';

const volt = (alpha: number) => `rgba(212, 255, 0, ${alpha.toFixed(2)})`;

type Side = 'front' | 'back';
const SIDES = [
  { value: 'front', label: 'Frente' },
  { value: 'back', label: 'Costas' },
] as const;

/** Degrees turned per point dragged. */
const TURN = 0.6;

/** Which side faces the viewer at this angle. */
function facing(angle: number): Side {
  'worklet';
  const r = ((angle % 360) + 360) % 360;
  return r < 90 || r > 270 ? 'front' : 'back';
}

/**
 * The body on a turntable: drag sideways to spin it round, let go and it settles
 * facing front or back. Both drawings sit back to back, like a card.
 */
function Turntable({
  front,
  back,
  height,
  side,
  onSide,
}: {
  front: ReactNode;
  back: ReactNode;
  height: number;
  side: Side;
  onSide: (side: Side) => void;
}) {
  const angle = useSharedValue(0);
  const start = useSharedValue(0);
  /** Where the body is heading, so a switch mid-spin doesn't turn it twice. */
  const goal = useSharedValue(0);
  const reduced = useReducedMotion();

  // A small turn on first show, so it reads as something you can spin.
  useEffect(() => {
    if (reduced) return;
    angle.set(withDelay(900, withSequence(withTiming(-34, { duration: 520 }), withSpring(0, springs.gentle))));
  }, [angle, reduced]);

  // The Frente / Costas switch turns it the short way round.
  useEffect(() => {
    const g = goal.get();
    if (facing(g) === side) return;
    goal.set(g + 180);
    angle.set(withSpring(g + 180, springs.gentle));
  }, [side, angle, goal]);

  const settle = (next: Side) => {
    if (next !== side) haptics.tap();
    onSide(next);
  };

  const pan = usePanGesture({
    // In the browser, leave vertical swipes to the page so it still scrolls over the
    // body. The web handler reads this; it isn't in the public config type.
    // @ts-expect-error internal web-only option
    touchAction: 'pan-y',
    activeOffsetX: [-8, 8],
    failOffsetY: [-12, 12],
    onActivate: () => {
      'worklet';
      start.set(angle.get());
    },
    onUpdate: (e) => {
      'worklet';
      angle.set(start.get() + e.translationX * TURN);
    },
    onDeactivate: (e) => {
      'worklet';
      const target = Math.round((angle.get() + e.velocityX * TURN * 0.18) / 180) * 180;
      goal.set(target);
      angle.set(withSpring(target, springs.gentle));
      scheduleOnRN(settle, facing(target));
    },
  });

  // Both drawings sit back to back; the one facing away is hidden.
  const frontStyle = useAnimatedStyle(() => {
    const a = angle.get();
    // Darker as it turns edge-on, like light falling across it.
    const light = Math.abs(Math.cos((a * Math.PI) / 180));
    return {
      opacity: facing(a) === 'front' ? 0.35 + 0.65 * light : 0,
      transform: [{ perspective: 900 }, { rotateY: `${a}deg` }],
    };
  });
  const backStyle = useAnimatedStyle(() => {
    const a = angle.get();
    const light = Math.abs(Math.cos((a * Math.PI) / 180));
    return {
      opacity: facing(a) === 'back' ? 0.35 + 0.65 * light : 0,
      transform: [{ perspective: 900 }, { rotateY: `${a + 180}deg` }],
    };
  });

  const width = height / 2;
  return (
    <GestureDetector gesture={pan}>
      <View style={{ width: width * 1.6, height, alignItems: 'center' }}>
        <View style={[styles.floor, { width: width * 0.9, top: height * 0.9 }]} />
        <Animated.View style={[styles.face, { width, height }, frontStyle]} pointerEvents={side === 'front' ? 'auto' : 'none'}>
          {front}
        </Animated.View>
        <Animated.View style={[styles.face, { width, height }, backStyle]} pointerEvents={side === 'back' ? 'auto' : 'none'}>
          {back}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

/**
 * Weekly volume on the body: an anatomical front and back drawing, brighter the
 * more sets a group got, on a turntable you can spin; the groups listed with their
 * sets underneath. Tapping a group (on the body or in the list) singles it out.
 */
export function MuscleMap({ title, note, height = 380, muscles = [], accessibilityLabel }: MuscleMapProps) {
  const sets = useMemo(() => new Map(muscles.map((m) => [m.label, Number(m.sets) || 0])), [muscles]);
  const max = Math.max(0, ...sets.values());
  const [selected, setSelected] = useState<string | null>(null);
  const [side, setSide] = useState<Side>('front');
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
      border="#3A404A"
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
        <Turntable front={body('front')} back={body('back')} height={height} side={side} onSide={setSide} />
      </View>
      <View style={styles.controls}>
        <SegmentedControl options={SIDES} value={side} onChange={setSide} size="sm" />
        <AppText variant="caption" tone="muted">
          Arrasta para rodar
        </AppText>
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
  figures: { alignItems: 'center', paddingTop: 10 },
  face: { position: 'absolute', top: 0, backfaceVisibility: 'hidden' },
  floor: {
    position: 'absolute',
    height: 18,
    borderRadius: 999,
    backgroundColor: 'rgba(212, 255, 0, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(212, 255, 0, 0.08)',
    transform: [{ scaleY: 0.6 }],
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 10,
  },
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
