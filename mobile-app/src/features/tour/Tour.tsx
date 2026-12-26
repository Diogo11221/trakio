import { router, type Href } from 'expo-router';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
  type RefObject,
} from 'react';
import { Platform, Pressable, StyleSheet, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { PressableScale } from '@/components/PressableScale';
import { tourSteps, type TourRole, type TourStep } from '@/features/tour/steps';
import { haptics } from '@/lib/haptics';
import { colors, fonts } from '@/theme/tokens';

type Rect = { x: number; y: number; width: number; height: number };
type ViewRef = ComponentRef<typeof View>;

type TourContextValue = {
  register: (id: string, ref: RefObject<ViewRef | null>) => () => void;
  start: (role: TourRole) => void;
};

const TourContext = createContext<TourContextValue | null>(null);

/** Around the highlighted element. */
const PAD = 6;
const RADIUS = 16;
/** Keep clear of the tab bar when deciding whether something is on screen. */
const TAB_BAR = 84;

/**
 * Guided tour over the real screens: dims everything except one element at a time
 * (a tab, a card, a button), explains it, and moves to the next tab on its own.
 */
export function TourProvider({ children }: { children: ReactNode }) {
  const targets = useRef(new Map<string, RefObject<ViewRef | null>>());
  const [steps, setSteps] = useState<TourStep[] | null>(null);
  const [index, setIndex] = useState(0);
  // null while looking for the element; 'none' when it never showed up.
  const [rect, setRect] = useState<Rect | 'none' | null>(null);
  const { height } = useWindowDimensions();

  const register = useCallback((id: string, ref: RefObject<ViewRef | null>) => {
    targets.current.set(id, ref);
    return () => {
      if (targets.current.get(id) === ref) targets.current.delete(id);
    };
  }, []);

  const start = useCallback((role: TourRole) => {
    setIndex(0);
    setRect(null);
    setSteps(tourSteps[role]);
  }, []);

  const step = steps?.[index];

  useEffect(() => {
    if (!step) return;
    let cancelled = false;
    let tries = 0;
    let scrolled = false;
    let last: Rect | null = null;
    let stable = 0;
    if (step.route) router.navigate(step.route as Href);

    const find = () => {
      if (cancelled) return;
      const node = targets.current.get(step.target)?.current;
      if (node) {
        node.measureInWindow((x: number, y: number, width: number, height_: number) => {
          if (cancelled) return;
          if (width > 0 && height_ > 0) {
            const offscreen = y < 0 || y + height_ > height - TAB_BAR;
            const element = node as unknown as { scrollIntoView?: (o: object) => void };
            if (offscreen && !scrolled && Platform.OS === 'web' && element.scrollIntoView) {
              scrolled = true;
              element.scrollIntoView({ block: 'center' });
              last = null;
              setTimeout(find, 150);
              return;
            }
            // Cards rise into place when a tab opens: wait until it stops moving.
            const moved = !last || Math.abs(last.y - y) > 0.5 || Math.abs(last.height - height_) > 0.5;
            stable = moved ? 0 : stable + 1;
            last = { x, y, width, height: height_ };
            if (stable < 2) {
              retry();
              return;
            }
            setRect(last);
            watch();
            return;
          }
          retry();
        });
        return;
      }
      retry();
    };
    // Keep following the element: some cards start their entrance animation late.
    const watch = () => {
      setTimeout(() => {
        if (cancelled) return;
        const node = targets.current.get(step.target)?.current;
        if (!node) return;
        node.measureInWindow((x: number, y: number, width: number, height_: number) => {
          if (cancelled) return;
          if (width > 0 && last && (Math.abs(last.y - y) > 1 || Math.abs(last.x - x) > 1 || Math.abs(last.height - height_) > 1)) {
            last = { x, y, width, height: height_ };
            setRect(last);
          }
          watch();
        });
      }, 250);
    };
    const retry = () => {
      tries += 1;
      if (tries < 40) setTimeout(find, 90);
      else setRect(last ?? 'none');
    };
    const first = setTimeout(find, step.route ? 350 : 60);
    return () => {
      cancelled = true;
      clearTimeout(first);
    };
  }, [height, step]);

  const finish = useCallback(() => {
    setSteps(null);
    setRect(null);
  }, []);

  const next = useCallback(() => {
    if (!steps) return;
    haptics.tick();
    if (index >= steps.length - 1) finish();
    else {
      setRect(null);
      setIndex(index + 1);
    }
  }, [finish, index, steps]);

  const value = useMemo(() => ({ register, start }), [register, start]);

  return (
    <TourContext.Provider value={value}>
      {children}
      {steps && step ? (
        <TourOverlay step={step} index={index} count={steps.length} rect={rect} onNext={next} onSkip={finish} />
      ) : null}
    </TourContext.Provider>
  );
}

export function useTour() {
  const ctx = useContext(TourContext);
  if (!ctx) throw new Error('useTour must be used inside <TourProvider>');
  return ctx;
}

/** Marks an element the tour can point at. */
export function TourTarget({ id, children, style }: { id: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const ctx = useContext(TourContext);
  const ref = useRef<ViewRef>(null);
  useEffect(() => ctx?.register(id, ref), [ctx, id]);
  return (
    <View ref={ref} collapsable={false} style={style}>
      {children}
    </View>
  );
}

function TourOverlay({
  step,
  index,
  count,
  rect,
  onNext,
  onSkip,
}: {
  step: TourStep;
  index: number;
  count: number;
  rect: Rect | 'none' | null;
  onNext: () => void;
  onSkip: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.set(withRepeat(withTiming(1, { duration: 1400, easing: Easing.out(Easing.quad) }), -1));
  }, [pulse]);

  const hole = rect && rect !== 'none' ? rect : null;
  const h = hole
    ? {
        x: Math.max(4, hole.x - PAD),
        y: Math.max(4, hole.y - PAD),
        w: Math.min(width - 8, hole.width + PAD * 2),
        h: hole.height + PAD * 2,
      }
    : null;
  const r = h ? Math.min(RADIUS, h.h / 2, h.w / 2) : 0;

  // Full screen with a rounded hole cut out (even-odd fill).
  const path = h
    ? `M0 0H${width}V${height}H0Z M${h.x + r} ${h.y}H${h.x + h.w - r}A${r} ${r} 0 0 1 ${h.x + h.w} ${h.y + r}V${h.y + h.h - r}A${r} ${r} 0 0 1 ${h.x + h.w - r} ${h.y + h.h}H${h.x + r}A${r} ${r} 0 0 1 ${h.x} ${h.y + h.h - r}V${h.y + r}A${r} ${r} 0 0 1 ${h.x + r} ${h.y}Z`
    : `M0 0H${width}V${height}H0Z`;

  const ringStyle = useAnimatedStyle(() => ({
    opacity: 0.9 * (1 - pulse.get()),
    transform: [{ scale: 1 + pulse.get() * 0.06 }],
  }));

  // Card below the element when it sits in the top half, above it otherwise.
  const cardWidth = Math.min(360, width - 32);
  const below = h ? h.y + h.h / 2 < height / 2 : true;
  const cardStyle: ViewStyle = h
    ? below
      ? { top: h.y + h.h + 14 }
      : { bottom: height - h.y + 14 }
    : { top: height / 2 - 110 };

  const last = index === count - 1;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Blocks taps on the app underneath while the tour is open. */}
      <Pressable style={StyleSheet.absoluteFill} onPress={() => undefined} accessible={false}>
        <Svg width={width} height={height}>
          <Path d={path} fill={colors.tourScrim} fillRule="evenodd" />
        </Svg>
      </Pressable>

      {h ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.ring, { left: h.x, top: h.y, width: h.w, height: h.h, borderRadius: r }, ringStyle]}
        />
      ) : null}
      {h ? (
        <View
          pointerEvents="none"
          style={[styles.edge, { left: h.x, top: h.y, width: h.w, height: h.h, borderRadius: r }]}
        />
      ) : null}

      {rect ? (
        <Animated.View
          key={index}
          entering={FadeIn.duration(220)}
          exiting={FadeOut.duration(120)}
          style={[styles.card, { width: cardWidth, left: (width - cardWidth) / 2 }, cardStyle]}
          accessibilityViewIsModal
        >
          <View style={styles.cardTop}>
            <AppText variant="caption" tone="volt">
              {index + 1} de {count}
            </AppText>
            <PressableScale onPress={onSkip} haptic="tap" accessibilityRole="button" style={styles.skip}>
              <AppText variant="caption" tone="muted">
                Sair da visita
              </AppText>
            </PressableScale>
          </View>
          <AppText style={styles.title}>{step.title}</AppText>
          <AppText variant="small" tone="soft" style={styles.text}>
            {step.text}
          </AppText>
          <View style={styles.progress}>
            {Array.from({ length: count }, (_, i) => (
              <View key={i} style={[styles.bar, i <= index && styles.barOn]} />
            ))}
          </View>
          <Button label={last ? 'Terminar' : 'Seguinte'} height={44} onPress={onNext} haptic={null} />
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { position: 'absolute', borderWidth: 2, borderColor: colors.volt },
  edge: { position: 'absolute', borderWidth: 1.5, borderColor: colors.voltBorder },
  card: {
    position: 'absolute',
    gap: 8,
    padding: 18,
    borderRadius: 20,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  skip: { paddingVertical: 4, paddingLeft: 12 },
  title: { fontFamily: fonts.displayBold, fontSize: 20, lineHeight: 26, color: colors.text },
  text: { lineHeight: 20 },
  progress: { flexDirection: 'row', gap: 4, marginTop: 6, marginBottom: 6 },
  bar: { flex: 1, height: 3, borderRadius: 2, backgroundColor: colors.border },
  barOn: { backgroundColor: colors.volt },
});
