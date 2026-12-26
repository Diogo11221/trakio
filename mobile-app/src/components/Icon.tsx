import { Image, type ImageSource } from 'expo-image';
import type { StyleProp, ImageStyle } from 'react-native';

import { colors, scheme, type Palette } from '@/theme/tokens';

/** Every static icon exported from the Figma file, keyed by a readable name. */
export const icons = {
  apple: require('@/assets/figma/icon-apple.svg'),
  attachCamera: require('@/assets/figma/attach-camera.svg'),
  attachFile: require('@/assets/figma/attach-file.svg'),
  attachPhotos: require('@/assets/figma/attach-photos.svg'),
  attachWorkout: require('@/assets/figma/attach-workout.svg'),
  bank: require('@/assets/figma/icon-bank.svg'),
  card: require('@/assets/figma/icon-card.svg'),
  expand: require('@/assets/figma/icon-expand.svg'),
  file: require('@/assets/figma/icon-file.svg'),
  more: require('@/assets/figma/icon-more.svg'),
  plan: require('@/assets/figma/icon-plan.svg'),
  plus: require('@/assets/figma/icon-plus.svg'),
  ptTabEarnings: require('@/assets/figma/pt-tab-earnings.svg'),
  ptTabHome: require('@/assets/figma/pt-tab-home.svg'),
  ptTabMessages: require('@/assets/figma/pt-tab-messages.svg'),
  ptTabPlans: require('@/assets/figma/pt-tab-plans.svg'),
  ptTabStudents: require('@/assets/figma/pt-tab-students.svg'),
  send: require('@/assets/figma/icon-send.svg'),
  statusVerified: require('@/assets/figma/status-verified.svg'),
  upload: require('@/assets/figma/icon-upload.svg'),
  arrowRight: require('@/assets/figma/icon-arrow-right.svg'),
  camera: require('@/assets/figma/icon-camera.svg'),
  cameraDark: require('@/assets/figma/icon-camera-dark.svg'),
  checkDark: require('@/assets/figma/icon-check-dark.svg'),
  checkVolt: require('@/assets/figma/icon-check-volt.svg'),
  checkVolt18: require('@/assets/figma/icon-check-volt-18.svg'),
  checkVolt36: require('@/assets/figma/icon-check-volt-36.svg'),
  chevronDown: require('@/assets/figma/icon-chevron-down.svg'),
  chevronLeft: require('@/assets/figma/icon-chevron-left.svg'),
  chevronLeftLarge: require('@/assets/figma/icon-chevron-left-lg.svg'),
  chevronRight: require('@/assets/figma/icon-chevron-right.svg'),
  chevronRightFaint: require('@/assets/figma/icon-chevron-right-faint.svg'),
  chevronRightSmall: require('@/assets/figma/icon-chevron-right-small.svg'),
  close: require('@/assets/figma/icon-close.svg'),
  closeLight: require('@/assets/figma/icon-close-light.svg'),
  dateNext: require('@/assets/figma/icon-date-next.svg'),
  datePrev: require('@/assets/figma/icon-date-prev.svg'),
  done: require('@/assets/figma/icon-done.svg'),
  dotGreen: require('@/assets/figma/dot-green.svg'),
  dotVolt: require('@/assets/figma/dot-volt.svg'),
  drag: require('@/assets/figma/icon-drag.svg'),
  dumbbell: require('@/assets/figma/icon-dumbbell.svg'),
  dumbbellMuted: require('@/assets/figma/icon-dumbbell-muted.svg'),
  google: require('@/assets/figma/icon-google.svg'),
  heart: require('@/assets/figma/icon-heart.svg'),
  info: require('@/assets/figma/icon-info.svg'),
  lock: require('@/assets/figma/icon-lock.svg'),
  logoRing: require('@/assets/figma/logo-ring.svg'),
  mic: require('@/assets/figma/icon-mic.svg'),
  search: require('@/assets/figma/icon-search.svg'),
  share: require('@/assets/figma/icon-share.svg'),
  skip: require('@/assets/figma/icon-skip.svg'),
  star: require('@/assets/figma/icon-star.svg'),
  starFilled: require('@/assets/figma/icon-star-filled.svg'),
  statusDone: require('@/assets/figma/status-done.svg'),
  statusPostponed: require('@/assets/figma/status-postponed.svg'),
  tabNutrition: require('@/assets/figma/tab-nutrition.svg'),
  tabProfile: require('@/assets/figma/tab-profile.svg'),
  tabProgress: require('@/assets/figma/tab-progress.svg'),
  tabToday: require('@/assets/figma/tab-today.svg'),
  tabTrain: require('@/assets/figma/tab-train.svg'),
  trophy: require('@/assets/figma/icon-trophy.svg'),
  flame: require('@/assets/icons/flame.svg'),
  flameOff: require('@/assets/icons/flame-off.svg'),
  users: require('@/assets/figma/icon-users.svg'),
  verified: require('@/assets/figma/icon-verified.svg'),
} satisfies Record<string, ImageSource>;

