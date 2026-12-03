import { FlatList, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { MediaCard } from "../molecules/MediaCard";
import { LoadingIndicator } from "../atoms/LoadingIndicator";
import { Button } from "../atoms/Button";
import type { MediaSummary, MediaType } from "../../types/domain";

type MediaGridProps = {
  items: MediaSummary[];
  loading: boolean;
  emptyLabel: string;
  onSelectMedia: (tmdbId: number, mediaType: MediaType) => void;
  onToggleFavorite: (tmdbId: number, mediaType: MediaType) => void;
  /** Il valore attuale lo decide MediaCard (legge la cache live, non `item`, che è una fotografia). */
  onToggleWatched: (tmdbId: number, mediaType: MediaType, nextWatched: boolean) => void;
  /** Solo Scopri pagina (i dati TMDB sono molti di più dei 20 di una pagina): Preferiti e Liste no. */
  onLoadMore?: () => void;
  hasMore?: boolean;
  loadingMore?: boolean;
};

/**
 * Griglia a 2 colonne condivisa da Scopri, Preferiti e Lista: evita di
 * riscrivere la stessa FlatList tre volte.
 *
 * Caricamento successivo dietro un bottone esplicito, non onEndReached: dentro
 * una FlatList virtualizzata lo scroll automatico non scattava sempre in modo
 * affidabile. Un tocco esplicito funziona sempre, a costo di un gesto in più.
 */
export function MediaGrid({
  items,
  loading,
  emptyLabel,
  onSelectMedia,
  onToggleFavorite,
  onToggleWatched,
  onLoadMore,
  hasMore = false,
  loadingMore = false,
}: MediaGridProps) {
  const { t } = useTranslation();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <LoadingIndicator />
      </View>
    );
  }

  return (
    <FlatList
      data={items}
      // renderItem calcola isLastOdd da items.length, un valore esterno al
      // singolo elemento: senza extraData, FlatList non ri-renderizza le celle
      // già viste quando cambia solo la lunghezza totale (es. dopo "Carica
      // altri") — la card prima "ultima dispari" resta larga la metà anche
      // quando non lo è più, da lì le celle sovrapposte scorrendo indietro.
      extraData={items.length}
      keyExtractor={(item) => `${item.mediaType}-${item.tmdbId}`}
      numColumns={2}
      contentContainerStyle={{ gap: 12, paddingHorizontal: 16, paddingBottom: 16 }}
      columnWrapperStyle={{ gap: 12 }}
      ListEmptyComponent={<Text className="text-body text-muted">{emptyLabel}</Text>}
      ListFooterComponent={
        loadingMore ? (
          <View style={{ paddingVertical: 16 }}>
            <LoadingIndicator />
          </View>
        ) : hasMore && onLoadMore ? (
          <View style={{ paddingTop: 4 }}>
            <Button label={t("discover.loadMore")} variant="ghost" onPress={onLoadMore} />
          </View>
        ) : undefined
      }
      renderItem={({ item, index }) => {
        // Riga finale con una sola card: senza questo si allarga a tutta larghezza
        // invece di restare della stessa misura delle altre.
        const isLastOdd = items.length % 2 !== 0 && index === items.length - 1;
        return (
          <View style={isLastOdd ? { width: "48%" } : { flex: 1 }}>
            <MediaCard
              media={item}
              onPress={() => onSelectMedia(item.tmdbId, item.mediaType)}
              onToggleFavorite={() => onToggleFavorite(item.tmdbId, item.mediaType)}
              onToggleWatched={(nextWatched) => onToggleWatched(item.tmdbId, item.mediaType, nextWatched)}
            />
          </View>
        );
      }}
    />
  );
}
