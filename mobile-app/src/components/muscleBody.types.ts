export type BodySide = 'front' | 'back';

export type MuscleBodyProps = {
  /** Sets per muscle group this week ("Peito" → 12). Groups left out stay unlit. */
  sets: Map<string, number>;
  /** Height of the 3D viewport. */
  height: number;
  /** Muscle group picked by a tap on the body or on a chip below it. */
  selected: string | null;
  onSelect: (group: string | null) => void;
  accessibilityLabel: string;
};
