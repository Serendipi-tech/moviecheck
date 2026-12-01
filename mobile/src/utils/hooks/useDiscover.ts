import { useQuery } from "@apollo/client/react";
import { DISCOVER_MEDIA } from "../../gql_crud/discover/queries";
import type { DiscoverFilters, MediaSummary, MediaType } from "../../types/domain";

export function useDiscover(params: { mediaType: MediaType } & DiscoverFilters) {
  const { data, loading, error, refetch } = useQuery<{ discoverMedia: MediaSummary[] }>(
    DISCOVER_MEDIA,
    {
      variables: {
        mediaType: params.mediaType,
        genreIds: params.genreIds,
        watchProviderIds: params.watchProviderIds,
        yearFrom: params.yearFrom,
        yearTo: params.yearTo,
        personIds: params.personIds,
        keywordIds: params.keywordIds,
        runtimeMin: params.runtimeMin,
        runtimeMax: params.runtimeMax,
        voteMin: params.voteMin,
        originalLanguage: params.originalLanguage,
        originCountry: params.originCountry,
        sortBy: params.sortBy,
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
