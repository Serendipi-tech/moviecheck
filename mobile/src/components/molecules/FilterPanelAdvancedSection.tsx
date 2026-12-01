import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { RangeField } from "./RangeField";
import { SearchableMultiSelect } from "./SearchableMultiSelect";
import { Button } from "../atoms/Button";
import { useCountries } from "../../utils/hooks/useCountries";
import { useLanguages } from "../../utils/hooks/useLanguages";

// Opzioni comuni a /discover/movie e /discover/tv: niente ordinamento per data,
// perché il nome del parametro cambia fra i due endpoint (non tradotto nel resolver, §6).
const SORT_OPTIONS = [
  { value: "popularity.desc", labelKey: "filters.sortPopularityDesc" },
  { value: "popularity.asc", labelKey: "filters.sortPopularityAsc" },
  { value: "vote_average.desc", labelKey: "filters.sortVoteDesc" },
  { value: "vote_average.asc", labelKey: "filters.sortVoteAsc" },
] as const;

const RUNTIME_BOUNDS = { min: 0, max: 300 };
const VOTE_BOUNDS = { min: 0, max: 10 };

type FilterPanelAdvancedSectionProps = {
  runtimeMin: number | null;
  runtimeMax: number | null;
  voteMin: number | null;
  originalLanguage: string | null;
  originCountry: string | null;
  sortBy: string;
  onChangeRuntime: (runtimeMin: number | null, runtimeMax: number | null) => void;
  onChangeVoteMin: (voteMin: number | null) => void;
  onChangeOriginalLanguage: (originalLanguage: string | null) => void;
  onChangeOriginCountry: (originCountry: string | null) => void;
  onChangeSortBy: (sortBy: string) => void;
};

/** Durata, voto minimo, lingua/paese d'origine e ordinamento: la parte "avanzata" del pannello. */
export function FilterPanelAdvancedSection({
  runtimeMin,
  runtimeMax,
  voteMin,
  originalLanguage,
  originCountry,
  sortBy,
  onChangeRuntime,
  onChangeVoteMin,
  onChangeOriginalLanguage,
  onChangeOriginCountry,
  onChangeSortBy,
}: FilterPanelAdvancedSectionProps) {
  const { t } = useTranslation();
  const { countries } = useCountries();
  const { languages } = useLanguages();

  // L'ultimo id selezionato diventa il valore unico: SearchableMultiSelect resta
  // generico, ma originalLanguage/originCountry in DiscoverFilters sono singoli.
  const singleSelectChange = (onChangeValue: (value: string | null) => void) => (selected: (string | number)[]) =>
    onChangeValue(selected.length === 0 ? null : String(selected[selected.length - 1]));

  return (
    <View className="gap-4">
      <RangeField
        label={`${t("filters.runtimeMin")} / ${t("filters.runtimeMax")}`}
        min={RUNTIME_BOUNDS.min}
        max={RUNTIME_BOUNDS.max}
        value={[runtimeMin ?? RUNTIME_BOUNDS.min, runtimeMax ?? RUNTIME_BOUNDS.max]}
        onChange={([from, to]) => onChangeRuntime(from, to)}
      />

      {/* Il secondo campo resta fisso a 10 (non esiste un voteMax in DiscoverFilters): solo il primo conta. */}
      <RangeField
        label={t("filters.voteMin")}
        min={VOTE_BOUNDS.min}
        max={VOTE_BOUNDS.max}
        value={[voteMin ?? VOTE_BOUNDS.min, VOTE_BOUNDS.max]}
        onChange={([from]) => onChangeVoteMin(from)}
      />

      <View className="gap-2">
        <Text className="text-section font-semibold text-text">{t("filters.originalLanguage")}</Text>
        <SearchableMultiSelect
          options={languages.map((language) => ({ id: language.code, label: language.name }))}
          selected={originalLanguage === null ? [] : [originalLanguage]}
          onChange={singleSelectChange(onChangeOriginalLanguage)}
          placeholder={t("filters.originalLanguage")}
        />
      </View>

      <View className="gap-2">
        <Text className="text-section font-semibold text-text">{t("filters.originCountry")}</Text>
        <SearchableMultiSelect
          options={countries.map((country) => ({ id: country.code, label: country.name }))}
          selected={originCountry === null ? [] : [originCountry]}
          onChange={singleSelectChange(onChangeOriginCountry)}
          placeholder={t("filters.originCountry")}
        />
      </View>

      <View className="gap-2">
        <Text className="text-section font-semibold text-text">{t("filters.sortBy")}</Text>
        <View className="flex-row flex-wrap gap-2">
          {SORT_OPTIONS.map((option) => (
            <Button
              key={option.value}
              label={t(option.labelKey)}
              variant={sortBy === option.value ? "primary" : "ghost"}
              onPress={() => onChangeSortBy(option.value)}
            />
          ))}
        </View>
      </View>
    </View>
  );
}
