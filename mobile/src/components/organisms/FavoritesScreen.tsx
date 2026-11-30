import { useTranslation } from "react-i18next";
import { Screen } from "../atoms/Screen";
import { MediaGrid } from "./MediaGrid";
import { useFavorites } from "../../utils/hooks/useFavorites";
import type { MediaType } from "../../types/domain";

type FavoritesScreenProps = {
  onSelectMedia: (tmdbId: number, mediaType: MediaType) => void;
};

export function FavoritesScreen({ onSelectMedia }: FavoritesScreenProps) {
  const { t } = useTranslation();
  const { favorites, loading, toggleFavorite } = useFavorites();

  return (
    <Screen title={t("favorites.title")} flush>
      <MediaGrid
        items={favorites}
        loading={loading}
        emptyLabel={t("favorites.empty")}
        onSelectMedia={onSelectMedia}
        onToggleFavorite={toggleFavorite}
      />
    </Screen>
  );
}
