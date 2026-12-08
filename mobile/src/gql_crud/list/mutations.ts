import { gql } from "@apollo/client";

export const CREATE_LIST = gql`
  mutation CreateList($name: String!) {
    createList(name: $name) {
      id
      name
      itemCount
    }
  }
`;

export const SET_LIST_PRIVATE = gql`
  mutation SetListPrivate($listId: ID!, $isPrivate: Boolean!) {
    setListPrivate(listId: $listId, isPrivate: $isPrivate) {
      id
      isPrivate
    }
  }
`;

export const DELETE_LIST = gql`
  mutation DeleteList($listId: ID!) {
    deleteList(listId: $listId)
  }
`;

export const ADD_ITEM_TO_LIST = gql`
  mutation AddItemToList($listId: ID!, $tmdbId: Int!, $mediaType: MediaType!) {
    addItemToList(listId: $listId, tmdbId: $tmdbId, mediaType: $mediaType) {
      id
      name
      itemCount
    }
  }
`;

export const REMOVE_ITEM_FROM_LIST = gql`
  mutation RemoveItemFromList($listId: ID!, $tmdbId: Int!, $mediaType: MediaType!) {
    removeItemFromList(listId: $listId, tmdbId: $tmdbId, mediaType: $mediaType) {
      id
      name
      itemCount
    }
  }
`;
