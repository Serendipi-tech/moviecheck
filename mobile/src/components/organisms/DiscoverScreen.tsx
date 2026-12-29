import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { Screen } from "../atoms/Screen";
import { Button } from "../atoms/Button";
import { SearchBar } from "../molecules/SearchBar";
import { ActiveFilterChips } from "../molecules/ActiveFilterChips";
import { FilterPanel } from "./FilterPanel";
import { MediaGrid } from "./MediaGrid";
import { useDiscover } from "../../utils/hooks/useDiscover";
import { useSearchMulti } from "../../utils/hooks/useSearchMulti";
import { useFavorites } from "../../utils/hooks/useFavorites";
import { useWatched } from "../../utils/hooks/useWatched";
import { useAuth } from "../../utils/hooks/useAuth";
import { useSavedFilters } from "../../utils/hooks/useSavedFilters";
import { useActiveFilterChips } from "../../utils/hooks/useActiveFilterChips";
import { useGenres } from "../../utils/hooks/useGenres";
import { useWatchProviders } from "../../utils/hooks/useWatchProviders";
import { useCountries } from "../../utils/hooks/useCountries";
import { buildMediaNavParams, type MediaNavParams } from "../../utils/generic_function";
import type { DiscoverFilters, MediaType, SavedFilter } from "../../types/domain";

// Chiave di una chip rimossa (contratto-filtri-icone.md §7, formato definito da useActiveFilterChips)
// → come azzerare quel singolo campo in DiscoverFilters, senza toccare gli altri.
function clearFilterByChipKey(filters: DiscoverFilters, key: string): DiscoverFilters {
  if (key === "yearFrom" || key === "yearTo" || key === "runtimeMin" || key === "runtimeMax" || key === "voteMin" || key === "originalLanguage") {
    return { ...filters, [key]: null };
  }
  // Le dimensioni a lista hanno una sola chip accorpata (useActiveFilterChips): la
  // "x" azzera l'intera dimensione, non ha senso scomporre la selezione nella chip.
  if (key === "genreIds") return { ...filters, genreIds: [] };
  if (key === "watchProviderIds") return { ...filters, watchProviderIds: [] };
  if (key === "personIds") return { ...filters, personIds: [] };
  if (key === "keywordIds") return { ...filters, keywordIds: [] };
  if (key === "originCountries") return { ...filters, originCountries: [] };
  if (key === "onlyUnwatched") return { ...filters, onlyUnwatched: false };
  return filters;
}

type DiscoverScreenProps = {
  onSelectMedia: (params: MediaNavParams) => void;
  /** Filtro arrivato dalla pagina "Filtri salvati" (JSON di DiscoverFiltersShape), se presente. */
  applyFilterParam?: string;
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
  originCountries: [],
  sortBy: "popularity.desc",
  onlyUnwatched: false,
};

