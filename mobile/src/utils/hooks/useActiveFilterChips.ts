import { useTranslation } from "react-i18next";
import type { Country, DiscoverFilters, Genre, WatchProvider } from "../../types/domain";

type FilterChip = { key: string; label: string };

type FilterLookups = {
  genres: Genre[];
  watchProviders: WatchProvider[];
  countries: Country[];
  /** Nomi già visti durante la ricerca (persone/keyword non hanno un catalogo scaricabile). */
  personNames?: Record<number, string>;
  keywordNames?: Record<number, string>;
};

/**
 * Trasforma DiscoverFilters in chip leggibili: unire un id col catalogo è una
 * trasformazione dati, non un dettaglio di presentazione (CLAUDE.md §3).
 *
 * Formato della `key`, usato da chi implementa `onRemove` per sapere cosa azzerare:
 * dimensioni singole → il nome del campo (`"yearFrom"`); dimensioni a lista →
 * `"<campo>-<id>"` (`"genre-28"`), `"person-<id>-<role>"` per personIds.
 *
 * `personIds`/`keywordIds` non hanno un catalogo scaricabile (sono ricerca libera):
 * il nome arriva da `lookups.personNames`/`keywordNames`, popolati da chi ha fatto la
 * ricerca (`FilterPanelPeopleSection`, tramite il cache persistente di `DiscoverScreen`
 * — non locale al pannello, altrimenti si perderebbe chiudendolo). Se il nome non è
 * ancora noto (caso raro: preset salvato mai aperto in questa sessione), ricade
 * sull'etichetta di ruolo/categoria.
 * `sortBy` non produce una chip: ha sempre un valore, non è un filtro rimovibile.
 */
export function useActiveFilterChips(filters: DiscoverFilters, lookups: FilterLookups): FilterChip[] {
  const { t } = useTranslation();
  const chips: FilterChip[] = [];

  for (const id of filters.genreIds) {
    const genre = lookups.genres.find((g) => g.id === id);
    if (genre) chips.push({ key: `genre-${id}`, label: genre.name });
  }

  for (const id of filters.watchProviderIds) {
    const provider = lookups.watchProviders.find((p) => p.id === id);
    if (provider) chips.push({ key: `watchProvider-${id}`, label: provider.name });
  }

  if (filters.yearFrom !== null) {
    chips.push({ key: "yearFrom", label: `${t("filters.yearFrom")}: ${filters.yearFrom}` });
  }
  if (filters.yearTo !== null) {
    chips.push({ key: "yearTo", label: `${t("filters.yearTo")}: ${filters.yearTo}` });
  }

  for (const person of filters.personIds) {
    const roleLabel = person.role === "CAST" ? t("filters.cast") : t("filters.crew");
    const name = lookups.personNames?.[person.id];
    chips.push({ key: `person-${person.id}-${person.role}`, label: name ? `${name} (${roleLabel})` : roleLabel });
  }

  for (const id of filters.keywordIds) {
    chips.push({ key: `keyword-${id}`, label: lookups.keywordNames?.[id] ?? t("filters.keywords") });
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
  if (filters.originCountry !== null) {
    const country = lookups.countries.find((c) => c.code === filters.originCountry);
    chips.push({ key: "originCountry", label: country?.name ?? filters.originCountry });
  }

  return chips;
}
