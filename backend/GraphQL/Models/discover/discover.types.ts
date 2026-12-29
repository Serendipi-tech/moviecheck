export type MediaType = "MOVIE" | "TV";

/**
 * Forma minima embeddata in MediaSummary — distinta da WatchProvider (catalogo
 * filtri, §6/§7 del contratto), che ha id+displayPriority.
 */
export type WatchProviderShape = { name: string; logoPath: string | null };

/** Forma di MediaSummary lato server: vale sia per film sia per serie. */
export type MediaSummaryShape = {
  tmdbId: number;
  mediaType: MediaType;
  title: string;
  overview: string | null;
  posterPath: string | null;
  releaseYear: number | null;
  voteAverage: number | null;
  genres: string[];
  myRating: number | null;
  isFavorite: boolean;
  isWatched: boolean;
  seasonsWatched: number | null;
  /** sempre un array, mai null: nessuna piattaforma è un fatto, non un dato mancante */
  watchProviders: WatchProviderShape[];
  /** codici ISO 3166-1, da origin_country — mai production_countries (contratto §3) */
  productionCountries: string[];
  /** In quante liste mie (possedute o condivise con me) compare questo titolo. */
  listCount: number;
  /** Durata film, o di un episodio per le serie (da `episode_run_time`, può mancare). */
  runtimeMinutes: number | null;
  /** Solo serie: numero di stagioni/episodi totali prodotti, non quanti visti. */
  totalSeasons: number | null;
  totalEpisodes: number | null;
};

export type CastMemberShape = {
  tmdbId: number;
  name: string;
  character: string | null;
  profilePath: string | null;
};

export type MediaDetailShape = MediaSummaryShape & {
  backdropPath: string | null;
  tagline: string | null;
  trailerYoutubeKey: string | null;
  cast: CastMemberShape[];
  /** Solo "Director" fra i crew: null se non presente (serie, dato mancante su TMDB). */
  director: CastMemberShape | null;
  similar: MediaSummaryShape[];
};

export type PersonDetailShape = {
  id: number;
  name: string;
  profilePath: string | null;
  // MediaSummary piena, non una forma minima: la modale usa le stesse card di
  // Scopri/ricerca (voto, piattaforme, preferito...), non un semplice poster+titolo.
  credits: MediaSummaryShape[];
};

export type TmdbGenre = { id: number; name: string };
export type TmdbGenreListResponse = { genres: TmdbGenre[] };

export type TmdbDiscoverMovie = {
  id: number;
  title: string;
  overview: string | null;
  poster_path: string | null;
  release_date: string | null;
  vote_average: number | null;
  genre_ids: number[];
};

export type TmdbDiscoverTv = {
  id: number;
  name: string;
  overview: string | null;
  poster_path: string | null;
  first_air_date: string | null;
  vote_average: number | null;
  genre_ids: number[];
};

export type TmdbDiscoverResponse<T> = { results: T[] };

export type TmdbCastMember = { id: number; name: string; character: string | null; profile_path: string | null };
export type TmdbCrewMember = { id: number; name: string; job: string; profile_path: string | null };
export type TmdbVideo = { key: string; site: string; type: string };

/** Una voce di watch/providers.results.<paese> — stessa forma per flatrate/rent/buy (verificato §3). */
export type TmdbWatchProviderEntry = {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
  display_priority: number;
};

/** `append_to_response=watch/providers` — chiave letterale "watch/providers" nella risposta TMDB. */
export type TmdbWatchProvidersAppend = {
  results: Record<string, { flatrate?: TmdbWatchProviderEntry[]; rent?: TmdbWatchProviderEntry[]; buy?: TmdbWatchProviderEntry[] }>;
};

export type TmdbMovieDetail = {
  id: number;
  title: string;
  overview: string | null;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string | null;
  vote_average: number | null;
  runtime: number | null;
  tagline: string | null;
  genres: TmdbGenre[];
  /** assente solo nella lista /discover, sempre presente nel dettaglio (verificato §4) */
  origin_country?: string[];
  "watch/providers"?: TmdbWatchProvidersAppend;
  credits?: { cast: TmdbCastMember[]; crew?: TmdbCrewMember[] };
  videos?: { results: TmdbVideo[] };
  similar?: { results: TmdbDiscoverMovie[] };
};

