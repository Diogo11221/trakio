/**
 * Trakio design tokens — mirrors the "Trakio Tokens" variables in Figma
 * ("Trakio — Design") and `landing-page/src/styles/tokens.css`.
 */
import { readPreference, systemScheme } from './scheme';
import type { ColorScheme } from './schemeTypes';

const darkColors = {
  bg: '#0B0C0E',
  surface: '#14161A',
  surfaceRaised: '#1C1F25',
  input: '#0F1114',
  border: '#23262E',
  borderStrong: '#2E323B',
  text: '#F4F5F7',
  textSoft: '#C7CCD4',
  textMuted: '#8E95A2',
  textFaint: '#5C626E',
  /** Accent. Text and icons drawn on it use `bg`. */
  volt: '#D4FF00',
  viewport3d: '#141819',
  ringTrack: '#17191D',
  success: '#3DB361',
  tabBar: 'rgba(15, 17, 20, 0.94)',
  /** tabBar as drawn over bg, for places that cannot be translucent. */
  tabBarSolid: '#0F1114',
  /** Loading placeholders: a step lighter than a card so the shape reads. */
  placeholder: '#2A2E36',
  /** Muscle map: muscles not trained, head/hands/joints, and the outline. */
  muscleUnlit: '#2A2F37',
  muscleFrame: '#20242B',
  muscleOutline: '#3A404A',
  scrim: 'rgba(0, 0, 0, 0.62)',
  /** Tour spotlight: everything but the highlighted control. */
  tourScrim: 'rgba(5, 6, 8, 0.78)',
  glass: 'rgba(0, 0, 0, 0.45)',
  glassBorder: 'rgba(255, 255, 255, 0.1)',
  voltBorder: 'rgba(212, 255, 0, 0.6)',
  voltBorderSoft: 'rgba(212, 255, 0, 0.35)',
};

export type Palette = Record<keyof typeof darkColors, string>;

/**
 * Light theme. Lime on white is unreadable (contrast 1.2:1), so the accent becomes a blue that
 * carries white text (5.2:1) — every place that draws on the accent already uses `bg` for it.
 */
const lightColors: Palette = {
  bg: '#F4F5F7',
  surface: '#FFFFFF',
  surfaceRaised: '#EDEFF3',
  input: '#F0F2F5',
  border: '#E2E5EA',
  borderStrong: '#D2D6DD',
  text: '#0E1116',
  textSoft: '#363C46',
  textMuted: '#5D6572',
  textFaint: '#8C93A0',
  volt: '#2563EB',
  viewport3d: '#EEF1F5',
  ringTrack: '#E5E8ED',
  success: '#1E9A4E',
  tabBar: 'rgba(255, 255, 255, 0.94)',
  tabBarSolid: '#FFFFFF',
  placeholder: '#E3E6EB',
  muscleUnlit: '#D5DAE1',
  muscleFrame: '#E6E9EE',
  muscleOutline: '#C3C9D2',
  scrim: 'rgba(14, 17, 22, 0.42)',
  tourScrim: 'rgba(14, 17, 22, 0.62)',
  /** Buttons over photos: frosted white with dark icons, like iOS. */
  glass: 'rgba(255, 255, 255, 0.8)',
  glassBorder: 'rgba(14, 17, 22, 0.08)',
  voltBorder: 'rgba(37, 99, 235, 0.6)',
  voltBorderSoft: 'rgba(37, 99, 235, 0.35)',
};

/** What the person chose in Perfil → Aparência, or the phone's setting. Fixed for the whole launch. */
export const themePreference = readPreference();
export const scheme: ColorScheme = themePreference === 'system' ? systemScheme() : themePreference;

export const colors: Palette = scheme === 'light' ? lightColors : darkColors;

/** `color` (#RRGGBB) at the given opacity. */
export function withAlpha(color: string, alpha: number): string {
  const hex = color.replace('#', '');
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const fonts = {
  display: 'SpaceGrotesk_500Medium',
  displayBold: 'SpaceGrotesk_700Bold',
  ui: 'Inter_400Regular',
  uiMedium: 'Inter_500Medium',
  uiSemiBold: 'Inter_600SemiBold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
} as const;

export const radii = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 20,
  sheet: 28,
  pill: 999,
} as const;

/** Horizontal page padding used by every client screen in Figma. */
export const pagePadding = 20;

/**
 * Motion presets — springs are clamped so nothing overshoots its target:
 * movement settles like a damped physical object instead of bouncing.
 */
export const springs = {
  press: { damping: 30, stiffness: 520, mass: 0.6, overshootClamping: true },
  snappy: { damping: 28, stiffness: 280, overshootClamping: true },
  gentle: { damping: 30, stiffness: 160, overshootClamping: true },
  sheet: { damping: 32, stiffness: 260, mass: 0.9, overshootClamping: true },
} as const;

export const durations = {
  fast: 160,
  base: 260,
  slow: 520,
  ring: 900,
} as const;
