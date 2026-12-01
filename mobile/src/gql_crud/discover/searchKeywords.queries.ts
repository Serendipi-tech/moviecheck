import { gql } from "@apollo/client";

export const SEARCH_KEYWORDS = gql`
  query SearchKeywords($query: String!) {
    searchKeywords(query: $query) {
      id
      name
    }
  }
`;
