import { isRecord, usePersistentState } from '@/lib/persist';

/**
 * Drawings a PT picked for exercises, by exercise name. Kept on the phone for every account, so a student
 * signed in here sees what their PT chose; with the server this comes with the student's plan.
 */
type Choices = Record<string, string>;

const KEY = 'trakio.demoChoices';
const initial = (): Choices => ({});
const parse = (raw: unknown): Choices | null => (isRecord(raw) ? (raw as Choices) : null);

export const choiceKey = (name: string) => name.trim().toLowerCase();

export function useDemoChoices() {
  const [choices, setChoices] = usePersistentState(KEY, initial, parse);
  const remember = (entries: { name: string; demoId?: string | null }[]) =>
    setChoices((all) => {
      const next = { ...all };
      for (const e of entries) if (e.demoId) next[choiceKey(e.name)] = e.demoId;
      return next;
    });
  return { choices, remember };
}