export type IconName = keyof typeof icons;

/**
 * The SVGs are drawn in the dark theme's colours. In the light theme each monochrome icon is tinted with
 * the token its colour stands for; the few with two colours have a light copy instead.
 */
const themeColor: Partial<Record<IconName, keyof Palette>> = {
  apple: 'bg',
  attachCamera: 'text',
  attachFile: 'text',
  attachPhotos: 'text',
  attachWorkout: 'text',
  bank: 'textSoft',
  card: 'textSoft',
  expand: 'textFaint',
  file: 'bg',
  more: 'textSoft',
  plan: 'textSoft',
  plus: 'text',
  ptTabEarnings: 'textMuted',
  ptTabHome: 'volt',
  ptTabMessages: 'textMuted',
  ptTabPlans: 'textMuted',
  ptTabStudents: 'textMuted',
  send: 'bg',
  upload: 'textMuted',
  arrowRight: 'bg',
  camera: 'textSoft',
  cameraDark: 'bg',
  checkDark: 'bg',
  checkVolt: 'volt',
  checkVolt18: 'volt',
  checkVolt36: 'volt',
  chevronDown: 'textMuted',
  chevronLeft: 'text',
  chevronLeftLarge: 'text',
  chevronRight: 'textMuted',
  chevronRightFaint: 'textFaint',
  chevronRightSmall: 'textMuted',
  close: 'textMuted',
  closeLight: 'textSoft',
  dateNext: 'borderStrong',
  datePrev: 'textMuted',
  done: 'volt',
  dotGreen: 'success',
  dotVolt: 'volt',
  drag: 'textFaint',
  dumbbell: 'volt',
  dumbbellMuted: 'textMuted',
  heart: 'textMuted',
  info: 'textMuted',
  lock: 'textMuted',
  mic: 'textSoft',
  search: 'textMuted',
  share: 'text',
  skip: 'text',
  star: 'textSoft',
  starFilled: 'text',
  statusDone: 'volt',
  statusPostponed: 'textMuted',
  tabNutrition: 'textMuted',
  tabProfile: 'textMuted',
  tabProgress: 'textMuted',
  tabToday: 'volt',
  tabTrain: 'textMuted',
  trophy: 'volt',
  flame: 'volt',
  flameOff: 'textFaint',
  users: 'textSoft',
};

const lightVariants: Partial<Record<IconName, ImageSource>> = {
  logoRing: require('@/assets/figma/light/logo-ring.svg'),
  statusVerified: require('@/assets/figma/light/status-verified.svg'),
  verified: require('@/assets/figma/light/icon-verified.svg'),
};

type IconProps = {
  name: IconName;
  size: number;
  /** Re-tints a monochrome icon, e.g. a tab glyph going from muted to Volt. */
  tint?: string;
  style?: StyleProp<ImageStyle>;
};

export function Icon({ name, size, tint, style }: IconProps) {
  const light = scheme === 'light';
  const token = themeColor[name];
  return (
    <Image
      source={(light && lightVariants[name]) || icons[name]}
      style={[{ width: size, height: size }, style]}
      tintColor={tint ?? (light && token ? colors[token] : undefined)}
      contentFit="contain"
      transition={0}
      accessible={false}
    />
  );
}
