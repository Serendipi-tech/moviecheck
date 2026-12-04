import { useEffect, useRef, useState } from "react";
import { useApolloClient, useQuery } from "@apollo/client/react";
import { DISCOVER_MEDIA } from "../../gql_crud/discover/queries";
import type { DiscoverFilters, MediaSummary, MediaType } from "../../types/domain";

type DiscoverVariables = { mediaType: MediaType } & DiscoverFilters;

// TMDB restituisce 20 titoli a pagina, sempre, per /discover/movie e /discover/tv:
// senza richiedere esplicitamente le pagine successive non si va mai oltre i primi 20.
export function useDiscover(params: DiscoverVariables) {
  const client = useApolloClient();
  const [page, setPage] = useState(1);
  const [results, setResults] = useState<MediaSummary[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  // Niente più da caricare: lo sappiamo solo quando una pagina torna vuota, non
  // contando quante ne sono arrivate (una pagina da 20 non è detto sia l'ultima,
  // e una da meno di 20 non è detto non lo sia).
  const [exhausted, setExhausted] = useState(false);
  // Guardia sincrona: loadingMore (stato React) si aggiorna solo al prossimo
  // render, troppo tardi per bloccare un secondo tocco sul bottone nello stesso tick.
  const loadingMoreRef = useRef(false);

  // Cambiare mediaType o un qualsiasi filtro è una ricerca nuova: si riparte da pagina 1,
  // non si continua ad accodare risultati della ricerca precedente.
  const variablesKey = JSON.stringify(params);
  const previousKeyRef = useRef(variablesKey);

  const { data, loading, error, refetch } = useQuery<{ discoverMedia: MediaSummary[] }>(DISCOVER_MEDIA, {
    variables: { ...params, page: 1 },
  });

  useEffect(() => {
    if (previousKeyRef.current !== variablesKey) {
      previousKeyRef.current = variablesKey;
      setPage(1);
      setExhausted(false);
    }
  }, [variablesKey]);

  useEffect(() => {
    if (page === 1 && data) setResults(data.discoverMedia);
  }, [data, page]);

  const hasMore = results.length > 0 && !exhausted;

  // Query diretta via client.query, non fetchMore: fetchMore scrive il risultato
  // nella cache secondo le regole di merge dei field policy (qui assenti per
  // discoverMedia), un comportamento difficile da prevedere e verificare dal di
  // fuori. Una query diretta restituisce solo il dato: lo stato locale lo gestiamo
  // noi, un accodamento esplicito, niente da indovinare su cosa fa Apollo da solo.
  const loadMore = async () => {
    if (loading || loadingMoreRef.current || !hasMore) return;
    const nextPage = page + 1;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    try {
      const response = await client.query<{ discoverMedia: MediaSummary[] }>({
        query: DISCOVER_MEDIA,
        variables: { ...params, page: nextPage },
        fetchPolicy: "network-only",
      });
      const newItems = response.data?.discoverMedia ?? [];
      if (newItems.length > 0) {
        // TMDB può restituire lo stesso titolo su pagine adiacenti (il ranking per
        // popolarità si sposta fra una richiesta e l'altra): senza togliere i doppioni,
        // keyExtractor nella FlatList si ritrova due item con la stessa chiave.
        setResults((current) => {
          const seen = new Set(current.map((item) => `${item.mediaType}-${item.tmdbId}`));
          const deduped = newItems.filter((item) => !seen.has(`${item.mediaType}-${item.tmdbId}`));
          return [...current, ...deduped];
        });
        setPage(nextPage);
      } else {
        setExhausted(true);
      }
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  };

  // Pull-to-refresh: si riparte da pagina 1 come per un filtro cambiato, poi si
  // rifà davvero la chiamata (altrimenti Apollo potrebbe rispondere dalla cache).
  const refresh = async () => {
    setPage(1);
    setExhausted(false);
    await refetch();
  };

  return {
    results,
    loading: loading && page === 1,
    loadingMore,
    hasMore,
    loadMore,
    refresh,
    error,
  };
}
