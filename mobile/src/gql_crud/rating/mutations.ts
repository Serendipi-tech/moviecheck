import { gql } from "@apollo/client";

/**
 * Restituisce MediaSummary per lo stesso motivo di toggleFavorite.
 * Nota: lato backend votare segna anche come "visto" — per questo
 * la risposta include isWatched.
 */
export const UPSERT_RATING = gql`
  mutation UpsertRating($tmdbId: Int!, $mediaType: MediaType!, $score: Int!, $note: String) {
    upsertRating(tmdbId: $tmdbId, mediaType: $mediaType, score: $score, note: $note) {
      tmdbId
      mediaType
      myRating
      isWatched
    }
  }
`;
