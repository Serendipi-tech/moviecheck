import { ActivityIndicator, Linking, Pressable, ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { router } from "expo-router";
import { Button } from "../atoms/Button";
import { BackdropImage } from "../atoms/BackdropImage";
import { RatingBadge } from "../atoms/RatingBadge";
import { Screen } from "../atoms/Screen";
import { GenreList } from "../molecules/GenreList";
import { SeasonStepper } from "../molecules/SeasonStepper";
import { AccordionSection } from "../molecules/AccordionSection";
import { CastMemberCard } from "../molecules/CastMemberCard";
import { MediaPosterThumb } from "../molecules/MediaPosterThumb";
import type { MediaSummary, MediaType } from "../../types/domain";
import { formatRuntime } from "../../utils/generic_function";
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

/** Dettaglio completo di un film o di una serie: header, trama, azioni, voto e accordion. */
export function MediaDetailScreen({ tmdbId, mediaType }: MediaDetailScreenProps) {
  const { t } = useTranslation();
  const { media, loading } = useMediaDetails(tmdbId, mediaType);
  const { toggleFavorite } = useFavorites();
  const { setWatched, setSeasonsWatched } = useWatched();
  const { rate } = useRatings();

  if (loading) {
    return (
      <Screen edges={["top", "bottom"]}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  if (!media) {
    return (
      <Screen edges={["top", "bottom"]}>
        <Text className="px-screen text-body text-muted">{t("common.error")}</Text>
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
    <Screen edges={["top", "bottom"]}>
      <ScrollView>
        <BackdropImage path={media.backdropPath} />

        <View className="gap-4 px-screen py-4">
          <View className="gap-1">
            <Text className="text-display font-bold text-text">{media.title}</Text>
            {media.tagline ? (
              <Text className="text-body italic text-muted">{media.tagline}</Text>
            ) : null}
          </View>

          <GenreList genres={media.genres} />

          <View className="flex-row items-center justify-between">
            {metaLabel ? <Text className="text-body text-muted">{metaLabel}</Text> : <View />}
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
          </View>

          <View className="gap-2">
            <Text className="text-section font-semibold text-text">{t("mediaDetail.overview")}</Text>
            <Text className="text-body text-text">
              {media.overview ? media.overview : t("mediaDetail.noOverview")}
            </Text>
          </View>

          <Button
            label={media.isFavorite ? t("mediaDetail.removeFavorite") : t("mediaDetail.addFavorite")}
            onPress={() => toggleFavorite(tmdbId, mediaType)}
          />

          {isMovie ? (
            <Button
              label={media.isWatched ? t("mediaDetail.markNotWatched") : t("mediaDetail.markWatched")}
              onPress={() => setWatched(tmdbId, mediaType, !media.isWatched)}
            />
          ) : (
            <SeasonStepper
              watched={media.seasonsWatched ?? 0}
              total={media.totalSeasons ?? 0}
              onChange={(seasons) => setSeasonsWatched(tmdbId, seasons)}
            />
          )}

          <View className="flex-row flex-wrap gap-2">
            {RATING_SCORES.map((score) => {
              const selected = media.myRating === score;
              return (
                <Pressable
                  key={score}
                  onPress={() => rate(tmdbId, mediaType, score)}
                  className={`h-9 w-9 items-center justify-center rounded-full ${selected ? "bg-primary" : "bg-surfaceAlt"}`}
                >
                  <Text className={`text-body font-medium ${selected ? "text-text" : "text-muted"}`}>
                    {score}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <AccordionSection title={t("mediaDetail.cast")}>
            {media.cast.length === 0 ? (
              <Text className="text-body text-muted">{t("mediaDetail.noCast")}</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                {media.cast.map((member) => (
                  <CastMemberCard key={member.tmdbId} member={member} />
                ))}
              </ScrollView>
            )}
          </AccordionSection>

          <AccordionSection title={t("mediaDetail.trailer")}>
            {media.trailerYoutubeKey ? (
              <Button label={t("mediaDetail.openTrailer")} onPress={handleOpenTrailer} />
            ) : (
              <Text className="text-body text-muted">{t("mediaDetail.noTrailer")}</Text>
            )}
          </AccordionSection>

          <AccordionSection title={t("mediaDetail.similar")}>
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
          </AccordionSection>
        </View>
      </ScrollView>
    </Screen>
  );
}
