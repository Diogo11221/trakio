import { useSyncExternalStore } from 'react';
import { Modal, Pressable, StyleSheet, View, type AlertButton } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, fonts, radii } from '@/theme/tokens';

type AlertRequest = { id: number; title: string; message?: string; buttons: AlertButton[] };

let queue: AlertRequest[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

function update(next: AlertRequest[]) {
  queue = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Same signature as Alert.alert, which react-native-web leaves empty. */
export function showAlert(title: string, message?: string, buttons?: AlertButton[]) {
  update([...queue, { id: nextId++, title, message, buttons: buttons?.length ? buttons : [{ text: 'OK' }] }]);
}

/** Draws the alerts asked for with showAlert, one at a time. Mounted once, in the root layout. */
export function AlertHost() {
  const alert = useSyncExternalStore(subscribe, () => queue[0]);
  if (!alert) return null;

  const cancel = alert.buttons.find((button) => button.style === 'cancel');
  const close = (button?: AlertButton) => {
    update(queue.filter((item) => item.id !== alert.id));
    button?.onPress?.();
  };
  // Like iOS: a choice has to be made unless one of the options is "cancel" (or there is only one).
  const dismiss = () => {
    if (cancel || alert.buttons.length === 1) close(cancel ?? alert.buttons[0]);
  };

  return (
    <Modal key={alert.id} transparent visible animationType="fade" onRequestClose={dismiss}>
      <View style={styles.root}>
        <Pressable style={[StyleSheet.absoluteFill, styles.scrim]} onPress={dismiss} accessibilityLabel="Fechar" />
        <View style={styles.box} role="alertdialog" aria-label={alert.title}>
          <View style={styles.copy}>
            <AppText style={styles.title}>{alert.title}</AppText>
            {alert.message ? (
              <AppText variant="small" tone="muted" style={styles.message}>
                {alert.message}
              </AppText>
            ) : null}
          </View>
          {alert.buttons.map((button, index) => (
            <Pressable
              key={`${index}-${button.text}`}
              onPress={() => close(button)}
              style={({ pressed }) => [styles.button, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <AppText
                style={[
                  styles.buttonText,
                  button.style === 'cancel' && styles.cancelText,
                  button.style === 'destructive' && styles.destructiveText,
                ]}
              >
                {button.text ?? 'OK'}
              </AppText>
            </Pressable>
          ))}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  scrim: { backgroundColor: colors.scrim },
  box: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radii.xxl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    overflow: 'hidden',
  },
  copy: { padding: 20, gap: 8 },
  title: { fontFamily: fonts.uiSemiBold, fontSize: 16, lineHeight: 22, color: colors.text, textAlign: 'center' },
  message: { textAlign: 'center', lineHeight: 19 },
  button: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.borderStrong,
  },
  pressed: { backgroundColor: colors.border },
  buttonText: { fontFamily: fonts.uiSemiBold, fontSize: 15, color: colors.text },
  cancelText: { fontFamily: fonts.uiMedium, color: colors.textMuted },
  destructiveText: { color: '#FF6B6B' },
});
