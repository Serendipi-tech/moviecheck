import { FlatList, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { MediaCard } from "../molecules/MediaCard";
import { useFavorites } from "../../utils/hooks/useFavorites";
import type { MediaType } from "../../types/domain";

type FavoritesScreenProps = {
  onSelectMedia: (tmdbId: number, mediaType: MediaType) => void;
};

// Forma minima del contratto di Fase 0: l'agente "Preferiti" la sostituisce con MediaGrid.
export function FavoritesScreen({ onSelectMedia }: FavoritesScreenProps) {
  const { t } = useTranslation();
  const { favorites, loading, toggleFavorite } = useFavorites();

  return (
    <View className="flex-1 bg-background p-4">
      <Text className="mb-4 text-screen font-bold text-text">{t("favorites.title")}</Text>
      <FlatList
        data={favorites}
        keyExtractor={(item) => `${item.mediaType}-${item.tmdbId}`}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => (
          <MediaCard
            media={item}
            onPress={() => onSelectMedia(item.tmdbId, item.mediaType)}
            onToggleFavorite={() => toggleFavorite(item.tmdbId, item.mediaType)}
          />
        )}
        ListEmptyComponent={
          <Text className="text-muted">{loading ? t("common.loading") : t("favorites.empty")}</Text>
        }
      />
    </View>
  );
}
