import { useQuery } from "@apollo/client/react";
import { COUNTRIES } from "../../gql_crud/discover/countries.queries";
import type { Country } from "../../types/domain";

/** Catalogo paesi (cache 24h lato backend): usato per il filtro origine e per i nomi nelle chip. */
export function useCountries() {
  const { data, loading, error } = useQuery<{ countries: Country[] }>(COUNTRIES);

  return {
    countries: data?.countries ?? [],
    loading,
    error,
  };
}
