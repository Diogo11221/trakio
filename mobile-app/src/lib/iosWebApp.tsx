import type { ReactNode } from 'react';

/** Only the web build corrects anything: native apps get the right insets from iOS and Android. */
export function IosWebAppInsets({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

/** How much shorter than the screen iOS makes an installed web app. Always 0 outside the web build. */
export function useBottomStrip(): number {
  return 0;
}
