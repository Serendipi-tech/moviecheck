import { gql } from "@apollo/client";
import { MEDIA_SUMMARY_FIELDS } from "../media/fragments";

export const MY_LISTS = gql`
  query MyLists {
    myLists {
      id
      name
      itemCount
      isOwner
      isPrivate
      owner {
        id
        username
        displayName
        avatarId
      }
      members {
        id
        username
        displayName
        avatarId
      }
    }
  }
`;

/** Liste pubbliche di un amico (FriendListsScreen): nessun controllo su membership/privacy qui, lo fa il backend. */
export const FRIEND_LISTS = gql`
  query FriendLists($userId: ID!) {
    friendLists(userId: $userId) {
      id
      name
      itemCount
    }
  }
`;

/** Come MY_LISTS, ma con containsItem per sapere quali liste hanno già questo titolo (sheet "aggiungi a una lista"). */
export const MY_LISTS_WITH_MEMBERSHIP = gql`
  query MyListsWithMembership($tmdbId: Int!, $mediaType: MediaType!) {
    myLists {
      id
      name
      itemCount
      containsItem(tmdbId: $tmdbId, mediaType: $mediaType)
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
