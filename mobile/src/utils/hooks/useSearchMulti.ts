import { useQuery } from "@apollo/client/react";
import { SEARCH_MULTI } from "../../gql_crud/discover/queries";
import type { MediaSummary } from "../../types/domain";

/** Ricerca testuale libera (§8): query vuota non interroga il backend. */
export function useSearchMulti(query: string) {
  const trimmedQuery = query.trim();
  const { data, loading, error } = useQuery<{ searchMulti: MediaSummary[] }>(SEARCH_MULTI, {
    variables: { query: trimmedQuery },
    skip: trimmedQuery.length === 0,
  });

  return {
    results: data?.searchMulti ?? [],
    loading,
    error,
  };
}
