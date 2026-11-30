import { useQuery } from "@apollo/client/react";
import { DISCOVER_MOVIES } from "../../gql_crud/discover/queries";
import type { DiscoverParams, MovieSummary } from "../../types/domain";

export function useDiscover(params: DiscoverParams) {
  const { data, loading, error, refetch } = useQuery<{ discoverMovies: MovieSummary[] }>(
    DISCOVER_MOVIES,
    {
      variables: {
        withGenres: params.withGenres,
        year: params.year,
        withWatchProviders: params.withWatchProviders,
        sortBy: params.sortBy,
        page: params.page,
      },
    }
  );

  return {
    results: data?.discoverMovies ?? [],
    loading,
    error,
    refetch,
  };
}
