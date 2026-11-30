import { prisma } from "../../../src/lib/prisma";
import { tmdbGet } from "../../../src/lib/tmdb";
import type {
  MediaDetailShape,
  MediaSummaryShape,
  MediaType,
  TmdbDiscoverMovie,
  TmdbDiscoverTv,
  TmdbGenreListResponse,
  TmdbMovieDetail,
  TmdbTvDetail,
} from "./discover.types";

/** Campi di MediaSummary che non dipendono dall'utente che guarda. */
type MediaSummaryBase = Omit<MediaSummaryShape, "myRating" | "isFavorite" | "isWatched" | "seasonsWatched">;

type UserEnrichment = {
  myRating: number | null;
  isFavorite: boolean;
  isWatched: boolean;
  seasonsWatched: number | null;
};

// TMDB restituisce solo l'anno dentro la data completa (YYYY-MM-DD)
function extractYear(dateString: string | null): number | null {
  if (!dateString) return null;
  const year = Number(dateString.slice(0, 4));
  return Number.isNaN(year) ? null : year;
}

function mediaKey(tmdbId: number, mediaType: MediaType): string {
  return `${mediaType}:${tmdbId}`;
}

export async function getGenreMap(mediaType: MediaType): Promise<Map<number, string>> {
  const path = mediaType === "MOVIE" ? "/genre/movie/list" : "/genre/tv/list";
  const data = await tmdbGet<TmdbGenreListResponse>(path);
  return new Map(data.genres.map((genre) => [genre.id, genre.name]));
}

export function mapMovieBase(movie: TmdbDiscoverMovie, genreMap: Map<number, string>): MediaSummaryBase {
  return {
    tmdbId: movie.id,
    mediaType: "MOVIE",
    title: movie.title,
    overview: movie.overview || null,
    posterPath: movie.poster_path,
    releaseYear: extractYear(movie.release_date),
    voteAverage: movie.vote_average,
    genres: movie.genre_ids.map((id) => genreMap.get(id)).filter((name): name is string => Boolean(name)),
  };
}

export function mapTvBase(tv: TmdbDiscoverTv, genreMap: Map<number, string>): MediaSummaryBase {
  return {
    tmdbId: tv.id,
    mediaType: "TV",
    title: tv.name,
    overview: tv.overview || null,
    posterPath: tv.poster_path,
    releaseYear: extractYear(tv.first_air_date),
    voteAverage: tv.vote_average,
    genres: tv.genre_ids.map((id) => genreMap.get(id)).filter((name): name is string => Boolean(name)),
  };
}

// Il dettaglio TMDB riporta i generi già come oggetti {id,name}: non serve la mappa.
function movieDetailToBase(detail: TmdbMovieDetail): MediaSummaryBase {
  return {
    tmdbId: detail.id,
    mediaType: "MOVIE",
    title: detail.title,
    overview: detail.overview || null,
    posterPath: detail.poster_path,
    releaseYear: extractYear(detail.release_date),
    voteAverage: detail.vote_average,
    genres: detail.genres.map((genre) => genre.name),
  };
}

function tvDetailToBase(detail: TmdbTvDetail): MediaSummaryBase {
  return {
    tmdbId: detail.id,
    mediaType: "TV",
    title: detail.name,
    overview: detail.overview || null,
    posterPath: detail.poster_path,
    releaseYear: extractYear(detail.first_air_date),
    voteAverage: detail.vote_average,
    genres: detail.genres.map((genre) => genre.name),
  };
}

export async function fetchMovieDetail(
  tmdbId: number,
  append?: "credits,videos,similar",
): Promise<{ detail: TmdbMovieDetail; base: MediaSummaryBase }> {
  const detail = await tmdbGet<TmdbMovieDetail>(`/movie/${tmdbId}`, append ? { append_to_response: append } : {});
  return { detail, base: movieDetailToBase(detail) };
}

export async function fetchTvDetail(
  tmdbId: number,
  append?: "credits,videos,similar",
): Promise<{ detail: TmdbTvDetail; base: MediaSummaryBase }> {
  const detail = await tmdbGet<TmdbTvDetail>(`/tv/${tmdbId}`, append ? { append_to_response: append } : {});
  return { detail, base: tvDetailToBase(detail) };
}

/** Legge il totale reale di stagioni da TMDB. `null` se non determinabile. */
export async function getTvTotalSeasons(tmdbId: number): Promise<number | null> {
  try {
    const { detail } = await fetchTvDetail(tmdbId);
    return detail.number_of_seasons ?? null;
  } catch {
    return null;
  }
}

/**
 * Arricchimento per-utente in batch: una query per modello per ogni mediaType
 * coinvolto, mai una query per titolo. Copre sia le liste sia `mediaDetails`
 * (titolo principale + `similar[]`), nella stessa chiamata.
 */
