import { prisma } from "../../../src/lib/prisma";
import { tmdbGet } from "../../../src/lib/tmdb";
import type {
  AvailabilityShape,
  MediaDetailShape,
  MediaSummaryShape,
  MediaType,
  PersonFilterShape,
  TmdbCountryEntry,
  TmdbDiscoverMovie,
  TmdbDiscoverTv,
  TmdbGenre,
  TmdbGenreListResponse,
  TmdbKeywordSearchResponse,
  TmdbLanguageEntry,
  TmdbCombinedCreditItem,
  TmdbMovieDetail,
  TmdbPersonDetail,
  TmdbPersonSearchResponse,
  TmdbSearchMultiResponse,
  TmdbTvDetail,
  TmdbWatchProviderCatalogResponse,
  WatchProviderShape,
  CatalogGenreShape,
  CatalogWatchProviderShape,
  CountryShape,
  LanguageShape,
  PersonShape,
  PersonDetailShape,
  KeywordShape,
} from "./discover.types";

/** Campi di MediaSummary che non dipendono né dall'utente né dalla disponibilità TMDB. */
type MediaSummaryBase = Omit<
  MediaSummaryShape,
  | "myRating"
  | "isFavorite"
  | "isWatched"
  | "seasonsWatched"
  | "watchProviders"
  | "productionCountries"
  | "listCount"
  | "runtimeMinutes"
  | "totalSeasons"
  | "totalEpisodes"
>;

type UserEnrichment = {
  myRating: number | null;
  isFavorite: boolean;
  isWatched: boolean;
  seasonsWatched: number | null;
  listCount: number;
};

// Paese/piattaforme non cambiano in 5 minuti: cache lunga per non pagare il Percorso B ad ogni pagina (§4).
const AVAILABILITY_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

// TMDB restituisce solo l'anno dentro la data completa (YYYY-MM-DD)
function extractYear(dateString: string | null): number | null {
  if (!dateString) return null;
  const year = Number(dateString.slice(0, 4));
  return Number.isNaN(year) ? null : year;
}

function mediaKey(tmdbId: number, mediaType: MediaType): string {
  return `${mediaType}:${tmdbId}`;
}

/**
 * Estrae paese di produzione (origin_country) e piattaforme in streaming (solo
 * flatrate, §3) da un dettaglio TMDB già scaricato con `watch/providers` appeso.
 * Entrambi i campi possono essere assenti: si traduce in array vuoto, non errore.
 */
