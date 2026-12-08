import type { MediaRef, MediaType } from "../types/domain";

export const GRAPHQL_URL =
  process.env.EXPO_PUBLIC_GRAPHQL_URL ?? "http://localhost:4000/graphql";

/** Parametri della rotta /movie/[id]: navRefs/navIndex sono assenti quando non si
 * conosce l'elenco di provenienza (es. apertura diretta, non da una griglia). */
export type MediaNavParams = { id: string; mediaType: MediaType; navRefs?: string; navIndex?: string };

/**
 * Codifica l'elenco di provenienza (griglia, simili, filmografia) nei parametri di
 * navigazione: serve al dettaglio per sapere cosa viene prima/dopo con lo swipe.
 * Tupla `[tmdbId, 0|1]` invece di `{tmdbId,mediaType}`: la stessa lista ripetuta per
 * ogni titolo deve restare leggera nei parametri della rotta.
 */
export function buildMediaNavParams(tmdbId: number, mediaType: MediaType, items: MediaRef[]): MediaNavParams {
  const index = items.findIndex((item) => item.tmdbId === tmdbId && item.mediaType === mediaType);
  if (index === -1) return { id: String(tmdbId), mediaType };

  const navRefs = JSON.stringify(items.map((item) => [item.tmdbId, item.mediaType === "MOVIE" ? 0 : 1]));
  return { id: String(tmdbId), mediaType, navRefs, navIndex: String(index) };
}

/** Lato opposto di `buildMediaNavParams`: array vuoto se assente o non decodificabile. */
export function parseMediaNavRefs(navRefs: string | undefined): MediaRef[] {
  if (!navRefs) return [];
  try {
    const raw = JSON.parse(navRefs) as [number, 0 | 1][];
    return raw.map(([tmdbId, type]) => ({ tmdbId, mediaType: type === 0 ? "MOVIE" : "TV" }));
  } catch {
    return [];
  }
}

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
