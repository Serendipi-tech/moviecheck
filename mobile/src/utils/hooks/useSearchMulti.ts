import { useEffect, useRef, useState } from "react";
import { useQuery } from "@apollo/client/react";
import { SEARCH_MULTI } from "../../gql_crud/discover/queries";
import type { MediaSummary } from "../../types/domain";

// Stesso limite di useDiscover: TMDB restituisce 20 risultati a pagina su /search/multi.
export function useSearchMulti(query: string) {
  const trimmedQuery = query.trim();
  const [page, setPage] = useState(1);
  const [results, setResults] = useState<MediaSummary[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  // Niente più da caricare solo quando una pagina torna vuota: searchMulti scarta
  // gli item "person" prima di restituirli, quindi una pagina da meno di 20
  // MediaSummary non vuol dire che TMDB non abbia altre pagine.
  const [exhausted, setExhausted] = useState(false);
  const loadingMoreRef = useRef(false);
  const previousQueryRef = useRef(trimmedQuery);

  const { data, loading, error, fetchMore } = useQuery<{ searchMulti: MediaSummary[] }>(SEARCH_MULTI, {
    variables: { query: trimmedQuery, page: 1 },
    skip: trimmedQuery.length === 0,
  });

  useEffect(() => {
    if (previousQueryRef.current !== trimmedQuery) {
      previousQueryRef.current = trimmedQuery;
      setPage(1);
      setExhausted(false);
    }
  }, [trimmedQuery]);

  useEffect(() => {
    if (page === 1) setResults(data?.searchMulti ?? []);
  }, [data, page]);

  const hasMore = results.length > 0 && !exhausted;

  const loadMore = async () => {
    if (loading || loadingMoreRef.current || !hasMore) return;
    const nextPage = page + 1;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    try {
      const more = await fetchMore({ variables: { query: trimmedQuery, page: nextPage } });
      const newItems = more.data?.searchMulti ?? [];
      if (newItems.length > 0) {
        // Stesso motivo di useDiscover: TMDB può ripetere un titolo su pagine adiacenti,
        // e una chiave duplicata nella FlatList dà card sovrapposte e scroll bloccato.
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

  return {
    results,
    loading: loading && page === 1,
    loadingMore,
    hasMore,
    loadMore,
    error,
  };
}
