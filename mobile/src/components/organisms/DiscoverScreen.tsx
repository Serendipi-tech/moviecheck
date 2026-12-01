import { useState } from "react";
import { Modal, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Screen } from "../atoms/Screen";
import { Button } from "../atoms/Button";
import { SearchBar } from "../molecules/SearchBar";
import { ActiveFilterChips } from "../molecules/ActiveFilterChips";
import { FilterPanel } from "./FilterPanel";
import { SavedFilterBar } from "./SavedFilterBar";
import { MediaGrid } from "./MediaGrid";
import { useDiscover } from "../../utils/hooks/useDiscover";
import { useSearchMulti } from "../../utils/hooks/useSearchMulti";
import { useFavorites } from "../../utils/hooks/useFavorites";
import { useSavedFilters } from "../../utils/hooks/useSavedFilters";
import { useActiveFilterChips } from "../../utils/hooks/useActiveFilterChips";
import { useGenres } from "../../utils/hooks/useGenres";
import { useWatchProviders } from "../../utils/hooks/useWatchProviders";
import { useCountries } from "../../utils/hooks/useCountries";
import type { DiscoverFilters, MediaType, SavedFilter } from "../../types/domain";

// Chiave di una chip rimossa (contratto-filtri-icone.md §7, formato definito da useActiveFilterChips)
// → come azzerare quel singolo campo in DiscoverFilters, senza toccare gli altri.
function clearFilterByChipKey(filters: DiscoverFilters, key: string): DiscoverFilters {
  if (key === "yearFrom" || key === "yearTo" || key === "runtimeMin" || key === "runtimeMax" || key === "voteMin" || key === "originalLanguage" || key === "originCountry") {
    return { ...filters, [key]: null };
  }
  const [prefix, rawId] = key.split("-");
  if (prefix === "genre") return { ...filters, genreIds: filters.genreIds.filter((id) => id !== Number(rawId)) };
  if (prefix === "watchProvider") return { ...filters, watchProviderIds: filters.watchProviderIds.filter((id) => id !== Number(rawId)) };
  if (prefix === "keyword") return { ...filters, keywordIds: filters.keywordIds.filter((id) => id !== Number(rawId)) };
  if (prefix === "person") {
    const [, id, role] = key.split("-");
    return { ...filters, personIds: filters.personIds.filter((person) => !(person.id === Number(id) && person.role === role)) };
  }
  return filters;
}

type DiscoverScreenProps = {
  onSelectMedia: (tmdbId: number, mediaType: MediaType) => void;
};

// Valore neutro: nessun campo opzionale, FilterPanel ha sempre un oggetto completo (contratto §7).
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
  originCountry: null,
  sortBy: "popularity.desc",
};

export function DiscoverScreen({ onSelectMedia }: DiscoverScreenProps) {
  const { t } = useTranslation();
  const [selectedType, setSelectedType] = useState<MediaType>("MOVIE");
  const [filters, setFilters] = useState<DiscoverFilters>(EMPTY_FILTERS);
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [saveError, setSaveError] = useState<string | null>(null);
  // Nomi di persone/keyword scelte nel pannello: qui, non nel pannello, perché le chip
  // in questa schermata restano visibili anche dopo che il pannello si chiude.
  const [personNames, setPersonNames] = useState<Record<number, string>>({});
  const [keywordNames, setKeywordNames] = useState<Record<number, string>>({});

  const isSearching = searchQuery.trim().length > 0;

  const discover = useDiscover({ mediaType: selectedType, ...filters });
  const search = useSearchMulti(searchQuery);
  const { toggleFavorite } = useFavorites();
  const { savedFilters, saveFilter, deleteSavedFilter } = useSavedFilters();
  const { genres } = useGenres(selectedType);
  const { watchProviders } = useWatchProviders(selectedType);
  const { countries } = useCountries();
  const activeChips = useActiveFilterChips(filters, { genres, watchProviders, countries, personNames, keywordNames });

  // Un solo MediaGrid, due fonti dati, mai mostrate insieme (contratto §8).
  const results = isSearching ? search.results : discover.results;
  const loading = isSearching ? search.loading : discover.loading;

  const handleSaveCurrent = async (name: string) => {
    // Azzerato subito, prima di sapere l'esito: un salvataggio riuscito non deve
    // lasciare visibile l'errore del tentativo precedente (contratto §6).
    setSaveError(null);
    try {
      await saveFilter(name, { ...filters, mediaType: selectedType });
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : t("common.error"));
    }
  };

  const handleApplySavedFilter = (savedFilter: SavedFilter) => {
    const { mediaType, ...restFilters } = savedFilter.params as unknown as DiscoverFilters & {
      mediaType: MediaType;
    };
    setSelectedType(mediaType);
    setFilters(restFilters);
  };

  return (
    <Screen title={t("discover.title")} flush>
      <View className="mb-4 gap-2 px-screen">
        <View className="flex-row gap-2">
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
          <Button
            label={t("filters.title")}
            variant="ghost"
            icon="options-outline"
            onPress={() => setIsFilterPanelOpen(true)}
          />
        </View>
        <SearchBar value={searchQuery} onChangeText={setSearchQuery} placeholder={t("search.placeholder")} />
        <ActiveFilterChips
          chips={activeChips}
          onRemove={(key) => setFilters((current) => clearFilterByChipKey(current, key))}
        />
        <SavedFilterBar
          filters={savedFilters}
          onApply={handleApplySavedFilter}
          onDelete={deleteSavedFilter}
          onSaveCurrent={handleSaveCurrent}
          saveError={saveError}
        />
      </View>
      <Modal
        visible={isFilterPanelOpen}
        animationType="slide"
        onRequestClose={() => setIsFilterPanelOpen(false)}
      >
        <FilterPanel
          mediaType={selectedType}
          value={filters}
          onChange={setFilters}
          onClose={() => setIsFilterPanelOpen(false)}
          personNames={personNames}
          keywordNames={keywordNames}
          onPersonNamed={(id, name) => setPersonNames((current) => ({ ...current, [id]: name }))}
          onKeywordNamed={(id, name) => setKeywordNames((current) => ({ ...current, [id]: name }))}
        />
      </Modal>
      <MediaGrid
        items={results}
        loading={loading}
        emptyLabel={isSearching ? t("search.empty") : t("discover.empty")}
        onSelectMedia={onSelectMedia}
        onToggleFavorite={toggleFavorite}
      />
    </Screen>
  );
}
