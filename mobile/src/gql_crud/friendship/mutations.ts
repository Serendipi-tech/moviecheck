import { gql } from "@apollo/client";

export const SEND_FRIEND_REQUEST = gql`
  mutation SendFriendRequest($username: String!) {
    sendFriendRequest(username: $username) {
      id
      status
    }
  }
`;

export const RESPOND_TO_FRIEND_REQUEST = gql`
  mutation RespondToFriendRequest($friendshipId: ID!, $accept: Boolean!) {
    respondToFriendRequest(friendshipId: $friendshipId, accept: $accept)
  }
`;
