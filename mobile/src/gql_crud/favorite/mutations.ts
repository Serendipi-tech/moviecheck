import { gql } from "@apollo/client";

export const TOGGLE_FAVORITE = gql`
  mutation ToggleFavorite($tmdbId: Int!, $mediaType: MediaType!) {
    toggleFavorite(tmdbId: $tmdbId, mediaType: $mediaType) {
      id
      tmdbId
      mediaType
      addedAt
    }
  }
`;
