import { useQuery } from "@apollo/client/react";
import { useDebounce } from "./useDebounce";
import { SEARCH_KEYWORDS } from "../../gql_crud/discover/searchKeywords.queries";
import type { Keyword } from "../../types/domain";

/** Ricerca parole chiave con debounce (400ms), stesso bisogno di usePersonSearch. */
export function useKeywordSearch(query: string) {
  const debouncedQuery = useDebounce(query, 400).trim();

  const { data, loading, error } = useQuery<{ searchKeywords: Keyword[] }>(SEARCH_KEYWORDS, {
    variables: { query: debouncedQuery },
    skip: debouncedQuery.length === 0,
  });

  return {
    results: debouncedQuery.length === 0 ? [] : data?.searchKeywords ?? [],
    loading,
    error,
  };
}
