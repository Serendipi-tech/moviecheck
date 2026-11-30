import { useState } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { Screen } from "../atoms/Screen";
import { Button } from "../atoms/Button";
import { MediaGrid } from "./MediaGrid";
import { useDiscover } from "../../utils/hooks/useDiscover";
import { useFavorites } from "../../utils/hooks/useFavorites";
import type { MediaType } from "../../types/domain";

type DiscoverScreenProps = {
  onSelectMedia: (tmdbId: number, mediaType: MediaType) => void;
};

export function DiscoverScreen({ onSelectMedia }: DiscoverScreenProps) {
  const { t } = useTranslation();
  const [selectedType, setSelectedType] = useState<MediaType>("MOVIE");
  const { results, loading } = useDiscover({ mediaType: selectedType, page: 1 });
  const { toggleFavorite } = useFavorites();

  return (
    <Screen title={t("discover.title")} flush>
      <View className="mb-4 flex-row gap-2 px-screen">
        <Button
          label={t("discover.typeMovies")}
          variant={selectedType === "MOVIE" ? "primary" : "ghost"}
          onPress={() => setSelectedType("MOVIE")}
        />
        <Button
          label={t("discover.typeSeries")}
          variant={selectedType === "TV" ? "primary" : "ghost"}
          onPress={() => setSelectedType("TV")}
        />
      </View>
      <MediaGrid
        items={results}
        loading={loading}
        emptyLabel={t("discover.empty")}
        onSelectMedia={onSelectMedia}
        onToggleFavorite={toggleFavorite}
      />
    </Screen>
  );
}
