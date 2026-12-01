import { gql } from "@apollo/client";

export const SEARCH_PEOPLE = gql`
  query SearchPeople($query: String!) {
    searchPeople(query: $query) {
      id
      name
      profilePath
      department
    }
  }
`;
