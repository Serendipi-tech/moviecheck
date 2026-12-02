import { useState } from "react";
import { ActivityIndicator, Image, Linking, Pressable, ScrollView, Text, View, type ViewStyle } from "react-native";
import { useTranslation } from "react-i18next";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../atoms/Button";
import { BackdropImage } from "../atoms/BackdropImage";
import { PosterImage } from "../atoms/PosterImage";
import { RatingBadge } from "../atoms/RatingBadge";
import { Icon } from "../atoms/Icon";
import { Screen } from "../atoms/Screen";
import { GenreList } from "../molecules/GenreList";
import { SeasonStepper } from "../molecules/SeasonStepper";
import { CastMemberCard } from "../molecules/CastMemberCard";
import { MediaPosterThumb } from "../molecules/MediaPosterThumb";
import { AddToListSheet } from "../molecules/AddToListSheet";
import type { MediaSummary, MediaType } from "../../types/domain";
import { countryFlagEmoji, formatRuntime, tmdbImageUrl } from "../../utils/generic_function";
import { colors } from "../../theme/colors";
import { useMediaDetails } from "../../utils/hooks/useMediaDetails";
import { useFavorites } from "../../utils/hooks/useFavorites";
import { useWatched } from "../../utils/hooks/useWatched";
import { useRatings } from "../../utils/hooks/useRatings";

type MediaDetailScreenProps = {
  tmdbId: number;
  mediaType: MediaType;
};

const RATING_SCORES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** Bottone circolare translucido sopra il backdrop: indietro e preferito usano lo stesso stile. */
function FloatingIconButton({ name, onPress, style }: { name: "chevron-back" | "heart" | "heart-outline"; onPress: () => void; style?: ViewStyle }) {
  return (
    <Pressable
      onPress={onPress}
      style={style}
      className="absolute h-10 w-10 items-center justify-center rounded-full bg-overlay"
    >
      <Icon name={name} color={colors.text} />
    </Pressable>
  );
}

