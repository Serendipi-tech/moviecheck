import { useQuery } from "@apollo/client/react";
import { WATCH_PROVIDERS } from "../../gql_crud/discover/watchProviders.queries";
import type { MediaType, WatchProvider } from "../../types/domain";

/** Catalogo piattaforme streaming per il tipo di media corrente (cache 24h lato backend). */
export function useWatchProviders(mediaType: MediaType) {
  const { data, loading, error } = useQuery<{ watchProviders: WatchProvider[] }>(WATCH_PROVIDERS, {
    variables: { mediaType },
  });

  return {
    watchProviders: data?.watchProviders ?? [],
    loading,
    error,
  };
}
