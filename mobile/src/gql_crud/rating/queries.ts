import { gql } from "@apollo/client";

export const MY_RATINGS = gql`
  query MyRatings {
    myRatings {
      id
      tmdbId
      mediaType
      score
      note
    }
  }
`;
