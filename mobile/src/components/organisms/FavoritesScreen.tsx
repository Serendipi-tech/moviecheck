import { FlatList, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useFavorites } from "../../utils/hooks/useFavorites";

export function FavoritesScreen() {
  const { t } = useTranslation();
  const { favorites, loading, toggleFavorite } = useFavorites();

  return (
    <View className="flex-1 bg-background p-4">
      <Text className="mb-4 text-2xl font-bold text-text">{t("favorites.title")}</Text>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => (
          <View className="flex-row items-center justify-between rounded-xl bg-surface p-3">
            <Text className="text-text">
              {item.mediaType === "MOVIE" ? t("common.movie") : t("common.tv")} #{item.tmdbId}
            </Text>
            <Text className="text-primary" onPress={() => toggleFavorite(item.tmdbId, item.mediaType)}>
              {t("favorites.remove")}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text className="text-muted">{loading ? t("common.loading") : t("favorites.empty")}</Text>
        }
      />
    </View>
  );
}
