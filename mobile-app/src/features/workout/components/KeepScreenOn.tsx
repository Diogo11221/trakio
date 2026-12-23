import { useKeepAwake } from 'expo-keep-awake';

/** Screen stays on during the workout. */
export function KeepScreenOn() {
  useKeepAwake();
  return null;
}
