import { useEffect, useRef, useState } from "react";
import { useQuery } from "@apollo/client/react";
import { DISCOVER_MEDIA } from "../../gql_crud/discover/queries";
import type { DiscoverFilters, MediaSummary, MediaType } from "../../types/domain";

type DiscoverVariables = { mediaType: MediaType } & DiscoverFilters;

// TMDB restituisce 20 titoli a pagina, sempre, per /discover/movie e /discover/tv:
// senza richiedere esplicitamente le pagine successive non si va mai oltre i primi 20.
export function useDiscover(params: DiscoverVariables) {
  const [page, setPage] = useState(1);
  const [results, setResults] = useState<MediaSummary[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);

  // Cambiare mediaType o un qualsiasi filtro è una ricerca nuova: si riparte da pagina 1,
  // non si continua ad accodare risultati della ricerca precedente.
  const variablesKey = JSON.stringify(params);
  const previousKeyRef = useRef(variablesKey);

  const { data, loading, error, fetchMore } = useQuery<{ discoverMedia: MediaSummary[] }>(DISCOVER_MEDIA, {
    variables: { ...params, page: 1 },
  });

  useEffect(() => {
    if (previousKeyRef.current !== variablesKey) {
      previousKeyRef.current = variablesKey;
      setPage(1);
    }
  }, [variablesKey]);

  useEffect(() => {
    if (page === 1 && data) setResults(data.discoverMedia);
  }, [data, page]);

  // 20 risultati esatti è anche l'unico segnale che esiste una pagina successiva:
  // TMDB non restituisce qui il totale, meno di 20 vuol dire che era l'ultima.
  const hasMore = results.length > 0 && results.length % 20 === 0;

  const loadMore = async () => {
    if (loading || loadingMore || !hasMore) return;
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const more = await fetchMore({ variables: { ...params, page: nextPage } });
      const newItems = more.data?.discoverMedia ?? [];
      if (newItems.length > 0) {
        setResults((current) => [...current, ...newItems]);
        setPage(nextPage);
      }
    } finally {
      setLoadingMore(false);
    }
  };

  return {
    results,
    loading: loading && page === 1,
    loadingMore,
    hasMore,
    loadMore,
    error,
  };
}
