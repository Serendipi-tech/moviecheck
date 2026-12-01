import { useQuery } from "@apollo/client/react";
import { GENRES } from "../../gql_crud/discover/genres.queries";
import type { Genre, MediaType } from "../../types/domain";

/** Catalogo generi per il tipo di media corrente (cache 24h lato backend). */
export function useGenres(mediaType: MediaType) {
  const { data, loading, error } = useQuery<{ genres: Genre[] }>(GENRES, {
    variables: { mediaType },
  });

  return {
    genres: data?.genres ?? [],
    loading,
    error,
  };
}
