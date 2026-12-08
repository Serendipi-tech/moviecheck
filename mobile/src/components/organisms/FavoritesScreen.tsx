import { useTranslation } from "react-i18next";
import { Screen } from "../atoms/Screen";
import { MediaGrid } from "./MediaGrid";
import { useFavorites } from "../../utils/hooks/useFavorites";
import { useWatched } from "../../utils/hooks/useWatched";
import { buildMediaNavParams, type MediaNavParams } from "../../utils/generic_function";
import type { MediaType } from "../../types/domain";

type FavoritesScreenProps = {
  onSelectMedia: (params: MediaNavParams) => void;
};

export function FavoritesScreen({ onSelectMedia }: FavoritesScreenProps) {
  const { t } = useTranslation();
  const { favorites, loading, toggleFavorite, refetch } = useFavorites();
  const { setWatched } = useWatched();
  const handleSelectMedia = (tmdbId: number, mediaType: MediaType) =>
    onSelectMedia(buildMediaNavParams(tmdbId, mediaType, favorites));

  return (
    <Screen title={t("favorites.title")}>
      <MediaGrid
        items={favorites}
        loading={loading}
        emptyLabel={t("favorites.empty")}
        onSelectMedia={handleSelectMedia}
        onToggleFavorite={toggleFavorite}
        onToggleWatched={(tmdbId, mediaType, nextWatched) => setWatched(tmdbId, mediaType, nextWatched)}
        onRefresh={refetch}
        showMediaTypeBadge
      />
    </Screen>
  );
}
