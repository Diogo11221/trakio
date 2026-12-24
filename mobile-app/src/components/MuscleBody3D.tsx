import type { MuscleBodyProps } from '@/components/muscleBody.types';

/** The 3D body only runs in the browser (WebGL); the native app keeps the flat front and back map. */
export const supports3D = () => false;

export function MuscleBody3D(_props: MuscleBodyProps) {
  return null;
}
