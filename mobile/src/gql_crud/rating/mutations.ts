import { gql } from "@apollo/client";

export const UPSERT_RATING = gql`
  mutation UpsertRating($tmdbId: Int!, $mediaType: MediaType!, $score: Int!, $note: String) {
    upsertRating(tmdbId: $tmdbId, mediaType: $mediaType, score: $score, note: $note) {
      id
      tmdbId
      mediaType
      score
      note
    }
  }
`;
