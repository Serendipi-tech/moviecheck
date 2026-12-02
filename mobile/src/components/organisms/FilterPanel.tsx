import { ScrollView, Text, View } from "react-native";
import Animated, { SlideInDown, SlideOutDown } from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../atoms/Button";
import { FilterPanelMediaSection } from "../molecules/FilterPanelMediaSection";
import { FilterPanelAdvancedSection } from "../molecules/FilterPanelAdvancedSection";
import { FilterPanelPeopleSection } from "../molecules/FilterPanelPeopleSection";
import { SavedFilterBar } from "./SavedFilterBar";
import { colors } from "../../theme/colors";
import type { DiscoverFilters, MediaType, SavedFilter } from "../../types/domain";

type FilterPanelProps = {
  visible: boolean;
  mediaType: MediaType;
  value: DiscoverFilters;
  onChange: (value: DiscoverFilters) => void;
  onClose: () => void;
  /** Persistente in DiscoverScreen: sopravvive alla chiusura del pannello. */
  personNames: Record<number, string>;
  keywordNames: Record<number, string>;
  onPersonNamed: (id: number, name: string) => void;
  onKeywordNamed: (id: number, name: string) => void;
  /** Filtri salvati: gestiti qui dentro, non più come barra sempre visibile in Scopri. */
  savedFilters: SavedFilter[];
  onApplySavedFilter: (filter: SavedFilter) => void;
  onDeleteSavedFilter: (filterId: string) => void;
  onSaveCurrent: (name: string) => void;
  saveError: string | null;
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
  originCountries: [],
  sortBy: "popularity.desc",
  onlyUnwatched: false,
};

/**
 * Pannello filtri completo: orchestra ~12 dimensioni, splittato in tre sotto-
 * sezioni (media, avanzata, persone/keyword) per restare sotto il limite
 * dimensionale CLAUDE.md §6. "Applica" chiude il pannello (le modifiche sono
 * già propagate in diretta via onChange); "Azzera" riporta tutto al neutro
 * senza chiudere.
 *
 * Pagina a tutto schermo, non una BottomSheet: ogni select al suo interno
 * (generi, piattaforme, lingua, paese) è già una BottomSheet (MultiSelectField),
 * e una BottomSheetModal dentro un'altra va in crash — oltre a far perdere lo
 * swipe degli slider, che la sheet esterna intercetta come proprio gesto di
 * trascinamento. Qui dentro niente gesture handler: nessun conflitto.
 */
export function FilterPanel({
  visible,
  mediaType,
  value,
  onChange,
  onClose,
  personNames,
  keywordNames,
  onPersonNamed,
  onKeywordNamed,
  savedFilters,
  onApplySavedFilter,
  onDeleteSavedFilter,
  onSaveCurrent,
  saveError,
}: FilterPanelProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  if (!visible) return null;

  return (
    <Animated.View
      entering={SlideInDown.duration(220)}
      exiting={SlideOutDown.duration(180)}
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, backgroundColor: colors.background }}
    >
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <View className="flex-row items-center justify-between px-screen pb-3 pt-2">
          <Text className="text-screen font-bold text-text">
            {t("filters.title")} · {mediaType === "MOVIE" ? t("common.movie") : t("common.tv")}
          </Text>
          <Button label={t("common.close")} variant="ghost" onPress={onClose} />
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 20 }}>
          <View className="gap-5 px-screen">
            <SavedFilterBar
              filters={savedFilters}
              onApply={onApplySavedFilter}
              onDelete={onDeleteSavedFilter}
              onSaveCurrent={onSaveCurrent}
              saveError={saveError}
            />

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
              personNames={personNames}
              keywordNames={keywordNames}
              onChangePersonIds={(personIds) => onChange({ ...value, personIds })}
              onChangeKeywordIds={(keywordIds) => onChange({ ...value, keywordIds })}
              onPersonNamed={onPersonNamed}
              onKeywordNamed={onKeywordNamed}
            />

            <FilterPanelAdvancedSection
              runtimeMin={value.runtimeMin}
              runtimeMax={value.runtimeMax}
              voteMin={value.voteMin}
              originalLanguage={value.originalLanguage}
              originCountries={value.originCountries}
              sortBy={value.sortBy}
              onlyUnwatched={value.onlyUnwatched}
              onChangeRuntime={(runtimeMin, runtimeMax) => onChange({ ...value, runtimeMin, runtimeMax })}
              onChangeVoteMin={(voteMin) => onChange({ ...value, voteMin })}
              onChangeOriginalLanguage={(originalLanguage) => onChange({ ...value, originalLanguage })}
              onChangeOriginCountries={(originCountries) => onChange({ ...value, originCountries })}
              onChangeSortBy={(sortBy) => onChange({ ...value, sortBy })}
              onChangeOnlyUnwatched={(onlyUnwatched) => onChange({ ...value, onlyUnwatched })}
            />
          </View>
        </ScrollView>

        <View className="flex-row gap-2 px-screen pt-3" style={{ paddingBottom: insets.bottom + 12 }}>
          <Button label={t("filters.reset")} variant="ghost" expand onPress={() => onChange(NEUTRAL_FILTERS)} />
          <Button label={t("filters.apply")} expand onPress={onClose} />
        </View>
      </View>
    </Animated.View>
  );
}
