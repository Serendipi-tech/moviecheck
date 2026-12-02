import { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { PosterImage } from "../atoms/PosterImage";
import { RatingBadge } from "../atoms/RatingBadge";
import { WatchedMark } from "../atoms/WatchedMark";
import { Icon } from "../atoms/Icon";
import { AddToListSheet } from "./AddToListSheet";
import { colors } from "../../theme/colors";
import { tmdbImageUrl } from "../../utils/generic_function";
import type { MediaSummary } from "../../types/domain";

// Oltre questa soglia i loghi piattaforma uscirebbero dal bordo della card: il resto va in un "+N".
const MAX_PROVIDER_LOGOS = 4;

// Più grandi di una Icon normale (20): qui sono gli unici tre tocchi diretti della
// card, meritano un bersaglio più comodo del testo o del badge voto accanto.
const ACTION_ICON_SIZE = 24;

type MediaCardProps = {
  media: MediaSummary;
  onPress: () => void;
  onToggleFavorite: () => void;
  onToggleWatched: () => void;
};

/**
 * Card per la griglia a 2 colonne. Un solo badge voto: "mine" se l'utente ha
 * già votato, altrimenti "tmdb" — mai insieme, lo spazio è conteso.
 */
export function MediaCard({ media, onPress, onToggleFavorite, onToggleWatched }: MediaCardProps) {
  const { t } = useTranslation();
  const mediaTypeLabel = media.mediaType === "MOVIE" ? t("common.movie") : t("common.tv");
  const [isAddToListOpen, setIsAddToListOpen] = useState(false);

  return (
    <Pressable onPress={onPress} className="flex-1 gap-2 rounded-xl bg-surface p-2 active:opacity-80">
      <View className="relative">
        <PosterImage path={media.posterPath} size="w185" className="w-full rounded-lg" />
        <View className="absolute right-1 top-1">
          <WatchedMark watched={media.isWatched} />
        </View>
      </View>

      <Text className="text-card font-semibold text-text" numberOfLines={1}>
        {media.title}
      </Text>

      <View className="flex-row items-center gap-3">
        <Pressable onPress={() => setIsAddToListOpen(true)} hitSlop={8} className="active:opacity-60">
          <Icon name="add-circle-outline" size={ACTION_ICON_SIZE} color={colors.muted} />
        </Pressable>
        <Pressable onPress={onToggleFavorite} hitSlop={8} className="active:opacity-60">
          <Icon
            name={media.isFavorite ? "heart" : "heart-outline"}
            size={ACTION_ICON_SIZE}
            color={colors.primary}
          />
        </Pressable>
        <Pressable onPress={onToggleWatched} hitSlop={8} className="active:opacity-60">
          <Icon name={media.isWatched ? "eye" : "eye-outline"} size={ACTION_ICON_SIZE} color={colors.muted} />
        </Pressable>
      </View>

      <View className="flex-row items-center justify-between">
        <Text className="text-caption text-muted">
          {mediaTypeLabel} · {media.releaseYear ?? t("common.notAvailable")}
          {media.productionCountries.length > 0 ? ` · ${media.productionCountries.join(", ")}` : ""}
        </Text>
        {media.myRating !== null ? (
          <RatingBadge score={media.myRating} variant="mine" />
        ) : (
          <RatingBadge score={media.voteAverage} variant="tmdb" />
        )}
      </View>

      {media.watchProviders.length > 0 ? (
        <View className="flex-row flex-wrap items-center gap-1">
          {media.watchProviders.slice(0, MAX_PROVIDER_LOGOS).map((provider) => (
            <Image
              key={provider.name}
              source={{ uri: tmdbImageUrl(provider.logoPath, "w45") ?? undefined }}
              className="h-5 w-5 rounded"
            />
          ))}
          {media.watchProviders.length > MAX_PROVIDER_LOGOS ? (
            <Text className="text-caption text-muted">+{media.watchProviders.length - MAX_PROVIDER_LOGOS}</Text>
          ) : null}
        </View>
      ) : null}

      {media.overview ? (
        <Text className="text-body text-muted" numberOfLines={2}>
          {media.overview}
        </Text>
      ) : null}

      <AddToListSheet
        visible={isAddToListOpen}
        onClose={() => setIsAddToListOpen(false)}
        tmdbId={media.tmdbId}
        mediaType={media.mediaType}
      />
    </Pressable>
  );
}
