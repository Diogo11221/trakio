import type { Release } from '@/features/updates/release';

export type FoundUpdate = { release: Release; key: string };

/** Store builds update through the stores; only the web app checks for itself. */
export const updatesSupported = false;

export async function checkForUpdate(): Promise<FoundUpdate | null> {
  return null;
}

export function announceUpdate(_update: FoundUpdate) {}

export function onUpdateAnnounced(_listener: (update: FoundUpdate) => void): () => void {
  return () => undefined;
}

export function applyUpdate() {}
