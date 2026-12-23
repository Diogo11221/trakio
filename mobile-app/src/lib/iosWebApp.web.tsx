import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';

const isIPhone = () => /iPhone|iPod/.test(navigator.userAgent);
const isInstalled = () =>
  (navigator as { standalone?: boolean }).standalone === true || window.matchMedia('(display-mode: standalone)').matches;

/**
 * On iOS 26 and 27 the page of an app added to the home screen is a status bar shorter than the screen
 * and env(safe-area-inset-*) reads 0 (WebKit bugs 313800, 336512). Measured on an iPhone 16 Pro Max:
 * screen 956 pt tall, page 894, so 62 pt, the status bar's height, are missing.
 * With an opaque status bar the page simply starts below it. With "black-translucent" it starts under
 * the clock and the 62 pt are a strip at the bottom the page cannot draw into.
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

/** iOS takes the bar style from the page it launched, which can be an older copy than the one served now. */
const drawnUnderClock = () =>
  document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')?.getAttribute('content') ===
  'black-translucent';

/** Bottom margin iOS gives native apps on iPhones with Face ID. */
const HOME_INDICATOR = 34;

const StripContext = createContext(0);

/** Gives the installed iPhone app the notch and home indicator margins iOS forgets to report. */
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

  const fixed = useMemo(() => {
    if (strip === 0) return insets;
    return {
      ...insets,
      // Under the clock, the missing height is the status bar the page is drawn under.
      top: insets.top === 0 && drawnUnderClock() ? strip : insets.top,
      // iOS reports no home indicator either: give every bottom bar, field and button the room
      // native apps get, so a tap near the bottom does not become the swipe that leaves the app.
      bottom: insets.bottom === 0 ? HOME_INDICATOR : insets.bottom,
    };
  }, [insets, strip]);

  return (
    <SafeAreaInsetsContext.Provider value={fixed}>
      <StripContext.Provider value={strip}>{children}</StripContext.Provider>
    </SafeAreaInsetsContext.Provider>
  );
}

/** How much shorter than the screen iOS makes the installed iPhone app, 0 anywhere else. */
export function useBottomStrip(): number {
  return use(StripContext);
}
