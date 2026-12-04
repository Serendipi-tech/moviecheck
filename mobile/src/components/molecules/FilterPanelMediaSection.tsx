import { Image, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { MultiSelectField } from "./MultiSelectField";
import { TextField } from "../atoms/TextField";
import { useGenres } from "../../utils/hooks/useGenres";
import { useWatchProviders } from "../../utils/hooks/useWatchProviders";
import { tmdbImageUrl } from "../../utils/generic_function";
import type { DiscoverFilters, MediaType } from "../../types/domain";

// Piattaforme più cercate in Italia: mostrate per prime nella sheet, il resto sotto
// (stessa richiesta e stesso pattern già usati per lingua/paese in FilterPanelAdvancedSection).
const COMMON_WATCH_PROVIDER_NAMES = ["Netflix", "Amazon Prime Video", "Disney Plus", "Apple TV", "Now TV", "Paramount Plus"];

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

  // Gli id delle piattaforme comuni si derivano dal catalogo scaricato, non sono fissi:
  // un id TMDB sbagliato a mano non si scoprirebbe finché qualcuno non lo nota mancante.
  const commonWatchProviderIds = COMMON_WATCH_PROVIDER_NAMES.map(
    (name) => watchProviders.find((provider) => provider.name === name)?.id,
  ).filter((id): id is number => id !== undefined);

  return (
    <View className="gap-4">
      <MultiSelectField
        label={t("filters.genres")}
        placeholder={t("filters.genres")}
        options={genres.map((genre) => ({ id: genre.id, label: genre.name }))}
        selected={genreIds}
        onChange={(selected) => onChangeGenreIds(selected as number[])}
      />

      <MultiSelectField
        label={t("filters.watchProviders")}
        placeholder={t("filters.watchProviders")}
        options={watchProviders.map((provider) => ({
          id: provider.id,
          label: provider.name,
          leading: (
            <Image source={{ uri: tmdbImageUrl(provider.logoPath, "w45") ?? undefined }} className="h-6 w-6 rounded" />
          ),
        }))}
        selected={watchProviderIds}
        onChange={(selected) => onChangeWatchProviderIds(selected as number[])}
        commonIds={commonWatchProviderIds}
      />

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
