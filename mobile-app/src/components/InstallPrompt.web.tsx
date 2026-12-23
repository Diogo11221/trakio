import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { PressableScale } from '@/components/PressableScale';
import { Sheet } from '@/components/Sheet';
import { colors, fonts, radii } from '@/theme/tokens';

type InstallEvent = Event & { prompt: () => Promise<unknown> };

declare global {
  interface Window {
    /** Set by public/index.html when Chrome offers to install the app. */
    trakioInstallEvent?: InstallEvent;
  }
  interface Navigator {
    /** iOS only: true when opened from the home screen. */
    standalone?: boolean;
  }
}

const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
// iPads introduce themselves as Macs, but Macs have no touch screen.
const isApple = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const isAndroid = () => /Android/.test(navigator.userAgent);

const appleSteps = [
  'Toca em Partilhar, o quadrado com a seta para cima. Se não o vires, toca primeiro nos três pontos.',
  'Escolhe "Adicionar ao ecrã principal". Pode ser preciso descer a lista.',
  'Toca em "Adicionar" e abre o Trakio pelo ícone novo.',
];
const androidSteps = [
  'Abre o menu do browser, os três pontos no canto.',
  'Escolhe "Adicionar ao ecrã principal" ou "Instalar app".',
  'Confirma e abre o Trakio pelo ícone novo.',
];

/** "Instalar app" on Boas-vindas: Chrome installs right away; iPhone needs the Partilhar steps. */
export function InstallPrompt({ autoOpen = false }: { autoOpen?: boolean }) {
  const [installed, setInstalled] = useState(isInstalled);
  const [event, setEvent] = useState(() => window.trakioInstallEvent);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onReady = () => setEvent(window.trakioInstallEvent);
    const onInstalled = () => setInstalled(true);
    window.addEventListener('trakio-install-ready', onReady);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('trakio-install-ready', onReady);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  // Arriving from "Instalar" on the landing page: show how, once the opening animation is over.
  useEffect(() => {
    if (!autoOpen) return;
    const timer = setTimeout(() => setOpen(true), 1500);
    return () => clearTimeout(timer);
  }, [autoOpen]);

  const apple = isApple();
  if (installed || !(event || apple || isAndroid())) return null;

  const install = () => {
    if (!event) {
      setOpen(true);
      return;
    }
    // Chrome accepts each event once; if refused, the steps are still there.
    window.trakioInstallEvent = undefined;
    setEvent(undefined);
    setOpen(false);
    event.prompt().catch(() => setOpen(true));
  };

  return (
    <>
      <PressableScale onPress={install} style={styles.pill} accessibilityRole="button" accessibilityLabel="Instalar app">
        <AppText style={styles.pillText}>Instalar app</AppText>
      </PressableScale>
      <Sheet
        visible={open}
        onClose={() => setOpen(false)}
        accessibilityLabel="Instalar o Trakio"
        header={<AppText variant="subheading">Instalar o Trakio</AppText>}
      >
        {event ? (
          <AppText variant="body" tone="muted">
            Fica no ecrã principal, com ícone e em ecrã inteiro.
          </AppText>
        ) : (
          <View style={styles.steps}>
            {(apple ? appleSteps : androidSteps).map((step, index) => (
              <View key={step} style={styles.step}>
                <View style={styles.number}>
                  <AppText style={styles.numberText}>{index + 1}</AppText>
                </View>
                <AppText variant="body" style={styles.stepText}>
                  {step}
                </AppText>
              </View>
            ))}
          </View>
        )}
        {apple ? (
          <AppText variant="small" tone="muted">
            Instala antes de criares conta: o que gravares aqui no browser não passa para a app instalada.
          </AppText>
        ) : null}
        <Button label={event ? 'Instalar agora' : 'Percebi'} onPress={event ? install : () => setOpen(false)} />
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.voltBorder,
    backgroundColor: colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.volt },
  steps: { gap: 14 },
  step: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  number: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.volt },
  stepText: { flex: 1 },
});
