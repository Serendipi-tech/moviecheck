import { gql } from "@apollo/client";

export const WATCH_PROVIDERS = gql`
  query WatchProviders($mediaType: MediaType!) {
    watchProviders(mediaType: $mediaType) {
      id
      name
      logoPath
      displayPriority
    }
  }
`;
