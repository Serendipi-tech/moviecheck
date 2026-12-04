import { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { useFragment } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { PosterImage } from "../atoms/PosterImage";
import { RatingBadge } from "../atoms/RatingBadge";
import { WatchedMark } from "../atoms/WatchedMark";
import { Icon } from "../atoms/Icon";
import { AddToListSheet } from "./AddToListSheet";
import { colors } from "../../theme/colors";
import { tmdbImageUrl } from "../../utils/generic_function";
import { MEDIA_SUMMARY_LIVE_FIELDS } from "../../gql_crud/media/fragments";
import { useMediaCardMetrics } from "../../utils/hooks/useMediaCardMetrics";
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
  /** Non un toggle: chi chiama non ha modo di sapere il valore attuale (vive nella
   * cache via useFragment, non nella prop `media`, che è una fotografia d'origine). */
  onToggleWatched: (nextWatched: boolean) => void;
};

/**
 * Card per la griglia a 2 colonne. Un solo badge voto: "mine" se l'utente ha
 * già votato, altrimenti "tmdb" — mai insieme, lo spazio è conteso.
 */
export function MediaCard({ media, onPress, onToggleFavorite, onToggleWatched }: MediaCardProps) {
  const { t } = useTranslation();
  const { cardHeight, posterHeight, overviewHeight, metaRowHeight } = useMediaCardMetrics();
  const mediaTypeLabel = media.mediaType === "MOVIE" ? t("common.movie") : t("common.tv");
  const [isAddToListOpen, setIsAddToListOpen] = useState(false);

  // `media` è la fotografia di quando la pagina è stata caricata (useDiscover/
  // useSearchMulti la tengono in uno stato locale per la paginazione): un tocco su
  // preferito/visto da un'altra card con lo stesso titolo, o dal dettaglio, non la
  // aggiorna da solo. useFragment legge invece dalla cache normalizzata (stesso
  // tmdbId+mediaType) e si aggiorna ad ogni mutation altrove.
  const { data: live } = useFragment<
    Pick<MediaSummary, "tmdbId" | "mediaType" | "isFavorite" | "isWatched" | "myRating">
  >({
    fragment: MEDIA_SUMMARY_LIVE_FIELDS,
    from: { __typename: "MediaSummary", tmdbId: media.tmdbId, mediaType: media.mediaType },
  });
  const isFavorite = live?.isFavorite ?? media.isFavorite;
  const isWatched = live?.isWatched ?? media.isWatched;
  const myRating = live?.myRating ?? media.myRating;

  return (
    // Altezza fissa, non dedotta dal contenuto: numColumns vuole celle tutte uguali
    // ("Items should all be the same height", doc di FlatList), ed è quello che
    // permette a MediaGrid di dichiarare getItemLayout. overflow-hidden fa da
    // garanzia: nulla può sforare e rendere falsa l'altezza dichiarata.
    <Pressable
      onPress={onPress}
      style={{ height: cardHeight }}
      className="gap-2 overflow-hidden rounded-xl bg-surface p-2 active:opacity-80"
    >
      <View className="relative">
        <PosterImage path={media.posterPath} size="w185" height={posterHeight} className="rounded-lg" />
        <View className="absolute right-1 top-1">
          <WatchedMark watched={isWatched} />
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
          <Icon name={isFavorite ? "heart" : "heart-outline"} size={ACTION_ICON_SIZE} color={colors.primary} />
        </Pressable>
        <Pressable onPress={() => onToggleWatched(!isWatched)} hitSlop={8} className="active:opacity-60">
          <Icon name={isWatched ? "eye" : "eye-outline"} size={ACTION_ICON_SIZE} color={colors.muted} />
        </Pressable>
      </View>

      <View className="flex-row items-center justify-between gap-2" style={{ height: metaRowHeight }}>
        <Text className="flex-1 text-caption text-muted" numberOfLines={1}>
          {mediaTypeLabel} · {media.releaseYear ?? t("common.notAvailable")}
          {media.productionCountries.length > 0 ? ` · ${media.productionCountries.join(", ")}` : ""}
        </Text>
        {myRating !== null ? (
          <RatingBadge score={myRating} variant="mine" />
        ) : (
          <RatingBadge score={media.voteAverage} variant="tmdb" />
        )}
      </View>

      {/* Piattaforme e trama non ci sono per tutti i titoli, ma il loro spazio è
          riservato sempre: è ciò che tiene le card alte uguali. */}
      <View className="h-5 flex-row items-center gap-1">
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

      <View style={{ height: overviewHeight }}>
        <Text className="text-body text-muted" numberOfLines={2}>
          {media.overview ?? ""}
        </Text>
      </View>

      <AddToListSheet
        visible={isAddToListOpen}
        onClose={() => setIsAddToListOpen(false)}
        tmdbId={media.tmdbId}
        mediaType={media.mediaType}
      />
    </Pressable>
  );
}
