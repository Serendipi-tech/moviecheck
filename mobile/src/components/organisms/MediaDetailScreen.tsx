import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Button } from "../atoms/Button";
import type { MediaType } from "../../types/domain";
import { useMediaDetails } from "../../utils/hooks/useMediaDetails";
import { useFavorites } from "../../utils/hooks/useFavorites";

type MediaDetailScreenProps = {
  tmdbId: number;
  mediaType: MediaType;
};

// Scheletro del contratto di Fase 0: l'agente "Dettaglio" lo sostituisce con
// header, trama, generi e i tre accordion (cast, trailer, simili).
export function MediaDetailScreen({ tmdbId, mediaType }: MediaDetailScreenProps) {
  const { t } = useTranslation();
  const { media, loading } = useMediaDetails(tmdbId, mediaType);
  const { toggleFavorite } = useFavorites();

  if (loading) {
    return (
      <View className="flex-1 bg-background p-6">
        <Text className="text-muted">{t("common.loading")}</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 gap-4 bg-background p-6">
      <Text className="text-screen font-bold text-text">{media?.title ?? t("common.error")}</Text>
      <Button
        label={media?.isFavorite ? t("mediaDetail.removeFavorite") : t("mediaDetail.addFavorite")}
        onPress={() => toggleFavorite(tmdbId, mediaType)}
      />
    </View>
  );
}
