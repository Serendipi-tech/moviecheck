import { gql } from "@apollo/client";

export const ADD_LIST_MEMBER = gql`
  mutation AddListMember($listId: ID!, $username: String!) {
    addListMember(listId: $listId, username: $username) {
      id
      name
      itemCount
      isOwner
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

export const REMOVE_LIST_MEMBER = gql`
  mutation RemoveListMember($listId: ID!, $userId: ID!) {
    removeListMember(listId: $listId, userId: $userId) {
      id
      name
      itemCount
      isOwner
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
