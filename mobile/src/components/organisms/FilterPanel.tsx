import { ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Button } from "../atoms/Button";
import { FilterPanelMediaSection } from "../molecules/FilterPanelMediaSection";
import { FilterPanelAdvancedSection } from "../molecules/FilterPanelAdvancedSection";
import { FilterPanelPeopleSection } from "../molecules/FilterPanelPeopleSection";
import type { DiscoverFilters, MediaType } from "../../types/domain";

type FilterPanelProps = {
  mediaType: MediaType;
  value: DiscoverFilters;
  onChange: (value: DiscoverFilters) => void;
  onClose: () => void;
};

// Valore neutro: nessun filtro attivo, stesso ordinamento di default di useDiscover.
const NEUTRAL_FILTERS: DiscoverFilters = {
  genreIds: [],
  watchProviderIds: [],
  yearFrom: null,
  yearTo: null,
  personIds: [],
  keywordIds: [],
  runtimeMin: null,
  runtimeMax: null,
  voteMin: null,
  originalLanguage: null,
  originCountry: null,
  sortBy: "popularity.desc",
};

/**
 * Pannello filtri completo: orchestra ~12 dimensioni, splittato in tre sotto-
 * sezioni (media, avanzata, persone/keyword) per restare sotto il limite
 * dimensionale CLAUDE.md §6. "Applica" chiude il pannello (le modifiche sono
 * già propagate in diretta via onChange); "Azzera" riporta tutto al neutro
 * senza chiudere.
 */
export function FilterPanel({ mediaType, value, onChange, onClose }: FilterPanelProps) {
  const { t } = useTranslation();

  return (
    <View className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-screen py-3">
        <Text className="text-screen font-bold text-text">{t("filters.title")}</Text>
        <Button label={t("common.close")} variant="ghost" onPress={onClose} />
      </View>

      <ScrollView className="flex-1 px-screen" contentContainerStyle={{ gap: 20, paddingBottom: 20 }}>
        <FilterPanelMediaSection
          mediaType={mediaType}
          genreIds={value.genreIds}
          watchProviderIds={value.watchProviderIds}
          yearFrom={value.yearFrom}
          yearTo={value.yearTo}
          onChangeGenreIds={(genreIds) => onChange({ ...value, genreIds })}
          onChangeWatchProviderIds={(watchProviderIds) => onChange({ ...value, watchProviderIds })}
          onChangeYearFrom={(yearFrom) => onChange({ ...value, yearFrom })}
          onChangeYearTo={(yearTo) => onChange({ ...value, yearTo })}
        />

        <FilterPanelPeopleSection
          mediaType={mediaType}
          personIds={value.personIds}
          keywordIds={value.keywordIds}
          onChangePersonIds={(personIds) => onChange({ ...value, personIds })}
          onChangeKeywordIds={(keywordIds) => onChange({ ...value, keywordIds })}
        />

        <FilterPanelAdvancedSection
          runtimeMin={value.runtimeMin}
          runtimeMax={value.runtimeMax}
          voteMin={value.voteMin}
          originalLanguage={value.originalLanguage}
          originCountry={value.originCountry}
          sortBy={value.sortBy}
          onChangeRuntime={(runtimeMin, runtimeMax) => onChange({ ...value, runtimeMin, runtimeMax })}
          onChangeVoteMin={(voteMin) => onChange({ ...value, voteMin })}
          onChangeOriginalLanguage={(originalLanguage) => onChange({ ...value, originalLanguage })}
          onChangeOriginCountry={(originCountry) => onChange({ ...value, originCountry })}
          onChangeSortBy={(sortBy) => onChange({ ...value, sortBy })}
        />
      </ScrollView>

      <View className="flex-row gap-2 px-screen py-3">
        <Button label={t("filters.reset")} variant="ghost" onPress={() => onChange(NEUTRAL_FILTERS)} />
        <Button label={t("filters.apply")} onPress={onClose} />
      </View>
    </View>
  );
}
