import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { Sheet } from '@/components/Sheet';
import { currentRelease, releaseDate } from '@/features/updates/release';
import {
  applyUpdate,
  checkForUpdate,
  onUpdateAnnounced,
  updatesSupported,
  type FoundUpdate,
} from '@/features/updates/updates';
import { colors } from '@/theme/tokens';

/** Wait for the intro animation before the first check. */
const FIRST_CHECK_MS = 3000;
/** Coming back to the app checks again, at most this often. */
const RECHECK_MS = 60_000;

/**
 * "Nova versão disponível" sheet for the web app: checks when the app opens and each
 * time it comes back to the front, and when Verificar atualizações finds one.
 */
export function UpdatePrompt() {
  const [found, setFound] = useState<FoundUpdate | null>(null);
  const [updating, setUpdating] = useState(false);
  const dismissed = useRef<string | null>(null);
  const lastCheck = useRef(0);

  useEffect(() => {
    if (!updatesSupported) return;
    const check = async () => {
      if (Date.now() - lastCheck.current < RECHECK_MS) return;
      lastCheck.current = Date.now();
      const update = await checkForUpdate().catch(() => null);
      if (update && update.key !== dismissed.current) setFound(update);
    };
    const first = setTimeout(check, FIRST_CHECK_MS);
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    const unsubscribe = onUpdateAnnounced(setFound);
    return () => {
      clearTimeout(first);
      appState.remove();
      unsubscribe();
    };
  }, []);

  if (!updatesSupported) return null;

  const later = () => {
    dismissed.current = found?.key ?? null;
    setFound(null);
  };
  const update = () => {
    setUpdating(true);
    setTimeout(applyUpdate, 350);
  };

  const release = found?.release;
  const notes = release?.notes ?? [];
  const sameVersion = release?.version === currentRelease.version;

  return (
    <Sheet
      visible={!!found}
      onClose={updating ? () => undefined : later}
      accessibilityLabel="Nova versão disponível"
      header={
        <View style={styles.header}>
          <View style={styles.badge}>
            <Icon name="logoRing" size={26} />
          </View>
          <View style={styles.flex}>
            <AppText variant="heading">Nova versão disponível</AppText>
            <AppText variant="small" tone="muted">
              {release && !sameVersion
                ? `Versão ${release.version}${release.date ? ` · ${releaseDate(release)}` : ''}`
                : 'Melhorias e correções'}
            </AppText>
          </View>
        </View>
      }
    >
      {notes.length > 0 ? (
        <View style={styles.notes}>
          <AppText variant="caption" tone="muted">
            O que há de novo
          </AppText>
          {notes.map((note) => (
            <View key={note} style={styles.note}>
              <View style={styles.dot} />
              <AppText variant="label" style={styles.flex}>
                {note}
              </AppText>
            </View>
          ))}
        </View>
      ) : (
        <AppText variant="label" tone="soft" style={styles.text}>
          Há uma versão mais recente do Trakio. Atualiza para teres as últimas melhorias.
        </AppText>
      )}

      <View style={styles.actions}>
        {updating ? (
          <View style={styles.updating}>
            <ActivityIndicator color={colors.volt} />
            <AppText variant="label" tone="soft">
              A atualizar…
            </AppText>
          </View>
        ) : (
          <>
            <Button label="Atualizar agora" onPress={update} />
            <PressableScale onPress={later} haptic="tap" accessibilityRole="button" style={styles.later}>
              <AppText variant="label" tone="muted">
                Mais tarde
              </AppText>
            </PressableScale>
          </>
        )}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  badge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.voltBorderSoft,
  },
  text: { lineHeight: 21 },
  notes: { gap: 10, backgroundColor: colors.surfaceRaised, borderRadius: 16, padding: 16 },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.volt, marginTop: 7 },
  actions: { gap: 4, marginTop: 18 },
  later: { height: 46, alignItems: 'center', justifyContent: 'center' },
  updating: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
});

