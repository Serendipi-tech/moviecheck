import { gql } from "@apollo/client";

export const SAVE_FILTER = gql`
  mutation SaveFilter($name: String!, $params: JSON!) {
    saveFilter(name: $name, params: $params) {
      id
      name
      params
    }
  }
`;

export const DELETE_SAVED_FILTER = gql`
  mutation DeleteSavedFilter($filterId: ID!) {
    deleteSavedFilter(filterId: $filterId)
  }
`;
