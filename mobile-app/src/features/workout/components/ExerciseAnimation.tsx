import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { demoFrames } from '@/features/workout/demos';
import { colors } from '@/theme/tokens';

/** How long each position stays on screen, like a two-frame GIF. */
const HOLD = 900;

// One clock for every animation on screen, so a grid of them moves in step and costs one timer.
let frame = 0;
const listeners = new Set<(frame: number) => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function subscribe(listener: (frame: number) => void) {
  listeners.add(listener);
  timer ??= setInterval(() => {
    frame = frame === 0 ? 1 : 0;
    listeners.forEach((l) => l(frame));
  }, HOLD);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

function useFrame(playing: boolean) {
  const [current, setCurrent] = useState(frame);
  useEffect(() => (playing ? subscribe(setCurrent) : undefined), [playing]);
  return playing ? current : 1;
}

type ExerciseAnimationProps = {
  demoId: string;
  /** Paused shows the end position. */
  playing?: boolean;
  tint?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

/** The exercise's start and end positions, shown in turn. Both are loaded up front so the swap never flickers. */
export function ExerciseAnimation({ demoId, playing = true, tint = colors.text, style, accessibilityLabel }: ExerciseAnimationProps) {
  const reduced = useReducedMotion();
  const shown = useFrame(playing && !reduced);
  const frames = demoFrames(demoId);

  return (
    <View
      style={[styles.root, style]}
      accessible={!!accessibilityLabel}
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
    >
      {frames.map((uri, i) => (
        <Image
          key={uri}
          source={{ uri }}
          style={[StyleSheet.absoluteFill, { opacity: shown === i ? 1 : 0 }]}
          contentFit="contain"
          tintColor={tint}
          transition={0}
          cachePolicy="memory-disk"
          accessible={false}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { overflow: 'hidden' },
});
