import { gql } from "@apollo/client";

export const PERSON_DETAILS = gql`
  query PersonDetails($personId: Int!) {
    personDetails(personId: $personId) {
      id
      name
      profilePath
      credits {
        tmdbId
        mediaType
        title
        posterPath
        releaseYear
      }
    }
  }
`;
