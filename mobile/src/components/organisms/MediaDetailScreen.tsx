import { useState } from "react";
import { Image, Linking, Pressable, ScrollView, Text, View, type ViewStyle } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { runOnJS } from "react-native-reanimated";
import Slider from "@react-native-community/slider";
import { useTranslation } from "react-i18next";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../atoms/Button";
import { BackdropImage } from "../atoms/BackdropImage";
import { PosterImage } from "../atoms/PosterImage";
import { RatingBadge } from "../atoms/RatingBadge";
import { Icon } from "../atoms/Icon";
import { Screen } from "../atoms/Screen";
import { LoadingIndicator } from "../atoms/LoadingIndicator";
import { GenreList } from "../molecules/GenreList";
import { SeasonStepper } from "../molecules/SeasonStepper";
import { CastMemberCard } from "../molecules/CastMemberCard";
import { MediaPosterThumb } from "../molecules/MediaPosterThumb";
import { AddToListSheet } from "../molecules/AddToListSheet";
import { PersonDetailModal } from "./PersonDetailModal";
import type { MediaSummary, MediaType } from "../../types/domain";
import {
  buildMediaNavParams,
  countryFlagEmoji,
  formatRuntime,
  parseMediaNavRefs,
  tmdbImageUrl,
  type MediaNavParams,
} from "../../utils/generic_function";
import { colors } from "../../theme/colors";
import { useMediaDetails } from "../../utils/hooks/useMediaDetails";
import { useFavorites } from "../../utils/hooks/useFavorites";
import { useWatched } from "../../utils/hooks/useWatched";
import { useRatings } from "../../utils/hooks/useRatings";

type MediaDetailScreenProps = {
  tmdbId: number;
  mediaType: MediaType;
  /** Elenco di provenienza (griglia, simili, filmografia): assente se aperto senza una lista nota. */
  navRefs?: string;
  navIndex?: number;
};

/** Bottone circolare translucido sopra il backdrop: indietro e preferito usano lo stesso stile. */
function FloatingIconButton({ name, onPress, style }: { name: "chevron-back" | "heart" | "heart-outline"; onPress: () => void; style?: ViewStyle }) {
  return (
    <Pressable
      onPress={onPress}
      style={style}
      className="absolute h-10 w-10 items-center justify-center rounded-full bg-overlay active:opacity-70"
    >
      <Icon name={name} color={colors.text} />
    </Pressable>
  );
}

