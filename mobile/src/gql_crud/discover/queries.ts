import { gql } from "@apollo/client";

export const DISCOVER_MOVIES = gql`
  query DiscoverMovies($withGenres: [Int!], $year: Int, $withWatchProviders: [Int!], $sortBy: String, $page: Int) {
    discoverMovies(
      withGenres: $withGenres
      year: $year
      withWatchProviders: $withWatchProviders
      sortBy: $sortBy
      page: $page
    ) {
      tmdbId
      mediaType
      title
      posterPath
      releaseYear
      voteAverage
      myRating
      isFavorite
    }
  }
`;
