import { useMutation, useQuery } from "@apollo/client/react";
import { TOGGLE_FAVORITE } from "../../gql_crud/favorite/mutations";
import { MY_FAVORITES } from "../../gql_crud/favorite/queries";
import type { FavoriteItem, MediaType } from "../../types/domain";

export function useFavorites() {
  const { data, loading, error } = useQuery<{ myFavorites: FavoriteItem[] }>(MY_FAVORITES);
  const [toggleFavoriteMutation] = useMutation(TOGGLE_FAVORITE, {
    refetchQueries: [{ query: MY_FAVORITES }],
  });

  const toggleFavorite = (tmdbId: number, mediaType: MediaType) =>
    toggleFavoriteMutation({ variables: { tmdbId, mediaType } });

  return {
    favorites: data?.myFavorites ?? [],
    loading,
    error,
    toggleFavorite,
  };
}