/** Dettaglio completo di un film o di una serie: header, trama, azioni, voto, cast, trailer e simili. */
export function MediaDetailScreen({ tmdbId, mediaType, navRefs, navIndex }: MediaDetailScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { media, loading } = useMediaDetails(tmdbId, mediaType);
  const { toggleFavorite } = useFavorites();
  const { setWatched, setSeasonsWatched } = useWatched();
  const { rate, removeRating } = useRatings();
  // La trama lunga parte chiusa a 4 righe: un tocco la espande, come richiesto dall'utente.
  const [overviewExpanded, setOverviewExpanded] = useState(false);
  const [isAddToListOpen, setIsAddToListOpen] = useState(false);
  // Un solo id: la modale persona (cast o regista) mostra sempre una persona alla volta.
  const [selectedPersonId, setSelectedPersonId] = useState<number | null>(null);
  // Come in RangeField/voteMin: senza questo l'etichetta restava ferma al voto già
  // dato finché non si rilasciava il dito, non durante lo scorrimento.
  const [liveRating, setLiveRating] = useState<number | null>(null);

  // Il back flottante serve anche negli stati di caricamento/errore: senza, lo schermo è un vicolo cieco.
  const backButtonStyle = { top: insets.top + 12, left: 16 };

  if (loading) {
    return (
      <Screen edges={["bottom"]}>
        <FloatingIconButton name="chevron-back" onPress={() => router.back()} style={backButtonStyle} />
        <View className="flex-1 items-center justify-center">
          <LoadingIndicator />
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

  // Durata per i film; per le serie un numero nudo non si capisce cosa conta,
  // quindi stagioni ed episodi passano dalle chiavi pluralizzate.
  const metaParts = [
    media.releaseYear ? String(media.releaseYear) : null,
    isMovie ? formatRuntime(media.runtimeMinutes) : null,
    !isMovie && media.totalSeasons !== null ? t("mediaDetail.totalSeasons", { count: media.totalSeasons }) : null,
    !isMovie && media.totalEpisodes !== null ? t("mediaDetail.totalEpisodes", { count: media.totalEpisodes }) : null,
  ].filter((part): part is string => part !== null);
  const metaLabel = metaParts.join(" · ");

  const handleOpenTrailer = () => {
    if (!media.trailerYoutubeKey) return;
    Linking.openURL(`https://www.youtube.com/watch?v=${media.trailerYoutubeKey}`);
  };

  // Navigazione ricorsiva: un titolo simile (o della filmografia di una persona, o lo
  // swipe) apre lo stesso schermo con parametri diversi.
  const navigateToMedia = (params: MediaNavParams) => router.push({ pathname: "/movie/[id]", params });
  const handleSelectSimilar = (item: MediaSummary) =>
    navigateToMedia(buildMediaNavParams(item.tmdbId, item.mediaType, media.similar));

  // Swipe sinistra/destra = successivo/precedente nella STESSA lista di provenienza
  // (griglia, simili, filmografia): navRefs/navIndex arrivano dalla rotta inalterati,
  // solo l'indice si sposta — non una nuova lista ricalcolata da qui.
  const navList = parseMediaNavRefs(navRefs);
  const hasNavIndex = navIndex !== undefined && navIndex >= 0 && navIndex < navList.length;
  const goToNavIndex = (targetIndex: number) => {
    const target = navList[targetIndex];
    if (!target || !navRefs) return;
    navigateToMedia({ id: String(target.tmdbId), mediaType: target.mediaType, navRefs, navIndex: String(targetIndex) });
  };
  const handleSwipeNext = () => {
    if (hasNavIndex && navIndex < navList.length - 1) goToNavIndex(navIndex + 1);
  };
  const handleSwipePrevious = () => {
    if (hasNavIndex && navIndex > 0) goToNavIndex(navIndex - 1);
  };
  const swipeGesture = Gesture.Pan()
    .activeOffsetX([-20, 20])
    .failOffsetY([-15, 15])
    .onEnd((event) => {
      if (event.translationX <= -60) runOnJS(handleSwipeNext)();
      else if (event.translationX >= 60) runOnJS(handleSwipePrevious)();
    });

  return (
    <Screen edges={["bottom"]}>
      <GestureDetector gesture={swipeGesture}>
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

          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1 gap-1">
              <Text className="text-caption text-muted">{t("filters.watchProviders")}</Text>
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
              ) : (
                <Icon name="ban-outline" size={20} color={colors.muted} />
              )}
            </View>

            {media.productionCountries.length > 0 ? (
              <View className="gap-1">
                <Text className="text-caption text-muted">{t("filters.originCountry")}</Text>
                <Text className="text-body text-text">
                  {media.productionCountries.map((code) => countryFlagEmoji(code)).join(" ")}
                </Text>
              </View>
            ) : null}

            <View className="items-center gap-1">
              <Text className="text-caption text-muted">{t("mediaDetail.tmdbRating")}</Text>
              <RatingBadge variant="tmdb" score={media.voteAverage} />
            </View>
          </View>

          <Pressable onPress={() => setOverviewExpanded((current) => !current)} className="gap-2 active:opacity-70">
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

          <View className="gap-1">
            <View className="flex-row items-center justify-between">
              <Text className="text-caption font-medium text-muted">{t("mediaDetail.yourRating")}</Text>
              <View className="flex-row items-center gap-2">
                {media.myRating !== null ? (
                  <Pressable
                    onPress={() => removeRating(tmdbId, mediaType)}
                    hitSlop={8}
                    accessibilityLabel={t("mediaDetail.clearRating")}
                    className="active:opacity-60"
                  >
                    <Icon name="close" size={16} color={colors.muted} />
                  </Pressable>
                ) : null}
                <Text className="text-body text-text">{liveRating ?? media.myRating ?? "–"}</Text>
              </View>
            </View>
            <Slider
              minimumValue={1}
              maximumValue={10}
              step={1}
              value={media.myRating ?? 1}
              onValueChange={setLiveRating}
              onSlidingComplete={(score) => {
                setLiveRating(null);
                rate(tmdbId, mediaType, score);
              }}
              minimumTrackTintColor={colors.primary}
              maximumTrackTintColor={colors.surfaceAlt}
              thumbTintColor={colors.primary}
            />
          </View>

          {media.director ? (
            <View className="gap-2">
              <Text className="text-section font-semibold text-text">{t("mediaDetail.director")}</Text>
              <CastMemberCard member={media.director} onPress={() => setSelectedPersonId(media.director!.tmdbId)} />
            </View>
          ) : null}

          <View className="gap-2">
            <Text className="text-section font-semibold text-text">{t("mediaDetail.cast")}</Text>
            {media.cast.length === 0 ? (
              <Text className="text-body text-muted">{t("mediaDetail.noCast")}</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                {media.cast.map((member) => (
                  <CastMemberCard key={member.tmdbId} member={member} onPress={() => setSelectedPersonId(member.tmdbId)} />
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
      </GestureDetector>

      <AddToListSheet
        visible={isAddToListOpen}
        onClose={() => setIsAddToListOpen(false)}
        tmdbId={tmdbId}
        mediaType={mediaType}
      />

      <PersonDetailModal
        visible={selectedPersonId !== null}
        onClose={() => setSelectedPersonId(null)}
        personId={selectedPersonId}
        onSelectCredit={navigateToMedia}
      />
    </Screen>
  );
}
