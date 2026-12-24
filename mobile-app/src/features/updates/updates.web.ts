import { currentRelease, type Release } from '@/features/updates/release';
import type { FoundUpdate } from '@/features/updates/updates';

export const updatesSupported = true;

const BUNDLE = /\/_expo\/static\/js\/web\/[^"'\s>]+\.js/g;

/** Script files this page is running. */
function runningBundles(): Set<string> {
  const paths = [...document.querySelectorAll<HTMLScriptElement>('script[src]')].map((s) => new URL(s.src).pathname);
  return new Set(paths.filter((p) => p.startsWith('/_expo/static/js/web/')));
}

/**
 * Asks the server for the current page and compares its scripts with the ones running:
 * every publish gets new file names, so any difference means a new version is out.
 */
export async function checkForUpdate(): Promise<FoundUpdate | null> {
  const running = runningBundles();
  if (running.size === 0) return null; // development server
  const html = await fetch(`/?update-check=${Date.now()}`, { cache: 'no-store' }).then((r) => (r.ok ? r.text() : ''));
  const published = [...new Set(html.match(BUNDLE) ?? [])];
  if (published.length === 0 || published.every((p) => running.has(p))) return null;

  let release: Release = { version: currentRelease.version };
  try {
    const r = await fetch(`/release.json?update-check=${Date.now()}`, { cache: 'no-store' });
    if (r.ok) release = (await r.json()) as Release;
  } catch {
    // Notes are a nice-to-have; the update itself is what matters.
  }
  return { release, key: published.sort().join('|') };
}

const listeners = new Set<(update: FoundUpdate) => void>();

/** Opens the update sheet (used by "Verificar atualizações"). */
export function announceUpdate(update: FoundUpdate) {
  for (const listener of listeners) listener(update);
}

export function onUpdateAnnounced(listener: (update: FoundUpdate) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The page is served fresh (no-cache), so reloading picks up the new version. */
export function applyUpdate() {
  window.location.reload();
}
