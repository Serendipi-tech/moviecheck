import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { MediaCard } from "../molecules/MediaCard";
import { useDiscover } from "../../utils/hooks/useDiscover";
import { useFavorites } from "../../utils/hooks/useFavorites";
import { colors } from "../../theme/colors";
import type { MediaType } from "../../types/domain";

type DiscoverScreenProps = {
  onSelectMedia: (tmdbId: number, mediaType: MediaType) => void;
};

// Forma minima del contratto di Fase 0: l'agente "Scopri" la sostituisce con
// MediaGrid e il selettore Film/Serie.
export function DiscoverScreen({ onSelectMedia }: DiscoverScreenProps) {
  const { t } = useTranslation();
  const { results, loading } = useDiscover({ mediaType: "MOVIE", page: 1 });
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
      <Text className="mb-4 text-screen font-bold text-text">{t("discover.title")}</Text>
      <FlatList
        data={results}
        keyExtractor={(item) => `${item.mediaType}-${item.tmdbId}`}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => (
          <MediaCard
            media={item}
            onPress={() => onSelectMedia(item.tmdbId, item.mediaType)}
            onToggleFavorite={() => toggleFavorite(item.tmdbId, item.mediaType)}
          />
        )}
        ListEmptyComponent={<Text className="text-muted">{t("discover.empty")}</Text>}
      />
    </View>
  );
}
