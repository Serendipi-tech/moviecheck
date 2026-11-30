import { gql } from "@apollo/client";

/**
 * Restituisce MediaSummary e non Favorite: così Apollo riconosce l'oggetto
 * (chiave tmdbId+mediaType, vedi apolloClient.ts) e aggiorna da solo la stella
 * in tutte le schermate aperte, senza refetch.
 */
export const TOGGLE_FAVORITE = gql`
  mutation ToggleFavorite($tmdbId: Int!, $mediaType: MediaType!) {
    toggleFavorite(tmdbId: $tmdbId, mediaType: $mediaType) {
      tmdbId
      mediaType
      isFavorite
    }
  }
`;
