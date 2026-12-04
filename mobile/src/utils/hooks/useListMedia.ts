import { useQuery } from "@apollo/client/react";
import { LIST_MEDIA } from "../../gql_crud/list/queries";
import type { MediaSummary } from "../../types/domain";

export function useListMedia(listId: string) {
  const { data, loading, error, refetch } = useQuery<{ listMedia: MediaSummary[] }>(LIST_MEDIA, {
    variables: { listId },
    skip: !listId,
  });

  return {
    items: data?.listMedia ?? [],
    loading,
    error,
    refetch,
  };
}
