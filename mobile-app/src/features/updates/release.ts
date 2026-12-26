import bundled from '../../../public/release.json';

export type Release = { version: string; date?: string; notes?: string[] };

/** The version this copy of the app was built from (public/release.json, bumped with each publish). */
export const currentRelease: Release = bundled;

/** "24 de dezembro de 2026" */
export function releaseDate(release: Release): string {
  if (!release.date) return '';
  const date = new Date(`${release.date}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? release.date
    : new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}
