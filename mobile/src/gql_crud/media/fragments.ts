import { gql } from "@apollo/client";

/**
 * Campi di MediaSummary, in un posto solo.
 * Lo usano discover, preferiti, liste e le mutation: ripeterli a mano
 * significherebbe che una divergenza rompe il contratto senza farsi notare.
 */
/**
 * Sottoinsieme di MediaSummary che può cambiare mentre una card resta a schermo
 * (preferito/visto/voto, toccati da un'altra schermata o da un'altra card con lo
 * stesso titolo): letto via useFragment, si aggiorna da solo dalla cache quando
 * una mutation altrove scrive lo stesso tmdbId+mediaType — a differenza di un
 * item copiato in uno stato locale (serve a useDiscover/useSearchMulti per la
 * paginazione), che resta la fotografia di quando è stato caricato.
 */
export const MEDIA_SUMMARY_LIVE_FIELDS = gql`
  fragment MediaSummaryLiveFields on MediaSummary {
    tmdbId
    mediaType
    isFavorite
    isWatched
    myRating
  }
`;

export const MEDIA_SUMMARY_FIELDS = gql`
  fragment MediaSummaryFields on MediaSummary {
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
    runtimeMinutes
    totalSeasons
    totalEpisodes
  }
`;
