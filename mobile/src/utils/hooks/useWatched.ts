import { useMutation } from "@apollo/client/react";
import { SET_SEASONS_WATCHED, SET_WATCHED } from "../../gql_crud/watched/mutations";
import type { MediaType } from "../../types/domain";

export function useWatched() {
  const [setWatchedMutation] = useMutation(SET_WATCHED);
  const [setSeasonsMutation] = useMutation(SET_SEASONS_WATCHED);

  const setWatched = (tmdbId: number, mediaType: MediaType, watched: boolean) =>
    setWatchedMutation({ variables: { tmdbId, mediaType, watched } });

  // Solo serie: il backend rifiuta un numero superiore alle stagioni esistenti
  const setSeasonsWatched = (tmdbId: number, seasons: number) =>
    setSeasonsMutation({ variables: { tmdbId, seasons } });

  return { setWatched, setSeasonsWatched };
}