function detailToAvailability(detail: TmdbMovieDetail | TmdbTvDetail): AvailabilityShape {
  const flatrate = detail["watch/providers"]?.results.IT?.flatrate ?? [];
  const isMovie = "runtime" in detail;
  return {
    productionCountries: detail.origin_country ?? [],
    watchProviders: flatrate.map((entry) => ({ name: entry.provider_name, logoPath: entry.logo_path })),
    runtimeMinutes: isMovie ? detail.runtime ?? null : detail.episode_run_time?.[0] ?? null,
    totalSeasons: isMovie ? null : detail.number_of_seasons ?? null,
    totalEpisodes: isMovie ? null : detail.number_of_episodes ?? null,
  };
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

// `watch/providers` va sempre richiesto insieme: stessa chiamata già in corso, zero costo aggiuntivo (§4 Percorso A).
function withWatchProvidersAppend(append?: string): string {
  return append ? `${append},watch/providers` : "watch/providers";
}

export async function fetchMovieDetail(
  tmdbId: number,
  append?: string,
): Promise<{ detail: TmdbMovieDetail; base: MediaSummaryBase; availability: AvailabilityShape }> {
  const detail = await tmdbGet<TmdbMovieDetail>(`/movie/${tmdbId}`, { append_to_response: withWatchProvidersAppend(append) });
  return { detail, base: movieDetailToBase(detail), availability: detailToAvailability(detail) };
}

export async function fetchTvDetail(
  tmdbId: number,
  append?: string,
): Promise<{ detail: TmdbTvDetail; base: MediaSummaryBase; availability: AvailabilityShape }> {
  const detail = await tmdbGet<TmdbTvDetail>(`/tv/${tmdbId}`, { append_to_response: withWatchProvidersAppend(append) });
  return { detail, base: tvDetailToBase(detail), availability: detailToAvailability(detail) };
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
  const listItems: { tmdbId: number; mediaType: MediaType }[] = [];

  await Promise.all(
    [...idsByType.entries()].map(async ([mediaType, tmdbIds]) => {
      const [r, f, w, l] = await Promise.all([
        prisma.rating.findMany({ where: { userId, mediaType, tmdbId: { in: tmdbIds } } }),
        prisma.favorite.findMany({ where: { userId, mediaType, tmdbId: { in: tmdbIds } } }),
        prisma.watched.findMany({ where: { userId, mediaType, tmdbId: { in: tmdbIds } } }),
        // Liste possedute o condivise con me (§3 amici-liste-condivise): una riga per
        // ogni lista che contiene il titolo, non una per titolo — il conteggio è un .filter dopo.
        prisma.listItem.findMany({
          where: {
            mediaType,
            tmdbId: { in: tmdbIds },
            list: { OR: [{ userId }, { members: { some: { userId } } }] },
          },
          select: { tmdbId: true, mediaType: true },
        }),
      ]);
      ratings.push(...r);
      favorites.push(...f);
      watched.push(...w);
      listItems.push(...l);
    }),
  );

  for (const ref of refs) {
    const rating = ratings.find((row) => row.tmdbId === ref.tmdbId && row.mediaType === ref.mediaType);
    const favorite = favorites.find((row) => row.tmdbId === ref.tmdbId && row.mediaType === ref.mediaType);
    const watchedRow = watched.find((row) => row.tmdbId === ref.tmdbId && row.mediaType === ref.mediaType);
    const listCount = listItems.filter(
      (row) => row.tmdbId === ref.tmdbId && row.mediaType === ref.mediaType,
    ).length;

    result.set(mediaKey(ref.tmdbId, ref.mediaType), {
      myRating: rating?.score ?? null,
      isFavorite: Boolean(favorite),
      // Ogni MediaSummary (liste e similar[]): "visto" = riga Watched presente, mai una chiamata TMDB in più.
      isWatched: Boolean(watchedRow),
      seasonsWatched: watchedRow?.seasonsWatched ?? null,
      listCount,
    });
  }

  return result;
}

function toMediaSummary(base: MediaSummaryBase, enrichment?: UserEnrichment, availability?: AvailabilityShape): MediaSummaryShape {
  return {
    ...base,
    myRating: enrichment?.myRating ?? null,
    isFavorite: enrichment?.isFavorite ?? false,
    isWatched: enrichment?.isWatched ?? false,
    seasonsWatched: enrichment?.seasonsWatched ?? null,
    watchProviders: availability?.watchProviders ?? [],
    productionCountries: availability?.productionCountries ?? [],
    listCount: enrichment?.listCount ?? 0,
    runtimeMinutes: availability?.runtimeMinutes ?? null,
    totalSeasons: availability?.totalSeasons ?? null,
    totalEpisodes: availability?.totalEpisodes ?? null,
  };
}

/**
 * Percorso B (§4): arricchisce riferimenti-lista (senza paese/piattaforme) con una
 * chiamata dettaglio per titolo, in parallelo, cache lunga. Non va richiamata quando
 * la disponibilità è già nota da un dettaglio appena scaricato (Percorso A) — sprecherebbe
 * la chiamata già fatta.
 */
export async function fetchTmdbAvailability(
  refs: { tmdbId: number; mediaType: MediaType }[],
): Promise<Map<string, AvailabilityShape>> {
  const result = new Map<string, AvailabilityShape>();
  await Promise.all(
    refs.map(async (ref) => {
      const path = ref.mediaType === "MOVIE" ? `/movie/${ref.tmdbId}` : `/tv/${ref.tmdbId}`;
      const detail = await tmdbGet<TmdbMovieDetail | TmdbTvDetail>(
        path,
        { append_to_response: "watch/providers" },
        AVAILABILITY_CACHE_TTL_MS,
      );
      result.set(mediaKey(ref.tmdbId, ref.mediaType), detailToAvailability(detail));
    }),
  );
  return result;
}

/** Un MediaSummary completo per un singolo riferimento — usato dalle mutation. */
export async function buildMediaSummary(tmdbId: number, mediaType: MediaType, userId: string | null): Promise<MediaSummaryShape> {
  const { base, availability } = mediaType === "MOVIE" ? await fetchMovieDetail(tmdbId) : await fetchTvDetail(tmdbId);
  const enrichment = await fetchUserEnrichment([{ tmdbId, mediaType }], userId);
  return toMediaSummary(base, enrichment.get(mediaKey(tmdbId, mediaType)), availability);
}

/** MediaSummary per più riferimenti già noti (preferiti, contenuto di una lista). */
export async function buildMediaSummaries(
  refs: { tmdbId: number; mediaType: MediaType }[],
  userId: string | null,
): Promise<MediaSummaryShape[]> {
  const entries = await Promise.all(
    refs.map(async (ref) => (ref.mediaType === "MOVIE" ? fetchMovieDetail(ref.tmdbId) : fetchTvDetail(ref.tmdbId))),
  );
  const enrichment = await fetchUserEnrichment(refs, userId);
  return entries.map(({ base, availability }) =>
    toMediaSummary(base, enrichment.get(mediaKey(base.tmdbId, base.mediaType)), availability),
  );
}

/**
 * Percorso B: bases da lista (/discover o /search/multi), senza paese/piattaforme —
 * arricchite qui con fetchTmdbAvailability. mediaType non serve come parametro: ogni
 * base porta già il proprio (utile anche per liste miste come la ricerca testuale).
 */
export async function buildDiscoverMedia(bases: MediaSummaryBase[], userId: string | null): Promise<MediaSummaryShape[]> {
  const refs = bases.map((base) => ({ tmdbId: base.tmdbId, mediaType: base.mediaType }));
  const [enrichment, availability] = await Promise.all([fetchUserEnrichment(refs, userId), fetchTmdbAvailability(refs)]);
  return bases.map((base) =>
    toMediaSummary(base, enrichment.get(mediaKey(base.tmdbId, base.mediaType)), availability.get(mediaKey(base.tmdbId, base.mediaType))),
  );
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
  availability: AvailabilityShape,
): Promise<MediaDetailShape> {
  const { totalSeasons } = availability;

  const allRefs = [
    { tmdbId: base.tmdbId, mediaType: base.mediaType },
    ...similarBases.map((similar) => ({ tmdbId: similar.tmdbId, mediaType: similar.mediaType })),
  ];
  const similarRefs = similarBases.map((similar) => ({ tmdbId: similar.tmdbId, mediaType: similar.mediaType }));
  const [enrichment, similarAvailability] = await Promise.all([
    fetchUserEnrichment(allRefs, userId),
    // similar[] è Percorso B (lista): paese/piattaforme non sono nella risposta /discover già scaricata.
    fetchTmdbAvailability(similarRefs),
  ]);
  const primary = enrichment.get(mediaKey(base.tmdbId, base.mediaType));

  const isWatched =
    base.mediaType === "TV" && totalSeasons !== null
      ? (primary?.seasonsWatched ?? 0) >= totalSeasons
      : Boolean(primary?.isWatched);

  const similar = similarBases.map((similarBase) =>
    toMediaSummary(
      similarBase,
      enrichment.get(mediaKey(similarBase.tmdbId, similarBase.mediaType)),
      similarAvailability.get(mediaKey(similarBase.tmdbId, similarBase.mediaType)),
    ),
  );

  const trailer = detail.videos?.results.find((video) => video.site === "YouTube" && video.type === "Trailer");
  // Sulle serie il crew di /tv/{id} raramente riporta "Director" (è per stagione/episodio,
  // non per lo show): null è un fatto, non un dato mancante.
  const director = detail.credits?.crew?.find((member) => member.job === "Director") ?? null;

  return {
    ...base,
    myRating: primary?.myRating ?? null,
    isFavorite: primary?.isFavorite ?? false,
    isWatched,
    seasonsWatched: primary?.seasonsWatched ?? null,
    watchProviders: availability.watchProviders,
    productionCountries: availability.productionCountries,
    listCount: primary?.listCount ?? 0,
    runtimeMinutes: availability.runtimeMinutes,
    totalSeasons: availability.totalSeasons,
    totalEpisodes: availability.totalEpisodes,
    backdropPath: detail.backdrop_path,
    tagline: detail.tagline || null,
    trailerYoutubeKey: trailer?.key ?? null,
    cast: (detail.credits?.cast ?? []).map((member) => ({
      tmdbId: member.id,
      name: member.name,
      character: member.character,
      profilePath: member.profile_path,
    })),
    director: director
      ? { tmdbId: director.id, name: director.name, character: null, profilePath: director.profile_path }
      : null,
    similar,
  };
}

// ---------------------------------------------------------------------------
// Cataloghi filtro e ricerca testuale (§6, §8 del contratto) — cache lunga per
// i cataloghi che cambiano raramente, default per i dati che devono restare freschi.
// ---------------------------------------------------------------------------

const CATALOG_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

// Tutti i cataloghi dei filtri in ordine alfabetico sul nome mostrato, non sull'ordine
// (arbitrario per generi/paesi/lingue, di popolarità TMDB per le piattaforme) con cui TMDB li manda.
function byName<T extends { name: string }>(a: T, b: T): number {
  return a.name.localeCompare(b.name);
}

export async function fetchGenres(mediaType: MediaType): Promise<CatalogGenreShape[]> {
  const path = mediaType === "MOVIE" ? "/genre/movie/list" : "/genre/tv/list";
  const data = await tmdbGet<TmdbGenreListResponse>(path, {}, CATALOG_CACHE_TTL_MS);
  return data.genres.map((genre: TmdbGenre) => ({ id: genre.id, name: genre.name })).sort(byName);
}

export async function fetchWatchProviderCatalog(mediaType: MediaType): Promise<CatalogWatchProviderShape[]> {
  const path = mediaType === "MOVIE" ? "/watch/providers/movie" : "/watch/providers/tv";
  const data = await tmdbGet<TmdbWatchProviderCatalogResponse>(path, { watch_region: "IT" }, CATALOG_CACHE_TTL_MS);
  return data.results
    .map((provider) => ({
      id: provider.provider_id,
      name: provider.provider_name,
      logoPath: provider.logo_path,
      displayPriority: provider.display_priority,
    }))
    .sort(byName);
}

export async function fetchCountries(): Promise<CountryShape[]> {
  const data = await tmdbGet<TmdbCountryEntry[]>("/configuration/countries", {}, CATALOG_CACHE_TTL_MS);
  return data.map((country) => ({ code: country.iso_3166_1, name: country.english_name })).sort(byName);
}

export async function fetchLanguages(): Promise<LanguageShape[]> {
  const data = await tmdbGet<TmdbLanguageEntry[]>("/configuration/languages", {}, CATALOG_CACHE_TTL_MS);
  return data.map((language) => ({ code: language.iso_639_1, name: language.english_name })).sort(byName);
}

// "Acting"/"Directing" sono gli unici valori osservati dal vivo; qualunque altro cade su OTHER (§6).
function toPersonDepartment(department?: string): "ACTING" | "DIRECTING" | "OTHER" {
  if (department === "Acting") return "ACTING";
  if (department === "Directing") return "DIRECTING";
  return "OTHER";
}

export async function searchPeople(query: string): Promise<PersonShape[]> {
  if (!query.trim()) return [];
  const data = await tmdbGet<TmdbPersonSearchResponse>("/search/person", { query });
  return data.results.map((person) => ({
    id: person.id,
    name: person.name,
    profilePath: person.profile_path,
    department: toPersonDepartment(person.known_for_department),
  }));
}

// Un tetto, non l'elenco completo: una filmografia lunga arriverebbe a centinaia di
// titoli, ognuno dei quali costa una chiamata TMDB in più per arricchirlo (Percorso B).
const PERSON_CREDITS_LIMIT = 30;

function combinedCreditToBase(
  item: TmdbCombinedCreditItem,
  movieGenreMap: Map<number, string>,
  tvGenreMap: Map<number, string>,
): MediaSummaryBase | null {
  if (item.media_type === "movie") {
    return mapMovieBase(
      {
        id: item.id,
        title: item.title ?? "",
        overview: item.overview,
        poster_path: item.poster_path,
        release_date: item.release_date ?? null,
        vote_average: item.vote_average,
        genre_ids: item.genre_ids,
      },
      movieGenreMap,
    );
  }
  if (item.media_type === "tv") {
    return mapTvBase(
      {
        id: item.id,
        name: item.name ?? "",
        overview: item.overview,
        poster_path: item.poster_path,
        first_air_date: item.first_air_date ?? null,
        vote_average: item.vote_average,
        genre_ids: item.genre_ids,
      },
      tvGenreMap,
    );
  }
  return null;
}

/**
 * Filmografia di una persona (cast+crew unite, deduplicate per titolo) — per la
 * modale aperta da cast/regista nel dettaglio. Le card sono MediaSummary piene
 * (stesso arricchimento di Scopri/ricerca), non un poster+titolo a parte.
 * `null` se l'id non esiste su TMDB.
 */
export async function fetchPersonDetail(personId: number, userId: string | null): Promise<PersonDetailShape | null> {
  try {
    const detail = await tmdbGet<TmdbPersonDetail>(`/person/${personId}`, { append_to_response: "combined_credits" });
    const items = [...(detail.combined_credits?.cast ?? []), ...(detail.combined_credits?.crew ?? [])];
    const [movieGenreMap, tvGenreMap] = await Promise.all([getGenreMap("MOVIE"), getGenreMap("TV")]);

    const seen = new Set<string>();
    const bases: MediaSummaryBase[] = [];
    for (const item of items) {
      if (item.media_type !== "movie" && item.media_type !== "tv") continue;
      const mediaType: MediaType = item.media_type === "movie" ? "MOVIE" : "TV";
      const key = mediaKey(item.id, mediaType);
      if (seen.has(key)) continue;
      const base = combinedCreditToBase(item, movieGenreMap, tvGenreMap);
      if (!base || !base.title) continue;
      seen.add(key);
      bases.push(base);
    }
    bases.sort((a, b) => (b.releaseYear ?? 0) - (a.releaseYear ?? 0));

    const credits = await buildDiscoverMedia(bases.slice(0, PERSON_CREDITS_LIMIT), userId);
    return { id: detail.id, name: detail.name, profilePath: detail.profile_path, credits };
  } catch {
    return null;
  }
}

export async function searchKeywords(query: string): Promise<KeywordShape[]> {
  if (!query.trim()) return [];
  const data = await tmdbGet<TmdbKeywordSearchResponse>("/search/keyword", { query });
  return data.results.map((keyword) => ({ id: keyword.id, name: keyword.name }));
}

/**
 * Ricerca testuale libera (§8): scarta i risultati "person" (forma incompatibile con
 * MediaSummary) e arricchisce i rimanenti con lo stesso Percorso B di §4 — sono
 * risultati-lista, non dettaglio.
 */
export async function searchMultiMedia(
  query: string,
  userId: string | null,
  page: number = 1,
): Promise<MediaSummaryShape[]> {
  if (!query.trim()) return [];

  const data = await tmdbGet<TmdbSearchMultiResponse>("/search/multi", { query, page });
  const [movieGenreMap, tvGenreMap] = await Promise.all([getGenreMap("MOVIE"), getGenreMap("TV")]);

  const bases: MediaSummaryBase[] = [];
  for (const item of data.results) {
    if (item.media_type === "movie") bases.push(mapMovieBase(item, movieGenreMap));
    else if (item.media_type === "tv") bases.push(mapTvBase(item, tvGenreMap));
    // "person" scartato: nessuna forma MediaSummary possibile (§8)
  }

  return buildDiscoverMedia(bases, userId);
}

// ---------------------------------------------------------------------------
// Traduzione filtri → parametri TMDB per discoverMedia (§6) — vive qui, non nel client.
// ---------------------------------------------------------------------------

export type DiscoverMediaArgs = {
  mediaType: MediaType;
  genreIds?: readonly number[] | null;
  watchProviderIds?: readonly number[] | null;
  yearFrom?: number | null;
  yearTo?: number | null;
  personIds?: readonly PersonFilterShape[] | null;
  keywordIds?: readonly number[] | null;
  runtimeMin?: number | null;
  runtimeMax?: number | null;
  voteMin?: number | null;
  originalLanguage?: string | null;
  originCountries?: readonly string[] | null;
  sortBy?: string | null;
  page?: number | null;
};

// L'anno ha due nomi diversi su film/serie (filtri-ricerca.md §3): si traduce qui, non nel client.
function buildYearRangeParams(mediaType: MediaType, yearFrom?: number | null, yearTo?: number | null) {
  const field = mediaType === "MOVIE" ? "primary_release_date" : "first_air_date";
  return {
    [`${field}.gte`]: yearFrom ? `${yearFrom}-01-01` : undefined,
    [`${field}.lte`]: yearTo ? `${yearTo}-12-31` : undefined,
  };
}

// with_cast/with_crew valgono solo per i film: TMDB li ignora sulle serie (§6) — qui si dichiara, non si scopre.
// "|" (OR, un titolo basta soddisfarne uno) non "," (AND, deve soddisfarli tutti) — verificato dal
// vivo il 01/12/2026: con due piattaforme, "," dà 432 risultati (solo in comune), "|" ne dà 8552 (unione).
// Selezionare più valori nello stesso filtro deve ampliare i risultati, non restringerli a un'intersezione quasi vuota.
function buildPersonParams(mediaType: MediaType, personIds?: readonly PersonFilterShape[] | null) {
  if (mediaType === "TV" || !personIds || personIds.length === 0) return {};
  const cast = personIds.filter((person) => person.role === "CAST").map((person) => person.id);
  const crew = personIds.filter((person) => person.role === "CREW").map((person) => person.id);
  return {
    with_cast: cast.length > 0 ? cast.join("|") : undefined,
    with_crew: crew.length > 0 ? crew.join("|") : undefined,
  };
}

/** Tutti i parametri comuni a /discover/movie e /discover/tv, tradotti dal filtro unico (§6). */
export function buildDiscoverParams(args: DiscoverMediaArgs): Record<string, string | number | undefined> {
  return {
    with_genres: args.genreIds && args.genreIds.length > 0 ? args.genreIds.join("|") : undefined,
    with_watch_providers: args.watchProviderIds && args.watchProviderIds.length > 0 ? args.watchProviderIds.join("|") : undefined,
    // Senza, TMDB include anche noleggio/acquisto per quella piattaforma: la card
    // mostra solo l'abbonamento (detailToAvailability, §3), un titolo disponibile
    // lì solo a noleggio passava il filtro ma appariva "senza piattaforma".
    with_watch_monetization_types:
      args.watchProviderIds && args.watchProviderIds.length > 0 ? "flatrate" : undefined,
    watch_region: "IT",
    with_keywords: args.keywordIds && args.keywordIds.length > 0 ? args.keywordIds.join("|") : undefined,
    "with_runtime.gte": args.runtimeMin ?? undefined,
    "with_runtime.lte": args.runtimeMax ?? undefined,
    "vote_average.gte": args.voteMin ?? undefined,
    with_original_language: args.originalLanguage ?? undefined,
    with_origin_country:
      args.originCountries && args.originCountries.length > 0 ? args.originCountries.join("|") : undefined,
    sort_by: args.sortBy ?? "popularity.desc",
    page: args.page ?? 1,
    ...buildYearRangeParams(args.mediaType, args.yearFrom, args.yearTo),
    ...buildPersonParams(args.mediaType, args.personIds),
  };
}
