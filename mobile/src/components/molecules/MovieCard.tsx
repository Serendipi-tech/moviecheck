import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { RatingBadge } from "../atoms/RatingBadge";
import type { MovieSummary } from "../../types/domain";

type MovieCardProps = {
  movie: MovieSummary;
  onPress: () => void;
  onToggleFavorite: () => void;
};

export function MovieCard({ movie, onPress, onToggleFavorite }: MovieCardProps) {
  const { t } = useTranslation();

  return (
    <Pressable onPress={onPress} className="flex-row items-center gap-3 rounded-xl bg-surface p-3">
      <View className="flex-1 gap-1">
        <Text className="font-semibold text-text">{movie.title}</Text>
        <Text className="text-xs text-muted">
          {movie.mediaType === "MOVIE" ? t("common.movie") : t("common.tv")} · {movie.releaseYear ?? "—"}
        </Text>
      </View>
      <RatingBadge score={movie.myRating} />
      <Pressable onPress={onToggleFavorite} hitSlop={8}>
        <Text className="text-lg">{movie.isFavorite ? "★" : "☆"}</Text>
      </Pressable>
    </Pressable>
  );
}
