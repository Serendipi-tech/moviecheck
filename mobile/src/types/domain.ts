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

export type MovieSummary = {
  tmdbId: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  releaseYear: number | null;
  voteAverage: number | null;
  myRating: number | null;
  isFavorite: boolean;
};

export type Rating = {
  id: string;
  tmdbId: number;
  mediaType: MediaType;
  score: number;
  note: string | null;
};

export type FavoriteItem = {
  id: string;
  tmdbId: number;
  mediaType: MediaType;
  addedAt: string;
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
  withGenres?: number[];
  year?: number;
  withWatchProviders?: number[];
  sortBy?: string;
  page?: number;
};
