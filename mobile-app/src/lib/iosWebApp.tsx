import type { ReactNode } from 'react';

/** Only the web build corrects anything: native apps get the right insets from iOS and Android. */
export function IosWebAppInsets({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

/** Height of the strip iOS leaves below an installed web app. Always 0 outside the web build. */
export function useBottomStrip(): number {
  return 0;
}
