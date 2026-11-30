import { gql } from "@apollo/client";

export const SIGNUP = gql`
  mutation Signup($email: String!, $password: String!, $displayName: String) {
    signup(email: $email, password: $password, displayName: $displayName) {
      token
      user {
        id
        email
        displayName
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
      }
    }
  }
`;
