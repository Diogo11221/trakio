import { useState } from 'react';

import { SegmentedControl } from '@/components/SegmentedControl';
import { restartApp, systemScheme, writePreference } from '@/theme/scheme';
import type { ThemePreference } from '@/theme/schemeTypes';
import { scheme, themePreference } from '@/theme/tokens';

const OPTIONS = [
  { value: 'system', label: 'Sistema' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
] as const;

/** Sistema / Claro / Escuro. The palette is fixed per launch, so a change that needs the other one restarts the app. */
export function AppearancePicker() {
  const [value, setValue] = useState<ThemePreference>(themePreference);

  const choose = (next: ThemePreference) => {
    setValue(next);
    writePreference(next);
    const wanted = next === 'system' ? systemScheme() : next;
    // Let the thumb finish its slide before the app repaints.
    if (wanted !== scheme) setTimeout(restartApp, 280);
  };

  return <SegmentedControl options={OPTIONS} value={value} onChange={choose} size="sm" />;
}
