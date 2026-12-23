/** Where the installable app lives. Set VITE_APP_URL on the host; the fallback is `npx expo start --web`. */
const APP_URL = (import.meta.env.VITE_APP_URL ?? 'http://localhost:8081').replace(/\/+$/, '');

/** Entry points of the app, read by `mobile-app/src/app/welcome.tsx`. */
export const appLinks = {
  signIn: `${APP_URL}/sign-in`,
  start: `${APP_URL}/welcome`,
  startAsTrainer: `${APP_URL}/welcome?perfil=pt`,
  /** Opens with the "Adicionar ao ecrã principal" steps on screen. */
  install: `${APP_URL}/welcome?instalar=1`,
} as const;
