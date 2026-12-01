import { gql } from "@apollo/client";
import { MEDIA_SUMMARY_FIELDS } from "../media/fragments";

export const DISCOVER_MEDIA = gql`
  ${MEDIA_SUMMARY_FIELDS}
  query DiscoverMedia(
    $mediaType: MediaType!
    $genreIds: [Int!]
    $watchProviderIds: [Int!]
    $yearFrom: Int
    $yearTo: Int
    $personIds: [PersonFilterInput!]
    $keywordIds: [Int!]
    $runtimeMin: Int
    $runtimeMax: Int
    $voteMin: Float
    $originalLanguage: String
    $originCountry: String
    $sortBy: String
    $page: Int
  ) {
    discoverMedia(
      mediaType: $mediaType
      genreIds: $genreIds
      watchProviderIds: $watchProviderIds
      yearFrom: $yearFrom
      yearTo: $yearTo
      personIds: $personIds
      keywordIds: $keywordIds
      runtimeMin: $runtimeMin
      runtimeMax: $runtimeMax
      voteMin: $voteMin
      originalLanguage: $originalLanguage
      originCountry: $originCountry
      sortBy: $sortBy
      page: $page
    ) {
      ...MediaSummaryFields
    }
  }
`;

export const SEARCH_MULTI = gql`
  ${MEDIA_SUMMARY_FIELDS}
  query SearchMulti($query: String!) {
    searchMulti(query: $query) {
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
