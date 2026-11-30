import { gql } from "@apollo/client";

export const MY_FAVORITES = gql`
  query MyFavorites {
    myFavorites {
      id
      tmdbId
      mediaType
      addedAt
    }
  }
`;