/** Dettaglio completo di un film o di una serie: header, trama, azioni, voto, cast, trailer e simili. */
export function MediaDetailScreen({ tmdbId, mediaType }: MediaDetailScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { media, loading } = useMediaDetails(tmdbId, mediaType);
  const { toggleFavorite } = useFavorites();
  const { setWatched, setSeasonsWatched } = useWatched();
  const { rate } = useRatings();
  // La trama lunga parte chiusa a 4 righe: un tocco la espande, come richiesto dall'utente.
  const [overviewExpanded, setOverviewExpanded] = useState(false);
  const [isAddToListOpen, setIsAddToListOpen] = useState(false);

  // Il back flottante serve anche negli stati di caricamento/errore: senza, lo schermo è un vicolo cieco.
  const backButtonStyle = { top: insets.top + 12, left: 16 };

  if (loading) {
    return (
      <Screen edges={["bottom"]}>
        <FloatingIconButton name="chevron-back" onPress={() => router.back()} style={backButtonStyle} />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  if (!media) {
    return (
      <Screen edges={["bottom"]}>
        <FloatingIconButton name="chevron-back" onPress={() => router.back()} style={backButtonStyle} />
        <View className="flex-1 items-center justify-center px-screen">
          <Text className="text-body text-muted">{t("common.error")}</Text>
        </View>
      </Screen>
    );
  }

  const isMovie = mediaType === "MOVIE";

  // Durata: minuti per i film, numero di stagioni totali per le serie.
  const metaParts = [
    media.releaseYear ? String(media.releaseYear) : null,
    isMovie ? formatRuntime(media.runtimeMinutes) : (media.totalSeasons !== null ? String(media.totalSeasons) : null),
  ].filter((part): part is string => part !== null);
  const metaLabel = metaParts.join(" · ");

  const handleOpenTrailer = () => {
    if (!media.trailerYoutubeKey) return;
    Linking.openURL(`https://www.youtube.com/watch?v=${media.trailerYoutubeKey}`);
  };

  // Navigazione ricorsiva: un titolo simile apre lo stesso schermo con parametri diversi.
  const handleSelectSimilar = (item: MediaSummary) => {
    router.push({
      pathname: "/movie/[id]",
      params: { id: String(item.tmdbId), mediaType: item.mediaType },
    });
  };

  return (
    <Screen edges={["bottom"]}>
      <ScrollView>
        <View>
          <BackdropImage path={media.backdropPath} />
          <FloatingIconButton name="chevron-back" onPress={() => router.back()} style={backButtonStyle} />
          <FloatingIconButton
            name={media.isFavorite ? "heart" : "heart-outline"}
            onPress={() => toggleFavorite(tmdbId, mediaType)}
            style={{ top: insets.top + 12, right: 16 }}
          />
        </View>

        <View className="gap-4 px-screen py-4">
          {/* Poster sovrapposto al backdrop: rompe la pila di blocchi tutti uguali, dà profondità. */}
          <View className="-mt-16 flex-row items-end gap-3">
            <View className="w-28">
              <PosterImage path={media.posterPath} size="w185" className="border-2 border-background" />
            </View>
            <View className="flex-1 gap-1 pb-1">
              <Text className="text-display font-bold text-text">{media.title}</Text>
              {metaLabel ? <Text className="text-body text-muted">{metaLabel}</Text> : null}
            </View>
          </View>

          {media.tagline ? <Text className="text-body italic text-muted">{media.tagline}</Text> : null}

          <GenreList genres={media.genres} />

          {media.watchProviders.length > 0 || media.productionCountries.length > 0 ? (
            <View className="flex-row flex-wrap items-center gap-3">
              {media.watchProviders.length > 0 ? (
                <View className="flex-row flex-wrap items-center gap-1">
                  {media.watchProviders.map((provider) => (
                    <Image
                      key={provider.name}
                      source={{ uri: tmdbImageUrl(provider.logoPath, "w45") ?? undefined }}
                      className="h-7 w-7 rounded-md"
                    />
                  ))}
                </View>
              ) : null}
              {media.productionCountries.length > 0 ? (
                <Text className="text-body text-muted">
                  {media.productionCountries.map((code) => countryFlagEmoji(code)).join(" ")}{" "}
                  {media.productionCountries.join(", ")}
                </Text>
              ) : null}
            </View>
          ) : null}

          <View className="flex-row items-center gap-4">
            <View className="items-center gap-1">
              <Text className="text-caption text-muted">{t("mediaDetail.tmdbRating")}</Text>
              <RatingBadge variant="tmdb" score={media.voteAverage} />
            </View>
            {media.myRating !== null ? (
              <View className="items-center gap-1">
                <Text className="text-caption text-muted">{t("mediaDetail.yourRating")}</Text>
                <RatingBadge variant="mine" score={media.myRating} />
              </View>
            ) : null}
          </View>

          <Pressable onPress={() => setOverviewExpanded((current) => !current)} className="gap-2">
            <Text className="text-section font-semibold text-text">{t("mediaDetail.overview")}</Text>
            <Text className="text-body text-text" numberOfLines={overviewExpanded ? undefined : 4}>
              {media.overview ? media.overview : t("mediaDetail.noOverview")}
            </Text>
          </Pressable>

          {isMovie ? (
            <Button
              label={media.isWatched ? t("mediaDetail.markNotWatched") : t("mediaDetail.markWatched")}
              icon={media.isWatched ? "checkmark-circle" : "checkmark-circle-outline"}
              variant={media.isWatched ? "primary" : "ghost"}
              onPress={() => setWatched(tmdbId, mediaType, !media.isWatched)}
            />
          ) : (
            <SeasonStepper
              watched={media.seasonsWatched ?? 0}
              total={media.totalSeasons ?? 0}
              onChange={(seasons) => setSeasonsWatched(tmdbId, seasons)}
            />
          )}

          <Button
            label={t("lists.addToList.action")}
            icon="add-circle-outline"
            variant="ghost"
            onPress={() => setIsAddToListOpen(true)}
          />

          <View className="gap-2">
            <Text className="text-caption font-medium text-muted">{t("mediaDetail.yourRating")}</Text>
            <View className="flex-row gap-1">
              {RATING_SCORES.map((score) => {
                const selected = media.myRating === score;
                return (
                  <Pressable
                    key={score}
                    onPress={() => rate(tmdbId, mediaType, score)}
                    className={`h-7 w-7 items-center justify-center rounded-full ${selected ? "bg-primary" : "bg-surfaceAlt"}`}
                  >
                    <Text className={`text-caption font-medium ${selected ? "text-text" : "text-muted"}`}>
                      {score}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View className="gap-2">
            <Text className="text-section font-semibold text-text">{t("mediaDetail.cast")}</Text>
            {media.cast.length === 0 ? (
              <Text className="text-body text-muted">{t("mediaDetail.noCast")}</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                {media.cast.map((member) => (
                  <CastMemberCard key={member.tmdbId} member={member} />
                ))}
              </ScrollView>
            )}
          </View>

          <View className="gap-2">
            <Text className="text-section font-semibold text-text">{t("mediaDetail.trailer")}</Text>
            {media.trailerYoutubeKey ? (
              <Button label={t("mediaDetail.openTrailer")} icon="play-circle-outline" onPress={handleOpenTrailer} />
            ) : (
              <Text className="text-body text-muted">{t("mediaDetail.noTrailer")}</Text>
            )}
          </View>

          <View className="gap-2">
            <Text className="text-section font-semibold text-text">{t("mediaDetail.similar")}</Text>
            {media.similar.length === 0 ? (
              <Text className="text-body text-muted">{t("mediaDetail.noSimilar")}</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                {media.similar.map((item) => (
                  <MediaPosterThumb
                    key={`${item.mediaType}-${item.tmdbId}`}
                    media={item}
                    onPress={() => handleSelectSimilar(item)}
                  />
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </ScrollView>

      <AddToListSheet
        visible={isAddToListOpen}
        onClose={() => setIsAddToListOpen(false)}
        tmdbId={tmdbId}
        mediaType={mediaType}
      />
    </Screen>
  );
}
