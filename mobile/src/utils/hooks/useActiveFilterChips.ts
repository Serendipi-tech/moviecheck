import { useTranslation } from "react-i18next";
import type { Country, DiscoverFilters, Genre, WatchProvider } from "../../types/domain";
import { countryFlagEmoji, tmdbImageUrl } from "../generic_function";

export type FilterChip = {
  key: string;
  label: string;
  flagEmoji?: string;
  /** Loghi piattaforma da mostrare come mini-card sovrapposte, al posto del testo. */
  logoUrls?: string[];
};

type FilterLookups = {
  genres: Genre[];
  watchProviders: WatchProvider[];
  countries: Country[];
  /** Nomi già visti durante la ricerca (persone/keyword non hanno un catalogo scaricabile). */
  personNames?: Record<number, string>;
  keywordNames?: Record<number, string>;
};

// Primo valore noto + quanti altri: una sola chip per dimensione invece di una per id
// ("Horror +2" invece di tre chip genere separate).
function labelWithCount(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names[0]} +${names.length - 1}`;
}

/**
 * Trasforma DiscoverFilters in chip leggibili: unire un id col catalogo è una
 * trasformazione dati, non un dettaglio di presentazione (CLAUDE.md §3).
 *
 * Ogni dimensione a lista (generi, piattaforme, persone, parole chiave) produce
 * **una sola** chip accorpata: chi rimuove una chip del genere azzera l'intera
 * dimensione (vedi `clearFilterByChipKey` in DiscoverScreen), non un singolo id.
 *
 * `personIds`/`keywordIds` non hanno un catalogo scaricabile (sono ricerca libera):
 * il nome arriva da `lookups.personNames`/`keywordNames`, popolati da chi ha fatto la
 * ricerca (`FilterPanelPeopleSection`, tramite il cache persistente di `DiscoverScreen`
 * — non locale al pannello, altrimenti si perderebbe chiudendolo).
 * `sortBy` non produce una chip: ha sempre un valore, non è un filtro rimovibile.
 */
export function useActiveFilterChips(filters: DiscoverFilters, lookups: FilterLookups): FilterChip[] {
  const { t } = useTranslation();
  const chips: FilterChip[] = [];

  if (filters.genreIds.length > 0) {
    const names = filters.genreIds
      .map((id) => lookups.genres.find((genre) => genre.id === id)?.name)
      .filter((name): name is string => Boolean(name));
    if (names.length > 0) chips.push({ key: "genreIds", label: labelWithCount(names) });
  }

  if (filters.watchProviderIds.length > 0) {
    const matched = filters.watchProviderIds
      .map((id) => lookups.watchProviders.find((provider) => provider.id === id))
      .filter((provider): provider is WatchProvider => Boolean(provider));
    if (matched.length > 0) {
      const shown = matched.slice(0, 3);
      const logoUrls = shown
        .map((provider) => tmdbImageUrl(provider.logoPath, "w45"))
        .filter((url): url is string => Boolean(url));
      // Con i loghi visibili il nome serve solo per il caso singolo o per il resto non mostrato.
      const label = matched.length > 3 ? `+${matched.length - 3}` : matched.length === 1 ? matched[0].name : "";
      chips.push({ key: "watchProviderIds", label, logoUrls });
    }
  }

  if (filters.yearFrom !== null) {
    chips.push({ key: "yearFrom", label: `${t("filters.yearFrom")}: ${filters.yearFrom}` });
  }
  if (filters.yearTo !== null) {
    chips.push({ key: "yearTo", label: `${t("filters.yearTo")}: ${filters.yearTo}` });
  }

  if (filters.personIds.length > 0) {
    const names = filters.personIds.map(
      (person) => lookups.personNames?.[person.id] ?? (person.role === "CAST" ? t("filters.cast") : t("filters.crew")),
    );
    chips.push({ key: "personIds", label: labelWithCount(names) });
  }

  if (filters.keywordIds.length > 0) {
    const names = filters.keywordIds.map((id) => lookups.keywordNames?.[id] ?? t("filters.keywords"));
    chips.push({ key: "keywordIds", label: labelWithCount(names) });
  }

  if (filters.runtimeMin !== null) {
    chips.push({ key: "runtimeMin", label: `${t("filters.runtimeMin")}: ${filters.runtimeMin}` });
  }
  if (filters.runtimeMax !== null) {
    chips.push({ key: "runtimeMax", label: `${t("filters.runtimeMax")}: ${filters.runtimeMax}` });
  }
  if (filters.voteMin !== null) {
    chips.push({ key: "voteMin", label: `${t("filters.voteMin")}: ${filters.voteMin}` });
  }
  if (filters.originalLanguage !== null) {
    chips.push({ key: "originalLanguage", label: `${t("filters.originalLanguage")}: ${filters.originalLanguage}` });
  }
  if (filters.originCountries.length > 0) {
    const matched = filters.originCountries
      .map((code) => lookups.countries.find((c) => c.code === code))
      .filter((country): country is Country => Boolean(country));
    if (matched.length > 0) {
      chips.push({
        key: "originCountries",
        label: labelWithCount(matched.map((country) => country.name)),
        flagEmoji: countryFlagEmoji(matched[0].code),
      });
    }
  }
  if (filters.onlyUnwatched) {
    chips.push({ key: "onlyUnwatched", label: t("filters.onlyUnwatched") });
  }

  return chips;
}
