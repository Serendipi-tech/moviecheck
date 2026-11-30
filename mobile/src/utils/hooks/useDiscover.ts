import { useQuery } from "@apollo/client/react";
import { DISCOVER_MEDIA } from "../../gql_crud/discover/queries";
import type { DiscoverParams, MediaSummary } from "../../types/domain";

export function useDiscover(params: DiscoverParams) {
  const { data, loading, error, refetch } = useQuery<{ discoverMedia: MediaSummary[] }>(
    DISCOVER_MEDIA,
    {
      variables: {
        mediaType: params.mediaType,
        withGenres: params.withGenres,
        year: params.year,
        withWatchProviders: params.withWatchProviders,
        sortBy: params.sortBy ?? "popularity.desc",
        page: params.page ?? 1,
      },
    },
  );

  return {
    results: data?.discoverMedia ?? [],
    loading,
    error,
    refetch,
  };
}
