import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import Animated, { SlideInDown, SlideOutDown } from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../atoms/Button";
import { TextField } from "../atoms/TextField";
import { FilterPanelMediaSection } from "../molecules/FilterPanelMediaSection";
import { FilterPanelAdvancedSection } from "../molecules/FilterPanelAdvancedSection";
import { FilterPanelPeopleSection } from "../molecules/FilterPanelPeopleSection";
import { colors } from "../../theme/colors";
import type { DiscoverFilters, DiscoverFiltersShape, MediaType, SavedFilter } from "../../types/domain";

type EditSavedFilterSheetProps = {
  visible: boolean;
  filter: SavedFilter | null;
  onClose: () => void;
  onSave: (name: string, params: DiscoverFiltersShape) => Promise<unknown>;
};

const EMPTY_FILTERS: DiscoverFilters = {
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
 * Pagina a tutto schermo, non una BottomSheet (stesso motivo di FilterPanel: ogni
 * select al suo interno è già una sheet, una sheet dentro un'altra va in crash).
 * Riusa le stesse tre sezioni di FilterPanel: stessa UI di modifica, legata a uno
 * stato locale inizializzato dal filtro salvato invece che da Scopri.
 *
 * I nomi di persone/keyword già scelte in origine non sono noti qui (solo gli id
 * sono salvati): finché non si tocca di nuovo quel campo, la chip mostra l'id.
 */
export function EditSavedFilterSheet({ visible, filter, onClose, onSave }: EditSavedFilterSheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [mediaType, setMediaType] = useState<MediaType>("MOVIE");
  const [value, setValue] = useState<DiscoverFilters>(EMPTY_FILTERS);
  const [personNames, setPersonNames] = useState<Record<number, string>>({});
  const [keywordNames, setKeywordNames] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Si re-inizializza solo quando si apre un filtro diverso, non a ogni render
  // (altrimenti ogni tocco dentro la sheet verrebbe subito sovrascritto).
  useEffect(() => {
    if (!filter) return;
    const { mediaType: filterMediaType, ...rest } = filter.params as unknown as DiscoverFiltersShape & {
      originCountry?: string | null;
    };
    setName(filter.name);
    setMediaType(filterMediaType);
    setValue({
      ...rest,
      originCountries: Array.isArray(rest.originCountries)
        ? rest.originCountries
        : rest.originCountry
          ? [rest.originCountry]
          : [],
    });
    setPersonNames({});
    setKeywordNames({});
    setError(null);
  }, [filter?.id]);

  if (!visible || !filter) return null;

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await onSave(name.trim(), { ...value, mediaType });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.error"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Animated.View
      entering={SlideInDown.duration(220)}
      exiting={SlideOutDown.duration(180)}
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, backgroundColor: colors.background }}
    >
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <View className="flex-row items-center justify-between px-screen pb-3 pt-2">
          <Text className="text-screen font-bold text-text">{t("savedFilters.editTitle")}</Text>
          <Button label={t("common.close")} variant="ghost" onPress={onClose} />
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 20 }}>
          <View className="gap-5 px-screen">
            <View className="gap-1">
              <Text className="text-body font-medium text-muted">{t("savedFilters.nameLabel")}</Text>
              <TextField value={name} onChangeText={setName} />
            </View>

            <View className="flex-row gap-2">
              <Button
                label={t("discover.typeMovies")}
                icon="film-outline"
                expand
                variant={mediaType === "MOVIE" ? "primary" : "ghost"}
                onPress={() => setMediaType("MOVIE")}
              />
              <Button
                label={t("discover.typeSeries")}
                icon="tv-outline"
                expand
                variant={mediaType === "TV" ? "primary" : "ghost"}
                onPress={() => setMediaType("TV")}
              />
            </View>

            <FilterPanelMediaSection
              mediaType={mediaType}
              genreIds={value.genreIds}
              watchProviderIds={value.watchProviderIds}
              yearFrom={value.yearFrom}
              yearTo={value.yearTo}
              onChangeGenreIds={(genreIds) => setValue((current) => ({ ...current, genreIds }))}
              onChangeWatchProviderIds={(watchProviderIds) => setValue((current) => ({ ...current, watchProviderIds }))}
              onChangeYearFrom={(yearFrom) => setValue((current) => ({ ...current, yearFrom }))}
              onChangeYearTo={(yearTo) => setValue((current) => ({ ...current, yearTo }))}
            />

            <FilterPanelPeopleSection
              mediaType={mediaType}
              personIds={value.personIds}
              keywordIds={value.keywordIds}
              personNames={personNames}
              keywordNames={keywordNames}
              onChangePersonIds={(personIds) => setValue((current) => ({ ...current, personIds }))}
              onChangeKeywordIds={(keywordIds) => setValue((current) => ({ ...current, keywordIds }))}
              onPersonNamed={(id, personName) => setPersonNames((current) => ({ ...current, [id]: personName }))}
              onKeywordNamed={(id, keywordName) => setKeywordNames((current) => ({ ...current, [id]: keywordName }))}
            />

            <FilterPanelAdvancedSection
              runtimeMin={value.runtimeMin}
              runtimeMax={value.runtimeMax}
              voteMin={value.voteMin}
              originalLanguage={value.originalLanguage}
              originCountries={value.originCountries}
              sortBy={value.sortBy}
              onlyUnwatched={value.onlyUnwatched}
              onChangeRuntime={(runtimeMin, runtimeMax) => setValue((current) => ({ ...current, runtimeMin, runtimeMax }))}
              onChangeVoteMin={(voteMin) => setValue((current) => ({ ...current, voteMin }))}
              onChangeOriginalLanguage={(originalLanguage) => setValue((current) => ({ ...current, originalLanguage }))}
              onChangeOriginCountries={(originCountries) => setValue((current) => ({ ...current, originCountries }))}
              onChangeSortBy={(sortBy) => setValue((current) => ({ ...current, sortBy }))}
              onChangeOnlyUnwatched={(onlyUnwatched) => setValue((current) => ({ ...current, onlyUnwatched }))}
            />
          </View>
        </ScrollView>

        {error ? <Text className="px-screen pb-2 text-body text-primary">{error}</Text> : null}
        <View className="px-screen pt-3" style={{ paddingBottom: insets.bottom + 12 }}>
          <Button label={t("savedFilters.saveChanges")} expand onPress={handleSave} disabled={saving} />
        </View>
      </View>
    </Animated.View>
  );
}
