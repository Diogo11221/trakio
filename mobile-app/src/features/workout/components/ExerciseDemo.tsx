import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { choiceKey, useDemoChoices } from '@/features/workout/demoChoices';
import { DEMO_CREDIT, defaultDemoFor } from '@/features/workout/demos';
import { ExerciseAnimation } from '@/features/workout/components/ExerciseAnimation';
import { colors, withAlpha } from '@/theme/tokens';

export const DEMO_HEIGHT = 318;

/**
 * The exercise in two positions, start and end, shown in turn like a GIF. Uses the drawing the PT chose,
 * or the app's default for that exercise. Tap to pause.
 */
export function ExerciseDemo({ id, name }: { id: string; name: string }) {
  const { choices } = useDemoChoices();
  const [playing, setPlaying] = useState(true);
  const demoId = choices[choiceKey(name)] ?? defaultDemoFor({ id, name });

  return (
    <View style={styles.root}>
      {demoId ? (
        <Pressable
          onPress={() => setPlaying((p) => !p)}
          style={styles.stage}
          accessibilityRole="button"
          accessibilityLabel={`Demonstração: ${name}. ${playing ? 'Toca para pausar' : 'Toca para continuar'}`}
        >
          <ExerciseAnimation key={demoId} demoId={demoId} playing={playing} style={styles.drawing} />
        </Pressable>
      ) : (
        <View style={styles.empty}>
          <AppText variant="small" tone="muted">
            Ainda sem demonstração para este exercício
          </AppText>
        </View>
      )}
      <LinearGradient colors={[withAlpha(colors.bg, 0), colors.bg]} style={styles.fadeBottom} pointerEvents="none" />
      {demoId ? (
        <View style={styles.footer} pointerEvents="none">
          <AppText variant="caption" tone="faint">
            {playing ? DEMO_CREDIT : 'Em pausa · toca para continuar'}
          </AppText>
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
  stage: { position: 'absolute', top: 58, left: 0, right: 0, bottom: 34, alignItems: 'center' },
  drawing: { width: '100%', height: '100%' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fadeBottom: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 44 },
  footer: { position: 'absolute', left: 20, right: 20, bottom: 12 },
});

/** Small still of the exercise for lists, on a raised tile; falls back to `fallback` when there is no drawing. */
export function ExerciseThumb({ id, name, size = 48, fallback }: { id: string; name: string; size?: number; fallback?: ReactNode }) {
  const { choices } = useDemoChoices();
  const demoId = choices[choiceKey(name)] ?? defaultDemoFor({ id, name });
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
