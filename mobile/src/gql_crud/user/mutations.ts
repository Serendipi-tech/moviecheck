import { gql } from "@apollo/client";

export const SIGNUP = gql`
  mutation Signup($email: String!, $username: String!, $password: String!, $displayName: String) {
    signup(email: $email, username: $username, password: $password, displayName: $displayName) {
      token
      user {
        id
        email
        username
        displayName
        avatarId
      }
    }
  }
`;

export const LOGIN = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user {
        id
        email
        displayName
        avatarId
      }
    }
  }
`;

export const SET_AVATAR = gql`
  mutation SetAvatar($avatarId: AvatarId!) {
    setAvatar(avatarId: $avatarId) {
      id
      avatarId
    }
  }
`;
