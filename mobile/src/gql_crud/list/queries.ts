import { gql } from "@apollo/client";
import { MEDIA_SUMMARY_FIELDS } from "../media/fragments";

export const MY_LISTS = gql`
  query MyLists {
    myLists {
      id
      name
      itemCount
      isOwner
      owner {
        id
        username
        displayName
      }
      members {
        id
        username
        displayName
      }
    }
  }
`;

/** Contenuto di una lista, già arricchito con i dati TMDB. */
export const LIST_MEDIA = gql`
  ${MEDIA_SUMMARY_FIELDS}
  query ListMedia($listId: ID!) {
    listMedia(listId: $listId) {
      ...MediaSummaryFields
    }
  }
`;
