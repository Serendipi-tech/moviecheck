import { useQuery } from "@apollo/client/react";
import { LANGUAGES } from "../../gql_crud/discover/languages.queries";
import type { Language } from "../../types/domain";

/** Catalogo lingue originali (cache 24h lato backend). */
export function useLanguages() {
  const { data, loading, error } = useQuery<{ languages: Language[] }>(LANGUAGES);

  return {
    languages: data?.languages ?? [],
    loading,
    error,
  };
}
