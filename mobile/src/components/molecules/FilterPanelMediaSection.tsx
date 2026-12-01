import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { SearchableMultiSelect } from "./SearchableMultiSelect";
import { TextField } from "../atoms/TextField";
import { useGenres } from "../../utils/hooks/useGenres";
import { useWatchProviders } from "../../utils/hooks/useWatchProviders";
import type { DiscoverFilters, MediaType } from "../../types/domain";

type FilterPanelMediaSectionProps = {
  mediaType: MediaType;
  genreIds: number[];
  watchProviderIds: number[];
  yearFrom: number | null;
  yearTo: number | null;
  onChangeGenreIds: (genreIds: number[]) => void;
  onChangeWatchProviderIds: (watchProviderIds: number[]) => void;
  onChangeYearFrom: (yearFrom: DiscoverFilters["yearFrom"]) => void;
  onChangeYearTo: (yearTo: DiscoverFilters["yearTo"]) => void;
};

/** Generi, piattaforme e intervallo anni: i primi tre filtri del pannello. */
export function FilterPanelMediaSection({
  mediaType,
  genreIds,
  watchProviderIds,
  yearFrom,
  yearTo,
  onChangeGenreIds,
  onChangeWatchProviderIds,
  onChangeYearFrom,
  onChangeYearTo,
}: FilterPanelMediaSectionProps) {
  const { t } = useTranslation();
  const { genres } = useGenres(mediaType);
  const { watchProviders } = useWatchProviders(mediaType);

  const parseYear = (text: string) => (text.trim().length === 0 ? null : Number(text));

  return (
    <View className="gap-4">
      <View className="gap-2">
        <Text className="text-section font-semibold text-text">{t("filters.genres")}</Text>
        <SearchableMultiSelect
          options={genres.map((genre) => ({ id: genre.id, label: genre.name }))}
          selected={genreIds}
          onChange={(selected) => onChangeGenreIds(selected as number[])}
          placeholder={t("filters.genres")}
        />
      </View>

      <View className="gap-2">
        <Text className="text-section font-semibold text-text">{t("filters.watchProviders")}</Text>
        <SearchableMultiSelect
          options={watchProviders.map((provider) => ({ id: provider.id, label: provider.name }))}
          selected={watchProviderIds}
          onChange={(selected) => onChangeWatchProviderIds(selected as number[])}
          placeholder={t("filters.watchProviders")}
        />
      </View>

      <View className="flex-row gap-2">
        <View className="flex-1 gap-1">
          <Text className="text-body font-medium text-muted">{t("filters.yearFrom")}</Text>
          <TextField
            keyboardType="numeric"
            value={yearFrom === null ? "" : String(yearFrom)}
            onChangeText={(text) => onChangeYearFrom(parseYear(text))}
          />
        </View>
        <View className="flex-1 gap-1">
          <Text className="text-body font-medium text-muted">{t("filters.yearTo")}</Text>
          <TextField
            keyboardType="numeric"
            value={yearTo === null ? "" : String(yearTo)}
            onChangeText={(text) => onChangeYearTo(parseYear(text))}
          />
        </View>
      </View>
    </View>
  );
}
