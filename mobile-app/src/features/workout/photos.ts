import { Platform } from 'react-native';

import { isRecord, usePersistentState } from '@/lib/persist';

/**
 * Cover photos for a workout, shown on Hoje and Treinar. The PT picks one per workout in the plan editor;
 * otherwise the workout's focus decides. Photos from Unsplash (Unsplash License), credited in
 * public/workout-photos/CREDITS.txt.
 */
export type PhotoType =
  | 'Peito'
  | 'Costas'
  | 'Pernas'
  | 'Ombros'
  | 'Braços'
  | 'Corpo inteiro'
  | 'Cardio'
  | 'Mobilidade'
  | 'Core';

export type WorkoutPhoto = { id: string; type: PhotoType };

export const photoTypes: PhotoType[] = ['Peito', 'Costas', 'Pernas', 'Ombros', 'Braços', 'Corpo inteiro', 'Cardio', 'Mobilidade', 'Core'];

export const workoutPhotos: WorkoutPhoto[] = [
  { id: 'peito-supino', type: 'Peito' },
  { id: 'peito-inclinado', type: 'Peito' },
  { id: 'costas-puxada', type: 'Costas' },
  { id: 'costas-remada', type: 'Costas' },
  { id: 'costas-remada-t', type: 'Costas' },
  { id: 'pernas-agachamento', type: 'Pernas' },
  { id: 'pernas-leg-press', type: 'Pernas' },
  { id: 'pernas-peso-morto', type: 'Pernas' },
  { id: 'ombros-halteres', type: 'Ombros' },
  { id: 'ombros-barra', type: 'Ombros' },
  { id: 'bracos-rosca', type: 'Braços' },
  { id: 'bracos-halteres', type: 'Braços' },
  { id: 'corpo-kettlebell', type: 'Corpo inteiro' },
  { id: 'corpo-barra', type: 'Corpo inteiro' },
  { id: 'cardio-passadeira', type: 'Cardio' },
  { id: 'mobilidade-alongar', type: 'Mobilidade' },
  { id: 'mobilidade-tapete', type: 'Mobilidade' },
  { id: 'core-roda', type: 'Core' },
];

const BASE = Platform.OS === 'web' ? '' : 'https://trakio-app.vercel.app';

export const photoUri = (id: string) => `${BASE}/workout-photos/${id}.jpg`;

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

/** First photo whose type appears in the workout's focus ("Peito", "Pernas e glúteos"…), else a full-body one. */
export function defaultPhotoFor(focus: string): string {
  const f = normalize(focus);
  const type = photoTypes.find((t) => f.includes(normalize(t))) ?? (f.includes('braco') ? 'Braços' : 'Corpo inteiro');
  return (workoutPhotos.find((p) => p.type === type) ?? workoutPhotos[0]).id;
}

/** "Treino A · Peito", "Treino A" and the short "C · Pernas" name the same workout as "Treino A"/"Treino C". */
export function workoutKey(title: string): string {
  const key = normalize(title.split('·')[0]);
  return /^[a-z]$/.test(key) ? `treino ${key}` : key;
}

/**
 * Photos the PT picked, by workout title. Kept on the phone for every account, so a student signed in
 * here sees them; with the server this comes with the student's plan.
 */
type Choices = Record<string, string>;
const KEY = 'trakio.workoutPhotos';
const initial = (): Choices => ({});
const parse = (raw: unknown): Choices | null => (isRecord(raw) ? (raw as Choices) : null);

export function useWorkoutPhotos() {
  const [choices, setChoices] = usePersistentState(KEY, initial, parse);
  const photoFor = (title: string, focus: string) => choices[workoutKey(title)] ?? defaultPhotoFor(focus);
  const remember = (entries: { title: string; photoId?: string | null }[]) =>
    setChoices((all) => {
      const next = { ...all };
      for (const e of entries) if (e.photoId) next[workoutKey(e.title)] = e.photoId;
      return next;
    });
  return { photoFor, remember };
}
