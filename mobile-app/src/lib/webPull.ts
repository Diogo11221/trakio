import type { RefObject } from 'react';
import type { SharedValue } from 'react-native-reanimated';

export type WebPullOptions = {
  /** The scroll view; native apps use RefreshControl instead, so this does nothing there. */
  scrollRef: RefObject<unknown>;
  enabled: boolean;
  /** Set to minus the pull distance, like an overscrolled native scroll view. */
  scrollY: SharedValue<number>;
  ready: number;
  onRelease: () => void;
};

export function useWebPull(_options: WebPullOptions) {}
