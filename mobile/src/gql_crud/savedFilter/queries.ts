import { gql } from "@apollo/client";

export const MY_SAVED_FILTERS = gql`
  query MySavedFilters {
    mySavedFilters {
      id
      name
      params
    }
  }
`;
