import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect } from 'react';

import { useAuth } from '@/state/auth';

const key = (accountId: string) => `trakio.tutorial.${accountId}`;

export async function markTutorialSeen(accountId: string | undefined) {
  if (accountId) await AsyncStorage.setItem(key(accountId), '1').catch(() => undefined);
}

/** Opens the tutorial once, the first time an account reaches its home tab. */
export function useFirstRunTutorial(role: 'client' | 'trainer') {
  const { account } = useAuth();
  const accountId = account?.id;
  useEffect(() => {
    if (!accountId) return;
    let alive = true;
    AsyncStorage.getItem(key(accountId))
      .then((seen) => {
        if (alive && !seen) router.push({ pathname: '/tutorial', params: { role } });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [accountId, role]);
}
