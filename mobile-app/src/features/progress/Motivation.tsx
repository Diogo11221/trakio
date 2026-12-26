import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Icon } from '@/components/Icon';
import { Card, CardRow } from '@/components/Surface';
import type { RankRow, Streak } from '@/features/progress/streak';
import { colors, fonts, withAlpha } from '@/theme/tokens';

const weeksLabel = (n: number) => (n === 1 ? '1 semana' : `${n} semanas`);
const workoutsLabel = (n: number) => (n === 1 ? '1 treino' : `${n} treinos`);

/** Ofensiva: weeks in a row with a workout, the last eight weeks, and this week's goal. */
export function StreakCard({ streak, goal }: { streak: Streak; goal: number }) {
  const lit = streak.weeks > 0;
  return (
    <Card style={styles.card}>
      <View style={styles.streakTop}>
        <View style={[styles.flame, lit && styles.flameLit]}>
          <Icon name={lit ? 'flame' : 'flameOff'} size={26} />
        </View>
        <View style={styles.flex}>
          <AppText variant="caption" tone="muted">
            Ofensiva
          </AppText>
          <AppText style={styles.streakValue}>{lit ? `${weeksLabel(streak.weeks)} seguidas` : 'Por começar'}</AppText>
        </View>
        {streak.best > streak.weeks ? (
          <AppText variant="caption" tone="muted">
            Melhor: {streak.best}
          </AppText>
        ) : null}
      </View>

      <View style={styles.weeks} accessibilityLabel="Últimas 8 semanas">
        {streak.recent.map((trained, i) => (
          <View
            key={i}
            style={[styles.week, trained && styles.weekOn, i === streak.recent.length - 1 && styles.weekNow]}
          />
        ))}
      </View>

      <View style={styles.goalRow}>
        <AppText variant="small" tone="muted" style={styles.flex}>
          {streak.thisWeek === 0
            ? lit
              ? 'Treina esta semana para manteres a ofensiva.'
              : 'Faz um treino esta semana para começares.'
            : `Esta semana: ${streak.thisWeek} de ${goal} treinos`}
        </AppText>
        <View style={styles.dots}>
          {Array.from({ length: goal }, (_, i) => (
            <View key={i} style={[styles.dot, i < streak.thisWeek && styles.dotOn]} />
          ))}
        </View>
      </View>
    </Card>
  );
}

/** Weekly ranking with the other students of the same PT. Resets every Monday. */
export function RankingCard({ rows, group }: { rows: RankRow[]; /** "da Rita" */ group: string }) {
  const myPlace = rows.findIndex((r) => r.me);
  // Top five, plus your own row when you are further down.
  const shown = rows.filter((_, i) => i < 5 || i === myPlace);
  return (
    <Card>
      <CardRow style={styles.rankHeader}>
        <AppText style={styles.rankTitle}>Ranking da semana</AppText>
        <AppText variant="caption" tone="muted">
          Alunos {group} · recomeça segunda
        </AppText>
      </CardRow>
      {shown.map((row, i) => {
        const place = rows.indexOf(row) + 1;
        return (
          <CardRow
            key={row.id}
            last={i === shown.length - 1}
            style={[styles.rankRow, row.me && styles.rankMe]}
          >
            <AppText style={[styles.place, place <= 3 && styles.placeTop]}>{place}</AppText>
            <Avatar photoUri={row.photoUri} demoPerson={row.demoPerson} size={36} name={row.name} />
            <View style={styles.flex}>
              <AppText style={styles.rankName} numberOfLines={1}>
                {row.me ? 'Tu' : row.name}
              </AppText>
              <AppText variant="caption" tone="muted">
                {workoutsLabel(row.workouts)} · {row.sets} séries
              </AppText>
            </View>
            {row.streak > 0 ? (
              <View style={styles.rankStreak} accessibilityLabel={`Ofensiva de ${weeksLabel(row.streak)}`}>
                <Icon name="flame" size={14} />
                <AppText style={styles.rankStreakText}>{row.streak}</AppText>
              </View>
            ) : null}
          </CardRow>
        );
      })}
    </Card>
  );
}

/** Small flame with the streak, for Hoje's header. */
export function StreakChip({ weeks }: { weeks: number }) {
  return (
    <View style={styles.chip}>
      <Icon name={weeks > 0 ? 'flame' : 'flameOff'} size={16} />
      <AppText style={[styles.chipText, weeks === 0 && { color: colors.textMuted }]}>{weeks}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { padding: 16, gap: 16 },
  streakTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flame: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
  },
  flameLit: { backgroundColor: withAlpha(colors.volt, 0.1) },
  streakValue: { fontFamily: fonts.displayBold, fontSize: 22, color: colors.text, marginTop: 2 },
  weeks: { flexDirection: 'row', gap: 6 },
  week: { flex: 1, height: 8, borderRadius: 4, backgroundColor: colors.placeholder },
  weekOn: { backgroundColor: colors.volt },
  weekNow: { borderWidth: 1, borderColor: colors.text },
  goalRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dots: { flexDirection: 'row', gap: 5 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.placeholder },
  dotOn: { backgroundColor: colors.volt },
  rankHeader: { gap: 2, alignItems: 'flex-start', flexDirection: 'column', paddingHorizontal: 16, paddingVertical: 14 },
  rankTitle: { fontFamily: fonts.uiSemiBold, fontSize: 15, color: colors.text },
  rankRow: { paddingHorizontal: 16, paddingVertical: 11 },
  rankMe: { backgroundColor: withAlpha(colors.volt, 0.06) },
  place: { width: 18, textAlign: 'center', fontFamily: fonts.mono, fontSize: 13, color: colors.textMuted },
  placeTop: { color: colors.volt },
  rankName: { fontFamily: fonts.uiMedium, fontSize: 14, color: colors.text },
  rankStreak: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rankStreakText: { fontFamily: fonts.mono, fontSize: 13, color: colors.text },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: { fontFamily: fonts.mono, fontSize: 13, color: colors.text },
});
