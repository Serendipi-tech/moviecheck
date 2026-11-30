import { gql } from "@apollo/client";

export const SET_WATCHED = gql`
  mutation SetWatched($tmdbId: Int!, $mediaType: MediaType!, $watched: Boolean!) {
    setWatched(tmdbId: $tmdbId, mediaType: $mediaType, watched: $watched) {
      tmdbId
      mediaType
      isWatched
      seasonsWatched
    }
  }
`;

/** Solo serie. Il backend rifiuta un valore superiore alle stagioni reali di TMDB. */
export const SET_SEASONS_WATCHED = gql`
  mutation SetSeasonsWatched($tmdbId: Int!, $seasons: Int!) {
    setSeasonsWatched(tmdbId: $tmdbId, seasons: $seasons) {
      tmdbId
      mediaType
      isWatched
      seasonsWatched
    }
  }
`;
