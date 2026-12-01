import { gql } from "@apollo/client";

/**
 * Campi di MediaSummary, in un posto solo.
 * Lo usano discover, preferiti, liste e le mutation: ripeterli a mano
 * significherebbe che una divergenza rompe il contratto senza farsi notare.
 */
export const MEDIA_SUMMARY_FIELDS = gql`
  fragment MediaSummaryFields on MediaSummary {
    tmdbId
    mediaType
    title
    overview
    posterPath
    releaseYear
    voteAverage
    genres
    myRating
    isFavorite
    isWatched
    seasonsWatched
    watchProviders {
      name
      logoPath
    }
    productionCountries
  }
`;
