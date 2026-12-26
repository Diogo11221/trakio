import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { scheme } from '@/theme/tokens';

export type MascotMood = 'idle' | 'thinking' | 'happy' | 'unsure';

/** Grão — a chickpea with a sprout that reads your meals. Drawn with views so it animates the same everywhere. */
export function Mascot({
  size = 96,
  mood = 'idle',
  still = false,
}: {
  size?: number;
  mood?: MascotMood;
  /** No idle bobbing or blinking — for the small avatar next to each message. */
  still?: boolean;
}) {
  const reduceMotion = useReducedMotion() || still;
  const bob = useSharedValue(0);
  const blink = useSharedValue(1);
  const look = useSharedValue(0);
  const tilt = useSharedValue(0);
  const pop = useSharedValue(1);
  const sway = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    bob.set(withRepeat(withSequence(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 1100, easing: Easing.inOut(Easing.sin) })), -1));
    sway.set(withRepeat(withSequence(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }), withTiming(-1, { duration: 1400, easing: Easing.inOut(Easing.sin) })), -1, true));
    blink.set(withRepeat(withSequence(withDelay(2600, withTiming(0.12, { duration: 70 })), withTiming(1, { duration: 110 }), withDelay(1800, withTiming(0.12, { duration: 70 })), withTiming(1, { duration: 110 })), -1));
    return () => {
      cancelAnimation(bob);
      cancelAnimation(sway);
      cancelAnimation(blink);
    };
  }, [blink, bob, reduceMotion, sway]);

  useEffect(() => {
    cancelAnimation(look);
    cancelAnimation(tilt);
    if (mood === 'thinking' && !reduceMotion) {
      // Eyes go side to side, as if reading the plate.
      look.set(withRepeat(withSequence(withTiming(-1, { duration: 520 }), withTiming(1, { duration: 520 })), -1, true));
      tilt.set(withRepeat(withSequence(withTiming(-1, { duration: 900 }), withTiming(1, { duration: 900 })), -1, true));
    } else {
      look.set(withTiming(0, { duration: 200 }));
      tilt.set(withTiming(mood === 'unsure' ? 1 : 0, { duration: 260 }));
    }
    if (mood === 'happy' && !reduceMotion) {
      pop.set(withSequence(withTiming(1.12, { duration: 140 }), withSpring(1, { damping: 7, stiffness: 180 })));
    }
  }, [look, mood, pop, reduceMotion, tilt]);

  const s = size;
  const bodyStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -bob.get() * s * 0.045 },
      { rotate: `${tilt.get() * 6}deg` },
      { scale: pop.get() },
      { scaleY: 1 - bob.get() * 0.015 },
    ],
  }));
  const eyesStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: look.get() * s * 0.035 }, { scaleY: blink.get() }],
  }));
  const sproutStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${sway.get() * 7}deg` }] }));
  const shadowStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: 1 - bob.get() * 0.12 }], opacity: 0.5 - bob.get() * 0.15 }));

  const eyeW = s * 0.1;
  const eyeH = s * 0.15;
  const happy = mood === 'happy';

  return (
    <View style={{ width: s, height: s * 1.12, alignItems: 'center', justifyContent: 'flex-end' }} accessible={false}>
      <Animated.View style={[styles.shadow, { width: s * 0.6, height: s * 0.08, borderRadius: s, bottom: 0 }, shadowStyle]} />
      <Animated.View style={[{ width: s * 0.88, height: s * 0.86, marginBottom: s * 0.05 }, bodyStyle]}>
        {/* Sprout */}
        <Animated.View style={[styles.sprout, { left: s * 0.44 - s * 0.02, top: -s * 0.16, width: s * 0.04, height: s * 0.2, transformOrigin: 'bottom' }, sproutStyle]}>
          <View style={[styles.stem, { width: s * 0.035, height: s * 0.14, borderRadius: s * 0.02 }]} />
          <View style={[styles.leaf, { width: s * 0.17, height: s * 0.09, borderRadius: s * 0.09, left: -s * 0.15, top: -s * 0.02, transform: [{ rotate: '-28deg' }] }]} />
          <View style={[styles.leaf, { width: s * 0.13, height: s * 0.075, borderRadius: s * 0.08, left: s * 0.02, top: s * 0.01, transform: [{ rotate: '24deg' }] }]} />
        </Animated.View>

        {/* Body */}
        <View
          style={[
            styles.body,
            {
              borderTopLeftRadius: s * 0.46,
              borderTopRightRadius: s * 0.42,
              borderBottomLeftRadius: s * 0.4,
              borderBottomRightRadius: s * 0.44,
            },
          ]}
        >
          <View style={[styles.belly, { height: s * 0.34, borderRadius: s * 0.3, bottom: -s * 0.08, left: s * 0.06, right: s * 0.06 }]} />
          <View style={[styles.shine, { width: s * 0.16, height: s * 0.1, borderRadius: s * 0.1, top: s * 0.12, left: s * 0.17, transform: [{ rotate: '-30deg' }] }]} />

          {/* Eyes */}
          <Animated.View style={[styles.eyes, { top: s * 0.3, gap: s * 0.17 }, happy ? null : eyesStyle]}>
            {[0, 1].map((i) =>
              happy ? (
                <View key={i} style={{ width: eyeW * 1.2, height: eyeW * 0.75, borderTopLeftRadius: eyeW, borderTopRightRadius: eyeW, borderTopWidth: s * 0.03, borderLeftWidth: s * 0.03, borderRightWidth: s * 0.03, borderColor: INK, marginTop: eyeH * 0.25 }} />
              ) : (
                <View key={i} style={[styles.eye, { width: eyeW, height: eyeH, borderRadius: eyeW }]}>
                  <View style={[styles.glint, { width: eyeW * 0.38, height: eyeW * 0.38, borderRadius: eyeW, top: eyeH * 0.16, left: eyeW * 0.5 }]} />
                </View>
              ),
            )}
          </Animated.View>

          {/* Cheeks */}
          <View style={[styles.cheek, { width: s * 0.11, height: s * 0.06, borderRadius: s * 0.05, top: s * 0.5, left: s * 0.12 }]} />
          <View style={[styles.cheek, { width: s * 0.11, height: s * 0.06, borderRadius: s * 0.05, top: s * 0.5, right: s * 0.12 }]} />

          {/* Mouth */}
          {happy ? (
            <View style={[styles.mouthOpen, { width: s * 0.17, height: s * 0.1, borderBottomLeftRadius: s * 0.1, borderBottomRightRadius: s * 0.1, top: s * 0.51, left: s * 0.355 }]}>
              <View style={[styles.tongue, { width: s * 0.09, height: s * 0.045, borderRadius: s * 0.05 }]} />
            </View>
          ) : mood === 'thinking' ? (
            <View style={[styles.mouthO, { width: s * 0.06, height: s * 0.06, borderRadius: s * 0.04, top: s * 0.54, left: s * 0.41 }]} />
          ) : (
            <View
              style={[
                styles.mouth,
                {
                  width: s * 0.14,
                  height: s * 0.07,
                  borderBottomWidth: s * 0.028,
                  borderBottomLeftRadius: s * 0.08,
                  borderBottomRightRadius: s * 0.08,
                  top: s * 0.5,
                  left: s * 0.37,
                  transform: mood === 'unsure' ? [{ rotate: '-10deg' }, { scaleY: 0.5 }] : [],
                },
              ]}
            />
          )}
        </View>
      </Animated.View>
    </View>
  );
}

const DARK_GREEN = '#7FA600';
/** Grão keeps his own colours in both themes: a lime chickpea with dark features. */
const LIME = '#D4FF00';
const INK = '#0B0C0E';

const styles = StyleSheet.create({
  shadow: { position: 'absolute', backgroundColor: scheme === 'light' ? 'rgba(14,17,22,0.14)' : 'rgba(0,0,0,0.55)' },
  sprout: { position: 'absolute', alignItems: 'center', justifyContent: 'flex-end', zIndex: 1 },
  stem: { backgroundColor: DARK_GREEN },
  leaf: { position: 'absolute', backgroundColor: '#9BC800' },
  body: { flex: 1, backgroundColor: LIME, overflow: 'hidden' },
  belly: { position: 'absolute', backgroundColor: 'rgba(90,120,0,0.18)' },
  shine: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.55)' },
  eyes: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'center' },
  eye: { backgroundColor: INK },
  glint: { position: 'absolute', backgroundColor: '#FFFFFF' },
  cheek: { position: 'absolute', backgroundColor: 'rgba(255,120,110,0.35)' },
  mouth: { position: 'absolute', borderColor: INK },
  mouthOpen: { position: 'absolute', backgroundColor: INK, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  tongue: { backgroundColor: '#FF7A6E', marginBottom: -2 },
  mouthO: { position: 'absolute', backgroundColor: INK },
});
