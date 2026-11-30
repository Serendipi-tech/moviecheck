export type MediaType = "MOVIE" | "TV";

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
};

export type CastMemberShape = {
  tmdbId: number;
  name: string;
  character: string | null;
  profilePath: string | null;
};

/** `totalSeasons` sta solo qui: TMDB non lo include negli elenchi /discover. */
export type MediaDetailShape = MediaSummaryShape & {
  backdropPath: string | null;
  runtimeMinutes: number | null;
  totalSeasons: number | null;
  tagline: string | null;
  trailerYoutubeKey: string | null;
  cast: CastMemberShape[];
  similar: MediaSummaryShape[];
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
export type TmdbVideo = { key: string; site: string; type: string };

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
  credits?: { cast: TmdbCastMember[] };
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
  tagline: string | null;
  genres: TmdbGenre[];
  credits?: { cast: TmdbCastMember[] };
  videos?: { results: TmdbVideo[] };
  similar?: { results: TmdbDiscoverTv[] };
};
