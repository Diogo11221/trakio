import { useEffect } from 'react';

/**
 * Screen stays on during the workout. Browsers may refuse (low battery, older
 * iOS) and drop the lock when the app is hidden, so ask again on return.
 */
export function KeepScreenOn() {
  useEffect(() => {
    if (!('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let active = true;

    const request = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (active) lock = next;
        else await next.release();
      } catch {
        // Refused — the workout carries on, the screen just follows the phone's settings.
      }
    };

    request();
    document.addEventListener('visibilitychange', request);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', request);
      lock?.release().catch(() => undefined);
    };
  }, []);
  return null;
}
