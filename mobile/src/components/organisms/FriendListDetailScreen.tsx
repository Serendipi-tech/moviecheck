import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { router } from "expo-router";
import { Screen } from "../atoms/Screen";
import { Button } from "../atoms/Button";
import { MediaGrid } from "./MediaGrid";
import { useListMedia } from "../../utils/hooks/useListMedia";
import { useFavorites } from "../../utils/hooks/useFavorites";
import { useWatched } from "../../utils/hooks/useWatched";
import type { MediaType } from "../../types/domain";

type FriendListDetailScreenProps = {
  listId: string;
  name: string;
  onSelectMedia: (tmdbId: number, mediaType: MediaType) => void;
};

/**
 * Sola lettura (niente aggiungi/togli titolo, niente gestione membri): non è
 * una mia lista. Preferito/visto restano miei, non della lista, quindi
 * rimangono attivi — li leggo e li scrivo come ovunque.
 */
export function FriendListDetailScreen({ listId, name, onSelectMedia }: FriendListDetailScreenProps) {
  const { t } = useTranslation();
  const { items, loading, error, refetch } = useListMedia(listId);
  const { toggleFavorite } = useFavorites();
  const { setWatched } = useWatched();

  const emptyLabel = error ? t("listDetail.notFound") : t("listDetail.empty");

  return (
    <Screen>
      <View className="flex-row items-center gap-2 px-screen pb-2 pt-2">
        <Button icon="chevron-back" variant="ghost" accessibilityLabel={t("common.back")} onPress={() => router.back()} />
        <Text className="text-screen font-bold text-text" numberOfLines={1}>
          {name}
        </Text>
      </View>
      <MediaGrid
        items={items}
        loading={loading}
        emptyLabel={emptyLabel}
        onSelectMedia={onSelectMedia}
        onToggleFavorite={toggleFavorite}
        onToggleWatched={(tmdbId, mediaType, nextWatched) => setWatched(tmdbId, mediaType, nextWatched)}
        onRefresh={refetch}
        showMediaTypeBadge
      />
    </Screen>
  );
}
