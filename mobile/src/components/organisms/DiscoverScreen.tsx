import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { MovieCard } from "../molecules/MovieCard";
import { useDiscover } from "../../utils/hooks/useDiscover";
import { useFavorites } from "../../utils/hooks/useFavorites";
import { colors } from "../../theme/colors";

type DiscoverScreenProps = {
  onSelectMovie: (tmdbId: number, mediaType: "MOVIE" | "TV") => void;
};

export function DiscoverScreen({ onSelectMovie }: DiscoverScreenProps) {
  const { t } = useTranslation();
  const { results, loading } = useDiscover({ sortBy: "popularity.desc", page: 1 });
  const { toggleFavorite } = useFavorites();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background p-4">
      <Text className="mb-4 text-2xl font-bold text-text">{t("discover.title")}</Text>
      <FlatList
        data={results}
        keyExtractor={(item) => `${item.mediaType}-${item.tmdbId}`}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => (
          <MovieCard
            movie={item}
            onPress={() => onSelectMovie(item.tmdbId, item.mediaType)}
            onToggleFavorite={() => toggleFavorite(item.tmdbId, item.mediaType)}
          />
        )}
        ListEmptyComponent={<Text className="text-muted">{t("discover.empty")}</Text>}
      />
    </View>
  );
}
