import type { ColorScheme, ThemePreference } from './schemeTypes';

/** Same key the inline script in public/index.html reads to paint the page before the app loads. */
const KEY = 'trakio.theme';
const query = () => window.matchMedia('(prefers-color-scheme: light)');

export function readPreference(): ThemePreference {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
}

export function writePreference(preference: ThemePreference) {
  try {
    if (preference === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, preference);
  } catch {
    // Private mode: the app keeps following the system next time.
  }
}

export function systemScheme(): ColorScheme {
  return typeof window !== 'undefined' && query().matches ? 'light' : 'dark';
}

export function onSystemSchemeChange(listener: () => void) {
  const media = query();
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
}

/** Styles are created once per launch, so a new palette needs a fresh start. Skip the logo intro on it. */
export function restartApp() {
  try {
    sessionStorage.setItem('trakio.skipIntro', '1');
  } catch {
    // The intro plays again: harmless.
  }
  window.location.reload();
}

/** True once after restartApp(), so a theme change does not replay the logo intro. */
export function consumeSkipIntro() {
  try {
    const skip = sessionStorage.getItem('trakio.skipIntro') === '1';
    sessionStorage.removeItem('trakio.skipIntro');
    return skip;
  } catch {
    return false;
  }
}
