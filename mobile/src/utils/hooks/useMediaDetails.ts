import { useQuery } from "@apollo/client/react";
import { MEDIA_DETAILS } from "../../gql_crud/discover/queries";
import type { MediaDetail, MediaType } from "../../types/domain";

export function useMediaDetails(tmdbId: number, mediaType: MediaType) {
  const { data, loading, error } = useQuery<{ mediaDetails: MediaDetail | null }>(MEDIA_DETAILS, {
    variables: { tmdbId, mediaType },
    skip: !tmdbId,
  });

  return {
    media: data?.mediaDetails ?? null,
    loading,
    error,
  };
}
