import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { MediaCard } from "../molecules/MediaCard";
import { colors } from "../../theme/colors";
import type { MediaSummary, MediaType } from "../../types/domain";

type MediaGridProps = {
  items: MediaSummary[];
  loading: boolean;
  emptyLabel: string;
  onSelectMedia: (tmdbId: number, mediaType: MediaType) => void;
  onToggleFavorite: (tmdbId: number, mediaType: MediaType) => void;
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
}: MediaGridProps) {
  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => `${item.mediaType}-${item.tmdbId}`}
      numColumns={2}
      contentContainerStyle={{ gap: 12, paddingHorizontal: 12, paddingBottom: 12 }}
      columnWrapperStyle={{ gap: 12 }}
      ListEmptyComponent={<Text className="text-body text-muted">{emptyLabel}</Text>}
      renderItem={({ item }) => (
        <View className="flex-1">
          <MediaCard
            media={item}
            onPress={() => onSelectMedia(item.tmdbId, item.mediaType)}
            onToggleFavorite={() => onToggleFavorite(item.tmdbId, item.mediaType)}
          />
        </View>
      )}
    />
  );
}
