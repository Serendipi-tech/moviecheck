import { useQuery } from "@apollo/client/react";
import { useDebounce } from "./useDebounce";
import { SEARCH_PEOPLE } from "../../gql_crud/discover/searchPeople.queries";
import type { Person } from "../../types/domain";

/** Ricerca persone con debounce (400ms): evita una chiamata TMDB a ogni tasto premuto. */
export function usePersonSearch(query: string) {
  const debouncedQuery = useDebounce(query, 400).trim();

  const { data, loading, error } = useQuery<{ searchPeople: Person[] }>(SEARCH_PEOPLE, {
    variables: { query: debouncedQuery },
    skip: debouncedQuery.length === 0,
  });

  return {
    results: debouncedQuery.length === 0 ? [] : data?.searchPeople ?? [],
    loading,
    error,
  };
}
