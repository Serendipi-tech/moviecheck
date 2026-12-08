import { Image, Pressable, ScrollView, Text, View } from "react-native";
import Animated, { SlideInDown, SlideOutDown } from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../atoms/Button";
import { PosterImage } from "../atoms/PosterImage";
import { LoadingIndicator } from "../atoms/LoadingIndicator";
import { colors } from "../../theme/colors";
import { tmdbImageUrl } from "../../utils/generic_function";
import { usePersonDetails } from "../../utils/hooks/usePersonDetails";
import type { MediaType, PersonCredit } from "../../types/domain";

type PersonDetailModalProps = {
  visible: boolean;
  onClose: () => void;
  personId: number | null;
  /** Chiude la modale e passa alla scheda del titolo scelto: lo decide chi la monta. */
  onSelectCredit: (tmdbId: number, mediaType: MediaType) => void;
};

/**
 * Pagina a tutto schermo, non una BottomSheet, per lo stesso motivo di
 * AvatarPickerSheet/WatchProvidersPickerSheet: una sheet gorhom non si riapre più
 * dopo la prima chiusura quando il contenuto dipende da una query che cambia.
 */
export function PersonDetailModal({ visible, onClose, personId, onSelectCredit }: PersonDetailModalProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { person, loading } = usePersonDetails(personId);

  if (!visible) return null;

  const photoUrl = person ? tmdbImageUrl(person.profilePath, "w185") : null;

  const handleSelectCredit = (credit: PersonCredit) => {
    onClose();
    onSelectCredit(credit.tmdbId, credit.mediaType);
  };

  return (
    <Animated.View
      entering={SlideInDown.duration(220)}
      exiting={SlideOutDown.duration(180)}
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, backgroundColor: colors.background }}
    >
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <View className="flex-row items-center justify-end px-screen pb-2 pt-2">
          <Button label={t("common.close")} variant="ghost" onPress={onClose} />
        </View>

        {loading ? (
          <View className="flex-1 items-center justify-center">
            <LoadingIndicator />
          </View>
        ) : !person ? (
          <View className="flex-1 items-center justify-center px-screen">
            <Text className="text-body text-muted">{t("common.error")}</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}>
            <View className="items-center gap-2 px-screen pb-4">
              {photoUrl ? (
                <Image source={{ uri: photoUrl }} className="h-24 w-24 rounded-full bg-placeholder" />
              ) : (
                <View className="h-24 w-24 items-center justify-center rounded-full bg-placeholder">
                  <Text className="text-section font-semibold text-muted">{person.name.charAt(0)}</Text>
                </View>
              )}
              <Text className="text-display font-bold text-text">{person.name}</Text>
            </View>

            <View className="gap-2 px-screen">
              <Text className="text-section font-semibold text-text">{t("mediaDetail.filmography")}</Text>
              {person.credits.length === 0 ? (
                <Text className="text-body text-muted">{t("mediaDetail.noCredits")}</Text>
              ) : (
                <View className="flex-row flex-wrap gap-4">
                  {person.credits.map((credit) => (
                    <Pressable
                      key={`${credit.mediaType}-${credit.tmdbId}`}
                      onPress={() => handleSelectCredit(credit)}
                      className="w-24 gap-1 active:opacity-70"
                    >
                      <PosterImage path={credit.posterPath} size="w154" className="w-full" />
                      <Text className="text-caption text-text" numberOfLines={2}>
                        {credit.title}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          </ScrollView>
        )}
      </View>
    </Animated.View>
  );
}
