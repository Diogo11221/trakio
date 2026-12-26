import { Platform } from 'react-native';

/**
 * Exercise demonstrations: two drawn positions per exercise (start and end), shown one after the other.
 * Drawings by Everkinetic (everkinetic.com), CC BY-SA 4.0, with the white fill removed so they can be
 * tinted for either theme. Files live in public/exercise-demos/.
 */
export type DemoGroup = 'Peito' | 'Costas' | 'Ombros' | 'Braços' | 'Pernas' | 'Abdominais';

export type ExerciseDemoItem = {
  id: string;
  name: string;
  group: DemoGroup;
  equipment: string;
};

export const DEMO_CREDIT = 'Ilustração: Everkinetic · CC BY-SA 4.0';

export const demoGroups: DemoGroup[] = ['Peito', 'Costas', 'Ombros', 'Braços', 'Pernas', 'Abdominais'];

export const exerciseDemos: ExerciseDemoItem[] = [
  { id: 'supino-plano', name: 'Supino plano', group: 'Peito', equipment: 'Barra' },
  { id: 'supino-inclinado', name: 'Supino inclinado', group: 'Peito', equipment: 'Barra' },
  { id: 'supino-declinado', name: 'Supino declinado', group: 'Peito', equipment: 'Barra' },
  { id: 'supino-halteres', name: 'Supino com halteres', group: 'Peito', equipment: 'Halteres' },
  { id: 'supino-inclinado-halteres', name: 'Supino inclinado com halteres', group: 'Peito', equipment: 'Halteres' },
  { id: 'crucifixo-halteres', name: 'Crucifixo com halteres', group: 'Peito', equipment: 'Halteres' },
  { id: 'crucifixo-polia', name: 'Crucifixo na polia', group: 'Peito', equipment: 'Polia' },
  { id: 'supino-maquina', name: 'Supino na máquina', group: 'Peito', equipment: 'Máquina' },
  { id: 'flexoes', name: 'Flexões', group: 'Peito', equipment: 'Peso corporal' },
  { id: 'paralelas', name: 'Paralelas', group: 'Peito', equipment: 'Peso corporal' },
  { id: 'puxada-frente', name: 'Puxada à frente', group: 'Costas', equipment: 'Polia' },
  { id: 'puxada-pega-v', name: 'Puxada com pega em V', group: 'Costas', equipment: 'Polia' },
  { id: 'elevacoes-barra', name: 'Elevações na barra', group: 'Costas', equipment: 'Peso corporal' },
  { id: 'remada-curvada', name: 'Remada curvada', group: 'Costas', equipment: 'Barra' },
  { id: 'remada-sentado', name: 'Remada sentado', group: 'Costas', equipment: 'Polia' },
  { id: 'remada-t', name: 'Remada em T', group: 'Costas', equipment: 'Barra' },
  { id: 'pullover-polia', name: 'Pullover na polia', group: 'Costas', equipment: 'Polia' },
  { id: 'peso-morto', name: 'Peso morto', group: 'Costas', equipment: 'Barra' },
  { id: 'extensoes-lombares', name: 'Extensões lombares', group: 'Costas', equipment: 'Máquina' },
  { id: 'encolhimentos', name: 'Encolhimentos', group: 'Costas', equipment: 'Barra' },
  { id: 'desenvolvimento-militar', name: 'Desenvolvimento militar', group: 'Ombros', equipment: 'Barra' },
  { id: 'desenvolvimento-inclinado', name: 'Desenvolvimento inclinado com halteres', group: 'Ombros', equipment: 'Halteres' },
  { id: 'remada-posterior', name: 'Remada para deltoide posterior', group: 'Ombros', equipment: 'Halteres' },
  { id: 'elevacoes-laterais', name: 'Elevações laterais', group: 'Ombros', equipment: 'Halteres' },
  { id: 'elevacoes-frontais', name: 'Elevações frontais', group: 'Ombros', equipment: 'Halteres' },
  { id: 'elevacoes-posteriores', name: 'Elevações posteriores', group: 'Ombros', equipment: 'Halteres' },
  { id: 'remada-alta', name: 'Remada alta', group: 'Ombros', equipment: 'Barra' },
  { id: 'rosca-direta', name: 'Rosca direta', group: 'Braços', equipment: 'Barra' },
  { id: 'rosca-martelo', name: 'Rosca martelo', group: 'Braços', equipment: 'Halteres' },
  { id: 'rosca-concentrada', name: 'Rosca concentrada', group: 'Braços', equipment: 'Halteres' },
  { id: 'rosca-scott', name: 'Rosca Scott', group: 'Braços', equipment: 'Barra' },
  { id: 'triceps-corda', name: 'Tríceps na corda', group: 'Braços', equipment: 'Polia' },
  { id: 'triceps-polia', name: 'Tríceps na polia', group: 'Braços', equipment: 'Polia' },
  { id: 'triceps-testa', name: 'Tríceps testa', group: 'Braços', equipment: 'Barra' },
  { id: 'triceps-coice', name: 'Tríceps coice', group: 'Braços', equipment: 'Halteres' },
  { id: 'fundos-banco', name: 'Fundos no banco', group: 'Braços', equipment: 'Peso corporal' },
  { id: 'agachamento', name: 'Agachamento', group: 'Pernas', equipment: 'Barra' },
  { id: 'agachamento-frontal', name: 'Agachamento frontal', group: 'Pernas', equipment: 'Barra' },
  { id: 'hack-squat', name: 'Hack squat', group: 'Pernas', equipment: 'Máquina' },
  { id: 'leg-press', name: 'Leg press', group: 'Pernas', equipment: 'Máquina' },
  { id: 'extensao-pernas', name: 'Extensão de pernas', group: 'Pernas', equipment: 'Máquina' },
  { id: 'curl-femoral', name: 'Curl femoral', group: 'Pernas', equipment: 'Máquina' },
  { id: 'curl-femoral-sentado', name: 'Curl femoral sentado', group: 'Pernas', equipment: 'Máquina' },
  { id: 'peso-morto-romeno', name: 'Peso morto romeno', group: 'Pernas', equipment: 'Barra' },
  { id: 'afundos', name: 'Afundos', group: 'Pernas', equipment: 'Halteres' },
  { id: 'afundos-andar', name: 'Afundos a andar', group: 'Pernas', equipment: 'Halteres' },
  { id: 'subidas-banco', name: 'Subidas ao banco', group: 'Pernas', equipment: 'Halteres' },
  { id: 'ponte-gluteos', name: 'Ponte de glúteos', group: 'Pernas', equipment: 'Peso corporal' },
  { id: 'adutores', name: 'Adutores na máquina', group: 'Pernas', equipment: 'Máquina' },
  { id: 'abdutores', name: 'Abdutores na máquina', group: 'Pernas', equipment: 'Máquina' },
  { id: 'gemeos-pe', name: 'Gémeos em pé', group: 'Pernas', equipment: 'Máquina' },
  { id: 'gemeos-sentado', name: 'Gémeos sentado', group: 'Pernas', equipment: 'Máquina' },
  { id: 'abdominais', name: 'Abdominais', group: 'Abdominais', equipment: 'Peso corporal' },
  { id: 'abdominais-polia', name: 'Abdominais na polia', group: 'Abdominais', equipment: 'Polia' },
  { id: 'roda-abdominal', name: 'Roda abdominal', group: 'Abdominais', equipment: 'Barra' },
  { id: 'elevacao-pernas', name: 'Elevação de pernas', group: 'Abdominais', equipment: 'Peso corporal' },
  { id: 'prancha-lateral', name: 'Prancha lateral', group: 'Abdominais', equipment: 'Peso corporal' },
];

/** The web app serves the files itself; the native app loads them from the published site. */
const BASE = Platform.OS === 'web' ? '' : 'https://trakio-app.vercel.app';

export function demoFrames(id: string): [string, string] {
  return [`${BASE}/exercise-demos/${id}-0.svg`, `${BASE}/exercise-demos/${id}-1.svg`];
}

export function demoById(id: string | null | undefined): ExerciseDemoItem | undefined {
  return id ? exerciseDemos.find((d) => d.id === id) : undefined;
}

/** Default drawing for an exercise the app already knows, by its id or its name. Null when none fits. */
export function defaultDemoFor(exercise: { id?: string; name: string }): string | null {
  const byId = exerciseDemos.find((d) => d.id === exercise.id);
  if (byId) return byId.id;
  const name = exercise.name.trim().toLowerCase();
  const byName = exerciseDemos.find((d) => d.name.toLowerCase() === name);
  if (byName) return byName.id;
  return aliases[exercise.id ?? ''] ?? null;
}

/** App exercises whose id differs from the drawing that shows them. */
const aliases: Record<string, string> = {
  'hip-thrust': 'ponte-gluteos',
};
