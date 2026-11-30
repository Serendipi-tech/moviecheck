export type MediaType = "MOVIE" | "TV";

export type User = {
  id: string;
  email: string;
  displayName: string | null;
};

export type AuthPayload = {
  token: string;
  user: User;
};

/** Riferimento a un contenuto TMDB: è così che il nostro DB lo collega, senza copiarlo. */
export type MediaRef = {
  tmdbId: number;
  mediaType: MediaType;
};

/** Scheda sintetica: quanto basta a una card in griglia. Vale sia per i film sia per le serie. */
export type MediaSummary = MediaRef & {
  title: string;
  overview: string | null;
  posterPath: string | null;
  releaseYear: number | null;
  voteAverage: number | null;
  genres: string[];
  myRating: number | null;
  isFavorite: boolean;
  isWatched: boolean;
  /** null per i film; per le serie quante stagioni hai visto */
  seasonsWatched: number | null;
};

export type CastMember = {
  tmdbId: number;
  name: string;
  character: string | null;
  profilePath: string | null;
};

/**
 * Scheda completa. `totalSeasons` sta solo qui e non in MediaSummary:
 * TMDB non lo include negli elenchi /discover, servirebbe una chiamata per ogni card.
 */
export type MediaDetail = MediaSummary & {
  backdropPath: string | null;
  runtimeMinutes: number | null;
  totalSeasons: number | null;
  tagline: string | null;
  trailerYoutubeKey: string | null;
  cast: CastMember[];
  similar: MediaSummary[];
};

export type Rating = {
  id: string;
  tmdbId: number;
  mediaType: MediaType;
  score: number;
  note: string | null;
};

export type ListSummary = {
  id: string;
  name: string;
  itemCount: number;
};

export type SavedFilter = {
  id: string;
  name: string;
  params: Record<string, unknown>;
};

export type DiscoverParams = {
  mediaType: MediaType;
  withGenres?: number[];
  year?: number;
  withWatchProviders?: number[];
  sortBy?: string;
  page?: number;
};
