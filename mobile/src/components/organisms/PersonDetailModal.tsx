import { Image, Text, View } from "react-native";
import Animated, { SlideInDown, SlideOutDown } from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../atoms/Button";
import { LoadingIndicator } from "../atoms/LoadingIndicator";
import { MediaGrid } from "./MediaGrid";
import { colors } from "../../theme/colors";
import { buildMediaNavParams, tmdbImageUrl, type MediaNavParams } from "../../utils/generic_function";
import { usePersonDetails } from "../../utils/hooks/usePersonDetails";
import { useFavorites } from "../../utils/hooks/useFavorites";
import { useWatched } from "../../utils/hooks/useWatched";
import type { MediaType } from "../../types/domain";

type PersonDetailModalProps = {
  visible: boolean;
  onClose: () => void;
  personId: number | null;
  /** Chiude la modale e passa alla scheda del titolo scelto: lo decide chi la monta. */
  onSelectCredit: (params: MediaNavParams) => void;
};

/**
 * Pagina a tutto schermo, non una BottomSheet, per lo stesso motivo di
 * AvatarPickerSheet/WatchProvidersPickerSheet: una sheet gorhom non si riapre più
 * dopo la prima chiusura quando il contenuto dipende da una query che cambia.
 *
 * La filmografia usa MediaGrid: le stesse card di Scopri/ricerca (voto,
 * piattaforme, preferito...), non un semplice poster+titolo a parte. Foto e
 * nome stanno nell'header della griglia, non in uno ScrollView attorno:
 * annidare una FlatList in uno ScrollView rompe la virtualizzazione.
 */
export function PersonDetailModal({ visible, onClose, personId, onSelectCredit }: PersonDetailModalProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { person, loading } = usePersonDetails(personId);
  const { toggleFavorite } = useFavorites();
  const { setWatched } = useWatched();

  if (!visible) return null;

  const photoUrl = person ? tmdbImageUrl(person.profilePath, "w185") : null;

  const handleSelectMedia = (tmdbId: number, mediaType: MediaType) => {
    onClose();
    onSelectCredit(buildMediaNavParams(tmdbId, mediaType, person?.credits ?? []));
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
          <MediaGrid
            items={person.credits}
            loading={false}
            emptyLabel={t("mediaDetail.noCredits")}
            onSelectMedia={handleSelectMedia}
            onToggleFavorite={toggleFavorite}
            onToggleWatched={(tmdbId, mediaType, nextWatched) => setWatched(tmdbId, mediaType, nextWatched)}
            showMediaTypeBadge
            header={
              <View className="items-center gap-2 pb-4">
                {photoUrl ? (
                  <Image source={{ uri: photoUrl }} className="h-24 w-24 rounded-full bg-placeholder" />
                ) : (
                  <View className="h-24 w-24 items-center justify-center rounded-full bg-placeholder">
                    <Text className="text-section font-semibold text-muted">{person.name.charAt(0)}</Text>
                  </View>
                )}
                <Text className="text-display font-bold text-text">{person.name}</Text>
                <Text className="text-section font-semibold text-text">{t("mediaDetail.filmography")}</Text>
              </View>
            }
          />
        )}
      </View>
    </Animated.View>
  );
}
