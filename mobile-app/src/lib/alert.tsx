import { Alert } from 'react-native';

/** Native alert. `alert.web.tsx` draws its own, because Alert does nothing in browsers. */
export const showAlert: typeof Alert.alert = (...args) => Alert.alert(...args);

/** Only needed on the web — the system draws the alerts here. */
export function AlertHost() {
  return null;
}
