import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Button } from "../atoms/Button";
import type { FavoriteItem, MediaType } from "../../types/domain";
import { useFavorites } from "../../utils/hooks/useFavorites";
import { useRatings } from "../../utils/hooks/useRatings";

type MovieDetailScreenProps = {
  tmdbId: number;
  mediaType: MediaType;
};

export function MovieDetailScreen({ tmdbId, mediaType }: MovieDetailScreenProps) {
  const { t } = useTranslation();
  const { favorites, toggleFavorite } = useFavorites();
  const { rate } = useRatings();

  const isFavorite = favorites.some((f: FavoriteItem) => f.tmdbId === tmdbId && f.mediaType === mediaType);

  return (
    <View className="flex-1 gap-4 bg-background p-6">
      <Text className="text-2xl font-bold text-text">
        {mediaType === "MOVIE" ? t("common.movie") : t("common.tv")} #{tmdbId}
      </Text>
      <Button
        label={isFavorite ? t("movieDetail.removeFavorite") : t("movieDetail.addFavorite")}
        onPress={() => toggleFavorite(tmdbId, mediaType)}
      />
      <Button label={t("movieDetail.rateExample")} variant="ghost" onPress={() => rate(tmdbId, mediaType, 8)} />
    </View>
  );
}
