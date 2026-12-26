import { Appearance, DevSettings } from 'react-native';
import Storage from 'expo-sqlite/kv-store';

import type { ColorScheme, ThemePreference } from './schemeTypes';

const KEY = 'trakio.theme';

/** Read synchronously: the palette is chosen before any screen's styles are created. */
export function readPreference(): ThemePreference {
  try {
    const value = Storage.getItemSync(KEY);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
}

export function writePreference(preference: ThemePreference) {
  try {
    if (preference === 'system') Storage.removeItemSync(KEY);
    else Storage.setItemSync(KEY, preference);
  } catch {
    // Not saved: the app keeps following the system next time.
  }
}

export function systemScheme(): ColorScheme {
  return Appearance.getColorScheme() === 'light' ? 'light' : 'dark';
}

export function onSystemSchemeChange(listener: () => void) {
  const subscription = Appearance.addChangeListener(listener);
  return () => subscription.remove();
}

/** Styles are created once per launch, so a new palette needs a fresh start. */
export function restartApp() {
  DevSettings.reload();
}

/** Native restarts always show the intro. */
export function consumeSkipIntro() {
  return false;
}
