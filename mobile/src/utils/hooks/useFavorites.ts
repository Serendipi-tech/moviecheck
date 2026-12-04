import { useMutation, useQuery } from "@apollo/client/react";
import { TOGGLE_FAVORITE } from "../../gql_crud/favorite/mutations";
import { FAVORITE_MEDIA } from "../../gql_crud/favorite/queries";
import type { MediaSummary, MediaType } from "../../types/domain";

export function useFavorites() {
  const { data, loading, error, refetch } = useQuery<{ favoriteMedia: MediaSummary[] }>(FAVORITE_MEDIA);

  // Il campo isFavorite si aggiorna da solo ovunque grazie alla normalizzazione
  // Apollo; va invece rifatta la query dell'elenco, perché cambia chi ne fa parte.
  const [toggleFavoriteMutation] = useMutation(TOGGLE_FAVORITE, {
    refetchQueries: ["FavoriteMedia", "MediaDetails"],
  });

  const toggleFavorite = (tmdbId: number, mediaType: MediaType) =>
    toggleFavoriteMutation({ variables: { tmdbId, mediaType } });

  return {
    favorites: data?.favoriteMedia ?? [],
    loading,
    error,
    toggleFavorite,
    refetch,
  };
}
