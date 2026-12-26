import { useEffect, useRef } from 'react';
import { withTiming } from 'react-native-reanimated';

import type { WebPullOptions } from '@/lib/webPull';

/** Resistance: the page moves half as far as the finger, like iOS. */
const DRAG = 0.5;
const MAX_PULL = 120;

type Scrollable = { getScrollableNode?: () => HTMLElement | null } | HTMLElement | null;

function scrollNode(ref: Scrollable): HTMLElement | null {
  if (!ref) return null;
  if ('getScrollableNode' in ref && typeof ref.getScrollableNode === 'function') return ref.getScrollableNode();
  return ref instanceof HTMLElement ? ref : null;
}

/**
 * Pull-to-refresh for the browser and the installed web app, where React Native's
 * RefreshControl does nothing: pulling down at the top of the page drives the same
 * Trakio ring as on the phone apps. Listens on the document and checks the touch
 * started inside this page's scroll view, so it survives the view being re-created.
 */
export function useWebPull({ scrollRef, enabled, scrollY, ready, onRelease }: WebPullOptions) {
  const release = useRef(onRelease);
  useEffect(() => {
    release.current = onRelease;
  }, [onRelease]);

  useEffect(() => {
    if (!enabled) return;
    let node: HTMLElement | null = null;
    let startY: number | null = null;
    let pull = 0;

    const onStart = (e: TouchEvent) => {
      startY = null;
      pull = 0;
      node = scrollNode(scrollRef.current as Scrollable);
      if (!node || e.touches.length !== 1 || !(e.target instanceof Node) || !node.contains(e.target)) return;
      if (node.scrollTop <= 0) startY = e.touches[0].clientY;
    };
    const onMove = (e: TouchEvent) => {
      if (startY === null || !node) return;
      const dy = e.touches[0].clientY - startY;
      if (dy <= 0 || node.scrollTop > 0) {
        if (pull > 0) {
          pull = 0;
          scrollY.set(0);
        }
        return;
      }
      // Pulling down from the top: hold the page and show the ring instead of scrolling.
      if (e.cancelable) e.preventDefault();
      pull = Math.min(MAX_PULL, dy * DRAG);
      scrollY.set(-pull);
    };
    const onEnd = () => {
      if (startY === null) return;
      startY = null;
      if (pull >= ready) {
        // Hold the page down under the spinning ring; Screen lets it go when the refresh ends.
        scrollY.set(withTiming(-ready, { duration: 160 }));
        release.current();
      } else if (pull > 0) {
        scrollY.set(withTiming(0, { duration: 260 }));
      }
      pull = 0;
    };

    document.addEventListener('touchstart', onStart, { passive: true });
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd);
    document.addEventListener('touchcancel', onEnd);
    return () => {
      document.removeEventListener('touchstart', onStart);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
      document.removeEventListener('touchcancel', onEnd);
    };
  }, [enabled, ready, scrollRef, scrollY]);
}
