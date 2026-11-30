import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { PosterImage } from "../atoms/PosterImage";
import { RatingBadge } from "../atoms/RatingBadge";
import { WatchedMark } from "../atoms/WatchedMark";
import type { MediaSummary } from "../../types/domain";

type MediaCardProps = {
  media: MediaSummary;
  onPress: () => void;
  onToggleFavorite: () => void;
};

/**
 * Card per la griglia a 2 colonne. Un solo badge voto: "mine" se l'utente ha
 * già votato, altrimenti "tmdb" — mai insieme, lo spazio è conteso.
 */
export function MediaCard({ media, onPress, onToggleFavorite }: MediaCardProps) {
  const { t } = useTranslation();
  const mediaTypeLabel = media.mediaType === "MOVIE" ? t("common.movie") : t("common.tv");

  return (
    <Pressable onPress={onPress} className="flex-1 gap-2 rounded-xl bg-surface p-2">
      <View className="relative">
        <PosterImage path={media.posterPath} size="w185" className="w-full rounded-lg" />
        <View className="absolute right-1 top-1">
          <WatchedMark watched={media.isWatched} />
        </View>
      </View>

      <View className="flex-row items-start justify-between gap-2">
        <Text className="flex-1 text-card font-semibold text-text" numberOfLines={1}>
          {media.title}
        </Text>
        <Pressable onPress={onToggleFavorite} hitSlop={8}>
          <Text className="text-card text-primary">{media.isFavorite ? "★" : "☆"}</Text>
        </Pressable>
      </View>

      <View className="flex-row items-center justify-between">
        <Text className="text-caption text-muted">
          {mediaTypeLabel} · {media.releaseYear ?? t("common.notAvailable")}
        </Text>
        {media.myRating !== null ? (
          <RatingBadge score={media.myRating} variant="mine" />
        ) : (
          <RatingBadge score={media.voteAverage} variant="tmdb" />
        )}
      </View>

      {media.overview ? (
        <Text className="text-body text-muted" numberOfLines={2}>
          {media.overview}
        </Text>
      ) : null}
    </Pressable>
  );
}
