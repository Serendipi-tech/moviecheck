import { useMutation, useQuery } from "@apollo/client/react";
import { DELETE_RATING, UPSERT_RATING } from "../../gql_crud/rating/mutations";
import { MY_RATINGS } from "../../gql_crud/rating/queries";
import type { MediaType, Rating } from "../../types/domain";

export function useRatings() {
  const { data, loading, error } = useQuery<{ myRatings: Rating[] }>(MY_RATINGS);
  // MediaSummary non ha un campo id: senza questo, il voto non si vede
  // aggiornato nel dettaglio finché non si riapre la schermata.
  const refetchQueries = ["MyRatings", "MediaDetails"];
  const [upsertRatingMutation] = useMutation(UPSERT_RATING, { refetchQueries });
  const [deleteRatingMutation] = useMutation(DELETE_RATING, { refetchQueries });

  const rate = (tmdbId: number, mediaType: MediaType, score: number, note?: string) =>
    upsertRatingMutation({ variables: { tmdbId, mediaType, score, note } });

  const removeRating = (tmdbId: number, mediaType: MediaType) =>
    deleteRatingMutation({ variables: { tmdbId, mediaType } });

  return {
    ratings: data?.myRatings ?? [],
    loading,
    error,
    rate,
    removeRating,
  };
}
