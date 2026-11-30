import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { RatingBadge } from "../atoms/RatingBadge";
import type { MediaSummary } from "../../types/domain";

type MediaCardProps = {
  media: MediaSummary;
  onPress: () => void;
  onToggleFavorite: () => void;
};

// Forma minima del contratto di Fase 0: l'agente "fondamenta UI" la sostituisce
// con poster, trama troncata e segno "visto".
export function MediaCard({ media, onPress, onToggleFavorite }: MediaCardProps) {
  const { t } = useTranslation();

  return (
    <Pressable onPress={onPress} className="flex-row items-center gap-3 rounded-xl bg-surface p-3">
      <View className="flex-1 gap-1">
        <Text className="font-semibold text-text">{media.title}</Text>
        <Text className="text-caption text-muted">
          {media.mediaType === "MOVIE" ? t("common.movie") : t("common.tv")} ·{" "}
          {media.releaseYear ?? t("common.notAvailable")}
        </Text>
      </View>
      <RatingBadge score={media.myRating} />
      <Pressable onPress={onToggleFavorite} hitSlop={8}>
        <Text className="text-section">{media.isFavorite ? "★" : "☆"}</Text>
      </Pressable>
    </Pressable>
  );
}
