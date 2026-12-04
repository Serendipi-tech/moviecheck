import { useTranslation } from "react-i18next";
import { Screen } from "../atoms/Screen";
import { MediaGrid } from "./MediaGrid";
import { useFavorites } from "../../utils/hooks/useFavorites";
import { useWatched } from "../../utils/hooks/useWatched";
import type { MediaType } from "../../types/domain";

type FavoritesScreenProps = {
  onSelectMedia: (tmdbId: number, mediaType: MediaType) => void;
};

export function FavoritesScreen({ onSelectMedia }: FavoritesScreenProps) {
  const { t } = useTranslation();
  const { favorites, loading, toggleFavorite, refetch } = useFavorites();
  const { setWatched } = useWatched();

  return (
    <Screen title={t("favorites.title")}>
      <MediaGrid
        items={favorites}
        loading={loading}
        emptyLabel={t("favorites.empty")}
        onSelectMedia={onSelectMedia}
        onToggleFavorite={toggleFavorite}
        onToggleWatched={(tmdbId, mediaType, nextWatched) => setWatched(tmdbId, mediaType, nextWatched)}
        onRefresh={refetch}
        showMediaTypeBadge
      />
    </Screen>
  );
}