export function DiscoverScreen({ onSelectMedia, applyFilterParam }: DiscoverScreenProps) {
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

  // Le piattaforme preferite dal profilo precompilano il filtro: solo quando il
  // valore SALVATO sul profilo cambia davvero (non a ogni render — la chiave è il
  // contenuto, non l'oggetto user, che Apollo può restituire con riferimento nuovo
  // anche a parità di valori). Un azzeramento manuale in Scopri non lo tocca: non
  // cambia nulla sul profilo, quindi questo effetto non ha motivo di rifarsi vivo.
  const { user } = useAuth();
  const preferredWatchProviderIds = user?.preferredWatchProviderIds ?? [];
  const preferredPlatformsKey = JSON.stringify(preferredWatchProviderIds);
  useEffect(() => {
    if (preferredWatchProviderIds.length === 0) return;
    setFilters((current) => ({ ...current, watchProviderIds: preferredWatchProviderIds }));
  }, [preferredPlatformsKey]);

  const discover = useDiscover({ mediaType: selectedType, ...filters });
  const search = useSearchMulti(searchQuery);
  const { toggleFavorite } = useFavorites();
  const { setWatched } = useWatched();
  const { savedFilters, saveFilter, deleteSavedFilter } = useSavedFilters();
  const { genres } = useGenres(selectedType);
  const { watchProviders } = useWatchProviders(selectedType);
  const { countries } = useCountries();
  const activeChips = useActiveFilterChips(filters, { genres, watchProviders, countries, personNames, keywordNames });

  // Un filtro salvato per le serie non interessa mentre si sfogliano i film, e viceversa.
  const savedFiltersForType = savedFilters.filter(
    (filter) => (filter.params as { mediaType?: MediaType }).mediaType === selectedType,
  );

  // Un solo MediaGrid, due fonti dati, mai mostrate insieme (contratto §8).
  // "Solo non visti" filtra lato client sulla pagina già caricata: ogni pagina
  // successiva arriva già scremata allo stesso modo, quindi non si perde nulla.
  const discoverResults = filters.onlyUnwatched ? discover.results.filter((item) => !item.isWatched) : discover.results;
  const results = isSearching ? search.results : discoverResults;
  const loading = isSearching ? search.loading : discover.loading;
  // Lo swipe nel dettaglio deve scorrere la stessa pagina già caricata qui, non ripartire da zero.
  const handleSelectMedia = (tmdbId: number, mediaType: MediaType) =>
    onSelectMedia(buildMediaNavParams(tmdbId, mediaType, results));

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

  // originCountry (singolo) → originCountries (lista): un filtro salvato prima di
  // questo cambio ha ancora la forma vecchia. Senza normalizzare qui, originCountries
  // resterebbe undefined e useActiveFilterChips va in crash al primo .length.
  const applyFilterParams = (params: Record<string, unknown>) => {
    const { mediaType, ...restFilters } = params as DiscoverFilters & {
      mediaType: MediaType;
      originCountry?: string | null;
    };
    const originCountries = Array.isArray(restFilters.originCountries)
      ? restFilters.originCountries
      : restFilters.originCountry
        ? [restFilters.originCountry]
        : [];
    setSelectedType(mediaType);
    setFilters({ ...restFilters, originCountries });
  };
  const handleApplySavedFilter = (savedFilter: SavedFilter) => applyFilterParams(savedFilter.params);

  // Arriva dalla pagina "Filtri salvati" (un'altra rotta): si riattiva solo quando
  // il parametro cambia davvero, non a ogni render — altrimenti ogni ritorno su
  // Scopri lo riapplicherebbe da capo anche dopo che l'utente l'ha già modificato.
  useEffect(() => {
    if (!applyFilterParam) return;
    try {
      applyFilterParams(JSON.parse(applyFilterParam));
    } catch {
      // Parametro malformato: non c'è un filtro valido da applicare, si ignora.
    }
  }, [applyFilterParam]);

  return (
    <Screen title={t("discover.title")}>
      <View className="mb-4 gap-2 px-screen">
        <View className="flex-row gap-2">
          <Button
            label={t("discover.typeMovies")}
            icon="film-outline"
            expand
            variant={selectedType === "MOVIE" ? "primary" : "ghost"}
            onPress={() => setSelectedType("MOVIE")}
          />
          <Button
            label={t("discover.typeSeries")}
            icon="tv-outline"
            expand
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
      </View>
      <FilterPanel
        visible={isFilterPanelOpen}
        mediaType={selectedType}
        value={filters}
        onChange={setFilters}
        onClose={() => setIsFilterPanelOpen(false)}
        personNames={personNames}
        keywordNames={keywordNames}
        onPersonNamed={(id, name) => setPersonNames((current) => ({ ...current, [id]: name }))}
        onKeywordNamed={(id, name) => setKeywordNames((current) => ({ ...current, [id]: name }))}
        savedFilters={savedFiltersForType}
        onApplySavedFilter={handleApplySavedFilter}
        onDeleteSavedFilter={deleteSavedFilter}
        onSaveCurrent={handleSaveCurrent}
        saveError={saveError}
      />
      <MediaGrid
        items={results}
        loading={loading}
        emptyLabel={isSearching ? t("search.empty") : t("discover.empty")}
        onSelectMedia={handleSelectMedia}
        onToggleFavorite={toggleFavorite}
        onToggleWatched={(tmdbId, mediaType, nextWatched) => setWatched(tmdbId, mediaType, nextWatched)}
        onLoadMore={isSearching ? search.loadMore : discover.loadMore}
        hasMore={isSearching ? search.hasMore : discover.hasMore}
        loadingMore={isSearching ? search.loadingMore : discover.loadingMore}
        onRefresh={isSearching ? search.refresh : discover.refresh}
      />
    </Screen>
  );
}
