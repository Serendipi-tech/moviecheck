export const GRAPHQL_URL =
  process.env.EXPO_PUBLIC_GRAPHQL_URL ?? "http://localhost:4000/graphql";

// Valori letti da /configuration di TMDB il 29/11/2026, non scelti a memoria
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export type PosterSize = "w154" | "w185" | "w342" | "w500";
export type BackdropSize = "w300" | "w780" | "w1280";
export type ProfileSize = "w45" | "w185";
/** Stesso valore "w45" di ProfileSize ma per loghi piattaforma, non foto cast: tipi distinti a parità di valore. */
export type LogoSize = "w45" | "w92";

/**
 * Il backend restituisce solo il path TMDB: la dimensione dipende da dove
 * l'immagine viene mostrata, quindi la sceglie il client.
 */
export function tmdbImageUrl(
  path: string | null | undefined,
  size: PosterSize | BackdropSize | ProfileSize | LogoSize,
): string | null {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

// TMDB restituisce l'anno dentro la data completa (YYYY-MM-DD)
export function extractYear(dateString: string | null | undefined): number | null {
  if (!dateString) return null;
  const year = Number(dateString.slice(0, 4));
  return Number.isNaN(year) ? null : year;
}

/** Per le serie TMDB può correggere il totale al ribasso: mai mostrare "5 di 4". */
export function clampSeasons(watched: number | null, total: number | null): number {
  if (!watched || watched < 0) return 0;
  if (total === null) return watched;
  return Math.min(watched, total);
}

/** Bandiera da codice ISO 3166-1 alpha-2: due "regional indicator" Unicode, nessuna immagine/mappa. */
export function countryFlagEmoji(isoCode: string): string {
  if (isoCode.length !== 2) return "";
  const codePoints = isoCode
    .toUpperCase()
    .split("")
    .map((char) => 0x1f1e6 + char.charCodeAt(0) - 65);
  return String.fromCodePoint(...codePoints);
}

export function formatRuntime(minutes: number | null): string | null {
  if (!minutes || minutes <= 0) return null;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return hours > 0 ? `${hours}h ${rest}min` : `${rest}min`;
}
