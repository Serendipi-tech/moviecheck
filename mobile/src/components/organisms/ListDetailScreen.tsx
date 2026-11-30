import { useState } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { router } from "expo-router";
import { Screen } from "../atoms/Screen";
import { Button } from "../atoms/Button";
import { MediaGrid } from "./MediaGrid";
import { useListMedia } from "../../utils/hooks/useListMedia";
import { useLists } from "../../utils/hooks/useLists";
import { useFavorites } from "../../utils/hooks/useFavorites";
import type { MediaType } from "../../types/domain";

type ListDetailScreenProps = {
  listId: string;
  onSelectMedia: (tmdbId: number, mediaType: MediaType) => void;
};

export function ListDetailScreen({ listId, onSelectMedia }: ListDetailScreenProps) {
  const { t } = useTranslation();
  const { items, loading, error } = useListMedia(listId);
  const { removeItemFromList } = useLists();
  const { toggleFavorite } = useFavorites();
  const [removeMode, setRemoveMode] = useState(false);

  // In modalità rimozione il tocco su una card togliere il titolo dalla lista
  // invece di navigare al dettaglio: evita di aggiungere un pulsante per card
  // dentro MediaGrid, che è condiviso con Scopri e Preferiti.
  const handleSelectMedia = (tmdbId: number, mediaType: MediaType) => {
    if (removeMode) {
      removeItemFromList(listId, tmdbId, mediaType);
      return;
    }
    onSelectMedia(tmdbId, mediaType);
  };

  const emptyLabel = error ? t("listDetail.notFound") : t("listDetail.empty");

  return (
    <Screen flush>
      <View className="flex-row items-center justify-between px-screen pb-2">
        <Button label={t("common.back")} variant="ghost" onPress={() => router.back()} />
        <Button
          label={t("listDetail.remove")}
          variant={removeMode ? "danger" : "ghost"}
          onPress={() => setRemoveMode((prev) => !prev)}
        />
      </View>
      <MediaGrid
        items={items}
        loading={loading}
        emptyLabel={emptyLabel}
        onSelectMedia={handleSelectMedia}
        onToggleFavorite={toggleFavorite}
      />
    </Screen>
  );
}
