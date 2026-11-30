export type MovieSummaryShape = {
  tmdbId: number;
  mediaType: "MOVIE" | "TV";
  title: string;
  posterPath: string | null;
  releaseYear: number | null;
  voteAverage: number | null;
  myRating: number | null;
  isFavorite: boolean;
};

export type TmdbDiscoverMovie = {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string | null;
  vote_average: number | null;
};

export type TmdbDiscoverResponse = {
  results: TmdbDiscoverMovie[];
};
