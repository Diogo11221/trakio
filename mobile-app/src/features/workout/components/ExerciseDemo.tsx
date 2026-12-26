import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { PressableScale } from '@/components/PressableScale';
import { choiceKey, useDemoChoices } from '@/features/workout/demoChoices';
import { DEMO_CREDIT, defaultDemoFor } from '@/features/workout/demos';
import { ExerciseAnimation } from '@/features/workout/components/ExerciseAnimation';
import { colors, withAlpha } from '@/theme/tokens';

export const DEMO_HEIGHT = 318;

/**
 * The exercise in two positions, start and end, shown in turn like a GIF. Uses the drawing the PT chose,
 * or the app's default for that exercise. The button in the corner pauses it.
 */
/** The drawing for an exercise: the PT's choice on this phone, else the app's default. */
export function useDemoFor(id: string, name: string): string | null {
  const { choices } = useDemoChoices();
  return choices[choiceKey(name)] ?? defaultDemoFor({ id, name });
}

export function ExerciseDemo({ id, name }: { id: string; name: string }) {
  const [playing, setPlaying] = useState(true);
  const demoId = useDemoFor(id, name);

  return (
    <View style={styles.root}>
      {demoId ? (
        <View style={styles.stage}>
          <ExerciseAnimation
            key={demoId}
            demoId={demoId}
            playing={playing}
            style={styles.drawing}
            accessibilityLabel={`Demonstração: ${name}`}
          />
        </View>
      ) : (
        <View style={styles.empty}>
          <AppText variant="small" tone="muted">
            Ainda sem demonstração para este exercício
          </AppText>
        </View>
      )}
      <LinearGradient colors={[withAlpha(colors.bg, 0), colors.bg]} style={styles.fadeBottom} pointerEvents="none" />
      {demoId ? (
        <View style={styles.footer} pointerEvents="box-none">
          <AppText variant="caption" tone="faint" style={styles.credit} numberOfLines={1}>
            {playing ? DEMO_CREDIT : 'Em pausa'}
          </AppText>
          <PressableScale
            onPress={() => setPlaying((p) => !p)}
            haptic="tick"
            style={styles.toggle}
            accessibilityRole="button"
            accessibilityLabel={playing ? 'Pausar demonstração' : 'Continuar demonstração'}
          >
            <PlayPause playing={playing} />
          </PressableScale>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: DEMO_HEIGHT,
    overflow: 'hidden',
    backgroundColor: colors.viewport3d,
  },
  // Clear of the back button and timer at the top.
  stage: { position: 'absolute', top: 58, left: 0, right: 0, bottom: 58, alignItems: 'center' },
  drawing: { width: '100%', height: '100%' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fadeBottom: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 44 },
  footer: {
    position: 'absolute',
    left: 20,
    right: 16,
    bottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  credit: { flex: 1 },
  toggle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
});

/** Shows what a tap does: pause while it moves, play while it is still. */
function PlayPause({ playing }: { playing: boolean }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 14 14">
      {playing ? (
        <>
          <Rect x={2.5} y={1.5} width={3} height={11} rx={1} fill={colors.text} />
          <Rect x={8.5} y={1.5} width={3} height={11} rx={1} fill={colors.text} />
        </>
      ) : (
        <Path d="M4 1.9v10.2c0 .7.8 1.1 1.4.7l7.6-5.1c.5-.3.5-1.1 0-1.4L5.4 1.2C4.8.8 4 1.2 4 1.9z" fill={colors.text} />
      )}
    </Svg>
  );
}

/** Small still of the exercise for lists, on a raised tile; falls back to `fallback` when there is no drawing. */
export function ExerciseThumb({ id, name, size = 48, fallback }: { id: string; name: string; size?: number; fallback?: ReactNode }) {
  const demoId = useDemoFor(id, name);
  if (!demoId) return <>{fallback}</>;
  return (
    <View style={[thumbStyles.tile, { width: size, height: size, borderRadius: size / 4 }]}>
      <ExerciseAnimation demoId={demoId} playing={false} style={thumbStyles.drawing} />
    </View>
  );
}

const thumbStyles = StyleSheet.create({
  tile: { backgroundColor: colors.surfaceRaised, padding: 4 },
  drawing: { flex: 1 },
});
