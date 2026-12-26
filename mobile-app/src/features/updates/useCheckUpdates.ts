import { useState } from 'react';

import { showAlert } from '@/lib/alert';
import { currentRelease, releaseDate } from '@/features/updates/release';
import { announceUpdate, checkForUpdate } from '@/features/updates/updates';

/** "Verificar atualizações" in the settings: opens the update sheet, or says you're up to date. */
export function useCheckUpdates() {
  const [checking, setChecking] = useState(false);
  const check = async () => {
    if (checking) return;
    setChecking(true);
    try {
      const update = await checkForUpdate();
      if (update) announceUpdate(update);
      else
        showAlert(
          'Tens a versão mais recente',
          `Versão ${currentRelease.version}${currentRelease.date ? ` · ${releaseDate(currentRelease)}` : ''}`,
        );
    } catch {
      showAlert('Não foi possível verificar', 'Confirma que tens internet e tenta outra vez.');
    } finally {
      setChecking(false);
    }
  };
  return { checking, check };
}