export type TmdbTvDetail = {
  id: number;
  name: string;
  overview: string | null;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string | null;
  vote_average: number | null;
  number_of_seasons: number | null;
  number_of_episodes: number | null;
  /** Deprecato da TMDB ma ancora presente su molte serie: un solo valore, il primo. */
  episode_run_time?: number[];
  tagline: string | null;
  genres: TmdbGenre[];
  origin_country?: string[];
  "watch/providers"?: TmdbWatchProvidersAppend;
  credits?: { cast: TmdbCastMember[]; crew?: TmdbCrewMember[] };
  videos?: { results: TmdbVideo[] };
  similar?: { results: TmdbDiscoverTv[] };
};

/** Catalogo piattaforme — /watch/providers/movie|tv?watch_region=IT (121 voci, verificato §3). */
export type TmdbWatchProviderCatalogEntry = {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
  display_priority: number;
};
export type TmdbWatchProviderCatalogResponse = { results: TmdbWatchProviderCatalogEntry[] };

/** /configuration/countries — risposta è un array diretto, non {results: []} (verificato). */
export type TmdbCountryEntry = { iso_3166_1: string; english_name: string; native_name: string };

/** /configuration/languages — array diretto, idem. */
export type TmdbLanguageEntry = { iso_639_1: string; english_name: string; name: string };

export type TmdbPersonSearchResult = {
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department?: string;
};
export type TmdbPersonSearchResponse = { results: TmdbPersonSearchResult[] };

/** Una voce di combined_credits.cast/crew — film e serie nella stessa forma, discriminati da media_type. */
// Stessa forma di TmdbDiscoverMovie/TmdbDiscoverTv (più media_type): le card della
// filmografia riusano mapMovieBase/mapTvBase, non una mappatura a parte.
export type TmdbCombinedCreditItem = {
  id: number;
  media_type: string;
  title?: string;
  name?: string;
  overview: string | null;
  poster_path: string | null;
  vote_average: number | null;
  genre_ids: number[];
  release_date?: string;
  first_air_date?: string;
};
export type TmdbCombinedCredits = { cast: TmdbCombinedCreditItem[]; crew: TmdbCombinedCreditItem[] };

/** /person/{id}?append_to_response=combined_credits — per la modale aperta da cast/regista. */
export type TmdbPersonDetail = {
  id: number;
  name: string;
  profile_path: string | null;
  combined_credits?: TmdbCombinedCredits;
};

export type TmdbKeywordSearchResult = { id: number; name: string };
export type TmdbKeywordSearchResponse = { results: TmdbKeywordSearchResult[] };

/** /search/multi — unione discriminata da media_type; "person" viene scartato dal resolver (§8). */
export type TmdbSearchMultiMovie = TmdbDiscoverMovie & { media_type: "movie" };
export type TmdbSearchMultiTv = TmdbDiscoverTv & { media_type: "tv" };
export type TmdbSearchMultiPerson = { media_type: "person"; id: number };
export type TmdbSearchMultiItem = TmdbSearchMultiMovie | TmdbSearchMultiTv | TmdbSearchMultiPerson;
export type TmdbSearchMultiResponse = { results: TmdbSearchMultiItem[] };

/** Risultato di fetchTmdbAvailability — Percorso B del contratto (§4). */
export type AvailabilityShape = {
  productionCountries: string[];
  watchProviders: WatchProviderShape[];
  runtimeMinutes: number | null;
  totalSeasons: number | null;
  totalEpisodes: number | null;
};

// Forme dei cataloghi filtro (§6) — lato server, distinte dagli omonimi tipi mobile (domain.ts).
export type CatalogGenreShape = { id: number; name: string };
export type CatalogWatchProviderShape = { id: number; name: string; logoPath: string | null; displayPriority: number };
export type CountryShape = { code: string; name: string };
export type LanguageShape = { code: string; name: string };
export type PersonShape = { id: number; name: string; profilePath: string | null; department: "ACTING" | "DIRECTING" | "OTHER" };
export type KeywordShape = { id: number; name: string };

export type PersonFilterShape = { id: number; role: "CAST" | "CREW" };

/** Valore validato di SavedFilter.params — DiscoverFilters (mobile, domain.ts) + mediaType (§6). */
export type DiscoverFiltersShape = {
  mediaType: MediaType;
  genreIds: number[];
  watchProviderIds: number[];
  yearFrom: number | null;
  yearTo: number | null;
  personIds: PersonFilterShape[];
  keywordIds: number[];
  runtimeMin: number | null;
  runtimeMax: number | null;
  voteMin: number | null;
  originalLanguage: string | null;
  originCountries: string[];
  sortBy: string;
  onlyUnwatched: boolean;
};
