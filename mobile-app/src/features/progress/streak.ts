import type { Person } from '@/components/Portrait';
import { startOfWeek, type Session } from '@/features/workout/history';

const WEEK_MS = 7 * 24 * 3600 * 1000;

export type Streak = {
  /** Weeks in a row with at least one workout, counting this week once it has one. */
  weeks: number;
  /** Longest such run in the saved history. */
  best: number;
  /** Workouts finished since Monday. */
  thisWeek: number;
  /** Sets finished since Monday. */
  setsThisWeek: number;
  /** The last 8 weeks, oldest first, this week last: true when at least one workout was done. */
  recent: boolean[];
};

/** Weeks back from this one (0 = this week). Rounded so a daylight saving change does not shift it. */
function weeksAgo(at: number, thisMonday: number): number {
  return Math.round((thisMonday - startOfWeek(new Date(at))) / WEEK_MS);
}

/**
 * Ofensiva: weeks in a row with at least one workout. Rest days are part of training, so it counts weeks,
 * not days, and a week that has not had a workout yet does not break it until it is over.
 */
export function weeklyStreak(sessions: Session[], now: number): Streak {
  const thisMonday = startOfWeek(new Date(now));
  const trained = new Set(sessions.map((s) => weeksAgo(s.finishedAt, thisMonday)));
  const thisWeekSessions = sessions.filter((s) => weeksAgo(s.finishedAt, thisMonday) === 0);

  let weeks = 0;
  for (let i = trained.has(0) ? 0 : 1; trained.has(i); i++) weeks++;

  let best = 0;
  let run = 0;
  const oldest = Math.max(0, ...trained);
  for (let i = oldest; i >= 0; i--) {
    run = trained.has(i) ? run + 1 : 0;
    best = Math.max(best, run);
  }

  return {
    weeks,
    best,
    thisWeek: thisWeekSessions.length,
    setsThisWeek: thisWeekSessions.reduce((sum, s) => sum + s.exercises.reduce((n, e) => n + e.sets.length, 0), 0),
    recent: Array.from({ length: 8 }, (_, i) => trained.has(7 - i)),
  };
}

export type RankRow = {
  id: string;
  name: string;
  photoUri: string | null;
  demoPerson?: Person;
  workouts: number;
  sets: number;
  streak: number;
  me: boolean;
};

/** This week for Rita's demo students, until backend-core shares the group's numbers. */
const demoGroup: { person: Person; name: string; workouts: number; sets: number; streak: number }[] = [
  { person: 'joao', name: 'João', workouts: 3, sets: 48, streak: 11 },
  { person: 'ana', name: 'Ana', workouts: 2, sets: 30, streak: 5 },
  { person: 'carla', name: 'Carla', workouts: 2, sets: 22, streak: 4 },
  { person: 'miguel', name: 'Miguel', workouts: 1, sets: 21, streak: 8 },
  { person: 'pedro', name: 'Pedro', workouts: 1, sets: 16, streak: 9 },
  { person: 'sofia', name: 'Sofia', workouts: 1, sets: 12, streak: 1 },
  { person: 'tomas', name: 'Tomás', workouts: 0, sets: 0, streak: 0 },
];

/**
 * Weekly ranking among the students of the same PT: most workouts first, then most sets.
 * Only Rita has a demo group so far; with any other PT the ranking is just you, and the screen hides it.
 */
export function groupRanking(
  me: { name: string; photoUri: string | null; demoPerson?: Person; streak: Streak },
  trainer: Person | undefined,
): RankRow[] {
  const mine: RankRow = {
    id: 'me',
    name: me.name,
    photoUri: me.photoUri,
    demoPerson: me.demoPerson,
    workouts: me.streak.thisWeek,
    sets: me.streak.setsThisWeek,
    streak: me.streak.weeks,
    me: true,
  };
  const others: RankRow[] =
    trainer === 'rita'
      ? demoGroup
          .filter((s) => s.person !== me.demoPerson)
          .map((s) => ({ id: s.person, name: s.name, photoUri: null, demoPerson: s.person, workouts: s.workouts, sets: s.sets, streak: s.streak, me: false }))
      : [];
  return [mine, ...others].sort((a, b) => b.workouts - a.workouts || b.sets - a.sets || Number(b.me) - Number(a.me));
}
