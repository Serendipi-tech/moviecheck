import { gql } from "@apollo/client";
import { MEDIA_SUMMARY_FIELDS } from "../media/fragments";

/**
 * Restituisce già i titoli arricchiti, non i soli riferimenti:
 * il backend conosce i preferiti dell'utente, mandarli al client
 * per farseli rispedire sarebbe un viaggio inutile.
 */
export const FAVORITE_MEDIA = gql`
  ${MEDIA_SUMMARY_FIELDS}
  query FavoriteMedia {
    favoriteMedia {
      ...MediaSummaryFields
    }
  }
`;
