import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';

const isIPhone = () => /iPhone|iPod/.test(navigator.userAgent);
const isInstalled = () =>
  (navigator as { standalone?: boolean }).standalone === true || window.matchMedia('(display-mode: standalone)').matches;

/**
 * On iOS 26 and 27 an app added to the home screen is drawn from the top of the screen, under the clock,
 * but the page is a status bar shorter than the screen and env(safe-area-inset-*) reads 0. What is left
 * over is a strip at the bottom the page cannot draw into (WebKit bugs 313800, 336512). Measured on an
 * iPhone 16 Pro Max: screen 956 pt tall, page 894, insets 0, so a 62 pt strip, the status bar's height.
 */
function measureStrip(): number {
  if (!isIPhone() || !isInstalled()) return 0;
  // iPhones report screen.width and height for portrait whichever way the phone is held.
  const portrait = window.innerHeight >= window.innerWidth;
  const screenHeight = portrait
    ? Math.max(screen.width, screen.height)
    : Math.min(screen.width, screen.height);
  const strip = Math.round(screenHeight - window.innerHeight);
  return strip > 0 && strip < 120 ? strip : 0;
}

const StripContext = createContext(0);

/** Gives the installed iPhone app the notch margin iOS forgets to report. */
export function IosWebAppInsets({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [strip, setStrip] = useState(measureStrip);

  useEffect(() => {
    const update = () => setStrip(measureStrip());
    window.addEventListener('resize', update);
    window.visualViewport?.addEventListener('resize', update);
    return () => {
      window.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);

  // The strip is as tall as the status bar the page is drawn under.
  const fixed = useMemo(
    () => (strip > 0 && insets.top === 0 ? { ...insets, top: strip } : insets),
    [insets, strip],
  );

  return (
    <SafeAreaInsetsContext.Provider value={fixed}>
      <StripContext.Provider value={strip}>{children}</StripContext.Provider>
    </SafeAreaInsetsContext.Provider>
  );
}

/** Height of the strip iOS leaves below the installed app, 0 when there is none. */
export function useBottomStrip(): number {
  return use(StripContext);
}
