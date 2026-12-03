import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { MediaCard } from "../molecules/MediaCard";
import { LoadingIndicator } from "../atoms/LoadingIndicator";
import { colors } from "../../theme/colors";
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
  onEndReached?: () => void;
  loadingMore?: boolean;
};

/**
 * Griglia a 2 colonne condivisa da Scopri, Preferiti e Lista: evita di
 * riscrivere la stessa FlatList tre volte.
 */
export function MediaGrid({
  items,
  loading,
  emptyLabel,
  onSelectMedia,
  onToggleFavorite,
  onToggleWatched,
  onEndReached,
  loadingMore = false,
}: MediaGridProps) {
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
      keyExtractor={(item) => `${item.mediaType}-${item.tmdbId}`}
      numColumns={2}
      contentContainerStyle={{ gap: 12, paddingHorizontal: 16, paddingBottom: 16 }}
      columnWrapperStyle={{ gap: 12 }}
      ListEmptyComponent={<Text className="text-body text-muted">{emptyLabel}</Text>}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      ListFooterComponent={
        loadingMore ? <ActivityIndicator style={{ paddingVertical: 16 }} color={colors.primary} /> : undefined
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
