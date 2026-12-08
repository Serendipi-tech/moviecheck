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
    $originCountries: [String!]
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
      originCountries: $originCountries
      sortBy: $sortBy
      page: $page
    ) {
      ...MediaSummaryFields
    }
  }
`;

export const SEARCH_MULTI = gql`
  ${MEDIA_SUMMARY_FIELDS}
  query SearchMulti($query: String!, $page: Int) {
    searchMulti(query: $query, page: $page) {
      ...MediaSummaryFields
    }
  }
`;

// mediaDetails restituisce MediaDetail, non MediaSummary: GraphQL non permette di
// spalmare un fragment "on MediaSummary" su un tipo oggetto diverso, anche se i
// campi coincidono (regola delle "possible fragment spreads") — per questo i campi
// qui sono ripetuti, non presi dal fragment condiviso. Solo "similar" sotto resta
// MediaSummary vero, lì il fragment è valido.
export const MEDIA_DETAILS = gql`
  ${MEDIA_SUMMARY_FIELDS}
  query MediaDetails($tmdbId: Int!, $mediaType: MediaType!) {
    mediaDetails(tmdbId: $tmdbId, mediaType: $mediaType) {
      tmdbId
      mediaType
      title
      overview
      posterPath
      releaseYear
      voteAverage
      genres
      myRating
      isFavorite
      isWatched
      seasonsWatched
      watchProviders {
        name
        logoPath
      }
      productionCountries
      listCount
      backdropPath
      runtimeMinutes
      totalSeasons
      totalEpisodes
      tagline
      trailerYoutubeKey
      cast {
        tmdbId
        name
        character
        profilePath
      }
      director {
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