export async function fetchUserEnrichment(
  refs: { tmdbId: number; mediaType: MediaType }[],
  userId: string | null,
): Promise<Map<string, UserEnrichment>> {
  const result = new Map<string, UserEnrichment>();
  if (!userId || refs.length === 0) return result;

  const idsByType = new Map<MediaType, number[]>();
  for (const ref of refs) {
    const ids = idsByType.get(ref.mediaType) ?? [];
    ids.push(ref.tmdbId);
    idsByType.set(ref.mediaType, ids);
  }

  const ratings: { tmdbId: number; mediaType: MediaType; score: number }[] = [];
  const favorites: { tmdbId: number; mediaType: MediaType }[] = [];
  const watched: { tmdbId: number; mediaType: MediaType; seasonsWatched: number | null }[] = [];

  await Promise.all(
    [...idsByType.entries()].map(async ([mediaType, tmdbIds]) => {
      const [r, f, w] = await Promise.all([
        prisma.rating.findMany({ where: { userId, mediaType, tmdbId: { in: tmdbIds } } }),
        prisma.favorite.findMany({ where: { userId, mediaType, tmdbId: { in: tmdbIds } } }),
        prisma.watched.findMany({ where: { userId, mediaType, tmdbId: { in: tmdbIds } } }),
      ]);
      ratings.push(...r);
      favorites.push(...f);
      watched.push(...w);
    }),
  );

  for (const ref of refs) {
    const rating = ratings.find((row) => row.tmdbId === ref.tmdbId && row.mediaType === ref.mediaType);
    const favorite = favorites.find((row) => row.tmdbId === ref.tmdbId && row.mediaType === ref.mediaType);
    const watchedRow = watched.find((row) => row.tmdbId === ref.tmdbId && row.mediaType === ref.mediaType);

    result.set(mediaKey(ref.tmdbId, ref.mediaType), {
      myRating: rating?.score ?? null,
      isFavorite: Boolean(favorite),
      // Ogni MediaSummary (liste e similar[]): "visto" = riga Watched presente, mai una chiamata TMDB in più.
      isWatched: Boolean(watchedRow),
      seasonsWatched: watchedRow?.seasonsWatched ?? null,
    });
  }

  return result;
}

function toMediaSummary(base: MediaSummaryBase, enrichment?: UserEnrichment): MediaSummaryShape {
  return {
    ...base,
    myRating: enrichment?.myRating ?? null,
    isFavorite: enrichment?.isFavorite ?? false,
    isWatched: enrichment?.isWatched ?? false,
    seasonsWatched: enrichment?.seasonsWatched ?? null,
  };
}

/** Un MediaSummary completo per un singolo riferimento — usato dalle mutation. */
export async function buildMediaSummary(tmdbId: number, mediaType: MediaType, userId: string | null): Promise<MediaSummaryShape> {
  const { base } = mediaType === "MOVIE" ? await fetchMovieDetail(tmdbId) : await fetchTvDetail(tmdbId);
  const enrichment = await fetchUserEnrichment([{ tmdbId, mediaType }], userId);
  return toMediaSummary(base, enrichment.get(mediaKey(tmdbId, mediaType)));
}

/** MediaSummary per più riferimenti già noti (preferiti, contenuto di una lista). */
export async function buildMediaSummaries(
  refs: { tmdbId: number; mediaType: MediaType }[],
  userId: string | null,
): Promise<MediaSummaryShape[]> {
  const bases = await Promise.all(
    refs.map(async (ref) => {
      const { base } = ref.mediaType === "MOVIE" ? await fetchMovieDetail(ref.tmdbId) : await fetchTvDetail(ref.tmdbId);
      return base;
    }),
  );
  const enrichment = await fetchUserEnrichment(refs, userId);
  return bases.map((base) => toMediaSummary(base, enrichment.get(mediaKey(base.tmdbId, base.mediaType))));
}

export async function buildDiscoverMedia(
  mediaType: MediaType,
  bases: MediaSummaryBase[],
  userId: string | null,
): Promise<MediaSummaryShape[]> {
  const enrichment = await fetchUserEnrichment(
    bases.map((base) => ({ tmdbId: base.tmdbId, mediaType: base.mediaType })),
    userId,
  );
  return bases.map((base) => toMediaSummary(base, enrichment.get(mediaKey(base.tmdbId, base.mediaType))));
}

/**
 * MediaDetail completo: titolo principale + similar[], arricchiti nella stessa
 * chiamata batch (regola §5.1 del contratto). `isWatched` del titolo principale usa
 * il test preciso per le serie (seasonsWatched >= totalSeasons, §5.4.1): qui
 * `totalSeasons` è già nella risposta, quindi non costa una chiamata in più.
 * Per i film e per ogni elemento di `similar[]` resta il test economico "riga presente".
 */
export async function buildMediaDetail(
  base: MediaSummaryBase,
  detail: TmdbMovieDetail | TmdbTvDetail,
  similarBases: MediaSummaryBase[],
  userId: string | null,
): Promise<MediaDetailShape> {
  const totalSeasons = "number_of_seasons" in detail ? detail.number_of_seasons ?? null : null;

  const allRefs = [
    { tmdbId: base.tmdbId, mediaType: base.mediaType },
    ...similarBases.map((similar) => ({ tmdbId: similar.tmdbId, mediaType: similar.mediaType })),
  ];
  const enrichment = await fetchUserEnrichment(allRefs, userId);
  const primary = enrichment.get(mediaKey(base.tmdbId, base.mediaType));

  const isWatched =
    base.mediaType === "TV" && totalSeasons !== null
      ? (primary?.seasonsWatched ?? 0) >= totalSeasons
      : Boolean(primary?.isWatched);

  const similar = similarBases.map((similarBase) =>
    toMediaSummary(similarBase, enrichment.get(mediaKey(similarBase.tmdbId, similarBase.mediaType))),
  );

  const trailer = detail.videos?.results.find((video) => video.site === "YouTube" && video.type === "Trailer");

  return {
    ...base,
    myRating: primary?.myRating ?? null,
    isFavorite: primary?.isFavorite ?? false,
    isWatched,
    seasonsWatched: primary?.seasonsWatched ?? null,
    backdropPath: detail.backdrop_path,
    runtimeMinutes: "runtime" in detail ? detail.runtime ?? null : null,
    totalSeasons,
    tagline: detail.tagline || null,
    trailerYoutubeKey: trailer?.key ?? null,
    cast: (detail.credits?.cast ?? []).map((member) => ({
      tmdbId: member.id,
      name: member.name,
      character: member.character,
      profilePath: member.profile_path,
    })),
    similar,
  };
}
