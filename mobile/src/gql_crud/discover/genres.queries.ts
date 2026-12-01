import { gql } from "@apollo/client";

export const GENRES = gql`
  query Genres($mediaType: MediaType!) {
    genres(mediaType: $mediaType) {
      id
      name
    }
  }
`;
