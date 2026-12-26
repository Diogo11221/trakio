import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors } from '@/theme/tokens';

/** Pages already shown once since the app opened: their data is in memory, so no wait the second time. */
const shown = new Set<string>();

/**
 * True while a page is "fetching" the first time it opens. Data is still on the phone, so this stands in
 * for the request backend-core will make; swap it for the request's loading state then.
 */
export function useFirstLoad(key: string | undefined, ms = 650): boolean {
  const [loading, setLoading] = useState(() => key !== undefined && !shown.has(key));
  useEffect(() => {
    if (!loading || key === undefined) return;
    const timer = setTimeout(() => {
      shown.add(key);
      setLoading(false);
    }, ms);
    return () => clearTimeout(timer);
  }, [key, loading, ms]);
  return loading;
}

/** Wraps a whole skeleton page: one slow pulse for every bone inside. */
export function SkeletonPage({ children, gap = 16 }: { children: ReactNode; gap?: number }) {
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.set(withRepeat(withTiming(0.5, { duration: 800, easing: Easing.inOut(Easing.quad) }), -1, true));
  }, [pulse]);
  const style = useAnimatedStyle(() => ({ opacity: pulse.get() }));
  return (
    <Animated.View
      style={[{ gap }, style]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="A carregar"
    >
      {children}
    </Animated.View>
  );
}

/** A grey placeholder shape. */
export function Bone({
  w = '100%',
  h = 12,
  r = 6,
  style,
}: {
  w?: DimensionValue;
  h?: number;
  r?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.bone, { width: w, height: h, borderRadius: r }, style]} />;
}

/** Placeholder for a Card: same surface and border, rows or free content inside. */
export function SkCard({ children, h, style }: { children?: ReactNode; h?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, h !== undefined && { height: h }, style]}>{children}</View>;
}

/** One list row: optional photo or icon, a title and a detail line, and a short value on the right. */
export function SkRow({
  lead,
  trailing = true,
  last = false,
}: {
  lead?: 'avatar' | 'icon';
  trailing?: boolean;
  last?: boolean;
}) {
  return (
    <View style={[styles.row, !last && styles.rowDivider]}>
      {lead === 'avatar' ? <Bone w={40} h={40} r={20} /> : null}
      {lead === 'icon' ? <Bone w={40} h={40} r={12} /> : null}
      <View style={styles.rowText}>
        <Bone w="55%" h={13} />
        <Bone w="80%" h={10} />
      </View>
      {trailing ? <Bone w={44} h={12} /> : null}
    </View>
  );
}

/** A card holding `count` rows. */
export function SkList({ count, lead, trailing }: { count: number; lead?: 'avatar' | 'icon'; trailing?: boolean }) {
  return (
    <SkCard style={styles.list}>
      {Array.from({ length: count }, (_, i) => (
        <SkRow key={i} lead={lead} trailing={trailing} last={i === count - 1} />
      ))}
    </SkCard>
  );
}

/** Page title, with an optional control on the right (button, picker). */
export function SkTitle({ w = 150, action }: { w?: DimensionValue; action?: number }) {
  return (
    <View style={styles.titleRow}>
      <Bone w={w} h={30} r={8} />
      {action ? <Bone w={action} h={36} r={18} /> : null}
    </View>
  );
}

/** "Quarta, 23 de dezembro / Boa noite, Miguel" with the photo on the right. */
export function SkGreeting() {
  return (
    <View style={styles.titleRow}>
      <View style={styles.greeting}>
        <Bone w={150} h={12} />
        <Bone w={210} h={28} r={8} />
      </View>
      <Bone w={40} h={40} r={20} />
    </View>
  );
}

/** Small section label above a card. */
export function SkLabel({ w = 110 }: { w?: DimensionValue }) {
  return <Bone w={w} h={11} style={styles.label} />;
}

const styles = StyleSheet.create({
  bone: { backgroundColor: colors.placeholder },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  list: { paddingVertical: 0, gap: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowText: { flex: 1, gap: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  greeting: { gap: 10 },
  label: { marginTop: 4 },
});
