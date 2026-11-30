import { gql } from "@apollo/client";
import { MEDIA_SUMMARY_FIELDS } from "../media/fragments";

export const DISCOVER_MEDIA = gql`
  ${MEDIA_SUMMARY_FIELDS}
  query DiscoverMedia(
    $mediaType: MediaType!
    $withGenres: [Int!]
    $year: Int
    $withWatchProviders: [Int!]
    $sortBy: String
    $page: Int
  ) {
    discoverMedia(
      mediaType: $mediaType
      withGenres: $withGenres
      year: $year
      withWatchProviders: $withWatchProviders
      sortBy: $sortBy
      page: $page
    ) {
      ...MediaSummaryFields
    }
  }
`;

export const MEDIA_DETAILS = gql`
  ${MEDIA_SUMMARY_FIELDS}
  query MediaDetails($tmdbId: Int!, $mediaType: MediaType!) {
    mediaDetails(tmdbId: $tmdbId, mediaType: $mediaType) {
      ...MediaSummaryFields
      backdropPath
      runtimeMinutes
      totalSeasons
      tagline
      trailerYoutubeKey
      cast {
        tmdbId
        name
        character
        profilePath
      }
      similar {
        ...MediaSummaryFields
      }
    }
  }
`;
