import { useQuery } from "@apollo/client/react";
import { useDebounce } from "./useDebounce";
import { SEARCH_USERS } from "../../gql_crud/friendship/queries";
import type { PublicUser } from "../../types/domain";

/** Ricerca utenti per username con debounce (400ms): stesso schema di usePersonSearch. */
export function useUserSearch(query: string) {
  const debouncedQuery = useDebounce(query, 400).trim();

  const { data, loading, error } = useQuery<{ searchUsers: PublicUser[] }>(SEARCH_USERS, {
    variables: { query: debouncedQuery },
    skip: debouncedQuery.length === 0,
  });

  return {
    results: debouncedQuery.length === 0 ? [] : data?.searchUsers ?? [],
    loading,
    error,
  };
}
