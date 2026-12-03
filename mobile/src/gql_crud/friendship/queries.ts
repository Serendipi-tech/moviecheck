import { gql } from "@apollo/client";

export const MY_FRIENDS = gql`
  query MyFriends {
    myFriends {
      id
      username
      displayName
      avatarId
    }
  }
`;

export const PENDING_FRIEND_REQUESTS = gql`
  query PendingFriendRequests {
    pendingFriendRequests {
      id
      status
      requester {
        id
        username
        displayName
        avatarId
      }
    }
  }
`;

export const SENT_FRIEND_REQUESTS = gql`
  query SentFriendRequests {
    sentFriendRequests {
      id
      status
      addressee {
        id
        username
        displayName
        avatarId
      }
    }
  }
`;

export const SEARCH_USERS = gql`
  query SearchUsers($query: String!) {
    searchUsers(query: $query) {
      id
      username
      displayName
      avatarId
    }
  }
`;
