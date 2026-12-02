import { useMutation } from "@apollo/client/react";
import { SET_SEASONS_WATCHED, SET_WATCHED } from "../../gql_crud/watched/mutations";
import type { MediaType } from "../../types/domain";

export function useWatched() {
  // MediaSummary non ha un campo id: Apollo non può aggiornare da solo la cache
  // dopo la mutation, va rifatta la query del dettaglio esplicitamente.
  const [setWatchedMutation] = useMutation(SET_WATCHED, { refetchQueries: ["MediaDetails"] });
  const [setSeasonsMutation] = useMutation(SET_SEASONS_WATCHED, { refetchQueries: ["MediaDetails"] });

  const setWatched = (tmdbId: number, mediaType: MediaType, watched: boolean) =>
    setWatchedMutation({ variables: { tmdbId, mediaType, watched } });

  // Solo serie: il backend rifiuta un numero superiore alle stagioni esistenti
  const setSeasonsWatched = (tmdbId: number, seasons: number) =>
    setSeasonsMutation({ variables: { tmdbId, seasons } });

  return { setWatched, setSeasonsWatched };
}
