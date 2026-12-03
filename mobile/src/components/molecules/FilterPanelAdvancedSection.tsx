import { useState } from "react";
import { Text, View } from "react-native";
import Slider from "@react-native-community/slider";
import { useTranslation } from "react-i18next";
import { RangeField } from "./RangeField";
import { MultiSelectField } from "./MultiSelectField";
import { Button } from "../atoms/Button";
import { useCountries } from "../../utils/hooks/useCountries";
import { useLanguages } from "../../utils/hooks/useLanguages";
import { countryFlagEmoji } from "../../utils/generic_function";
import { colors } from "../../theme/colors";

// Opzioni comuni a /discover/movie e /discover/tv: niente ordinamento per data,
// perché il nome del parametro cambia fra i due endpoint (non tradotto nel resolver, §6).
const SORT_OPTIONS = [
  { value: "popularity.desc", labelKey: "filters.sortPopularityDesc" },
  { value: "popularity.asc", labelKey: "filters.sortPopularityAsc" },
  { value: "vote_average.desc", labelKey: "filters.sortVoteDesc" },
  { value: "vote_average.asc", labelKey: "filters.sortVoteAsc" },
] as const;

const RUNTIME_BOUNDS = { min: 0, max: 300 };
const VOTE_MIN_BOUNDS = { min: 0, max: 10 };

// Lingue/paesi più cercati: mostrati per primi nella sheet, il resto sotto (richiesta utente).
const COMMON_LANGUAGE_CODES = ["en", "it", "fr", "es", "de"];
const COMMON_COUNTRY_CODES = ["US", "IT", "FR", "ES", "GB", "DE"];

type FilterPanelAdvancedSectionProps = {
  runtimeMin: number | null;
  runtimeMax: number | null;
  voteMin: number | null;
  originalLanguage: string | null;
  originCountries: string[];
  sortBy: string;
  onlyUnwatched: boolean;
  onChangeRuntime: (runtimeMin: number | null, runtimeMax: number | null) => void;
  onChangeVoteMin: (voteMin: number | null) => void;
  onChangeOriginalLanguage: (originalLanguage: string | null) => void;
  onChangeOriginCountries: (originCountries: string[]) => void;
  onChangeSortBy: (sortBy: string) => void;
  onChangeOnlyUnwatched: (onlyUnwatched: boolean) => void;
};

/** Durata, voto minimo, lingua/paese d'origine e ordinamento: la parte "avanzata" del pannello. */
export function FilterPanelAdvancedSection({
  runtimeMin,
  runtimeMax,
  voteMin,
  originalLanguage,
  originCountries,
  sortBy,
  onlyUnwatched,
  onChangeRuntime,
  onChangeVoteMin,
  onChangeOriginalLanguage,
  onChangeOriginCountries,
  onChangeSortBy,
  onChangeOnlyUnwatched,
}: FilterPanelAdvancedSectionProps) {
  const { t } = useTranslation();
  const { countries } = useCountries();
  const { languages } = useLanguages();
  // Come in RangeField: senza questo l'etichetta restava ferma al valore già
  // applicato finché non si rilasciava il dito, non durante lo scorrimento.
  const [liveVoteMin, setLiveVoteMin] = useState<number | null>(null);

  // La lingua resta un valore singolo: l'ultimo scelto diventa l'unico (TMDB con_original_language
  // accetta un solo codice, a differenza di with_origin_country che ne accetta più d'uno in OR).
  const singleSelectChange = (onChangeValue: (value: string | null) => void) => (selected: (string | number)[]) =>
    onChangeValue(selected.length === 0 ? null : String(selected[selected.length - 1]));

  return (
    <View className="gap-4">
      <Button
        label={t("filters.onlyUnwatched")}
        icon={onlyUnwatched ? "checkmark-circle" : "checkmark-circle-outline"}
        variant={onlyUnwatched ? "primary" : "ghost"}
        onPress={() => onChangeOnlyUnwatched(!onlyUnwatched)}
      />

      <RangeField
        label={`${t("filters.runtimeMin")} / ${t("filters.runtimeMax")}`}
        min={RUNTIME_BOUNDS.min}
        max={RUNTIME_BOUNDS.max}
        value={[runtimeMin ?? RUNTIME_BOUNDS.min, runtimeMax ?? RUNTIME_BOUNDS.max]}
        onChange={([from, to]) => onChangeRuntime(from, to)}
      />

      {/* Valore singolo, non un intervallo: DiscoverFilters non ha un voteMax (un secondo
          grip "fino a 10" sarebbe sempre uguale, inerte). 0 equivale a nessun filtro. */}
      <View className="gap-1">
        <View className="flex-row items-center justify-between">
          <Text className="text-body font-medium text-muted">{t("filters.voteMin")}</Text>
          <Text className="text-body text-text">{liveVoteMin ?? voteMin ?? VOTE_MIN_BOUNDS.min}</Text>
        </View>
        <Slider
          minimumValue={VOTE_MIN_BOUNDS.min}
          maximumValue={VOTE_MIN_BOUNDS.max}
          step={1}
          value={voteMin ?? VOTE_MIN_BOUNDS.min}
          onValueChange={setLiveVoteMin}
          onSlidingComplete={(score) => {
            setLiveVoteMin(null);
            onChangeVoteMin(score === VOTE_MIN_BOUNDS.min ? null : score);
          }}
          minimumTrackTintColor={colors.primary}
          maximumTrackTintColor={colors.border}
          thumbTintColor={colors.primary}
        />
      </View>

      <MultiSelectField
        label={t("filters.originalLanguage")}
        placeholder={t("filters.originalLanguage")}
        options={languages.map((language) => ({ id: language.code, label: language.name }))}
        selected={originalLanguage === null ? [] : [originalLanguage]}
        onChange={singleSelectChange(onChangeOriginalLanguage)}
        commonIds={COMMON_LANGUAGE_CODES}
      />

      <MultiSelectField
        label={t("filters.originCountry")}
        placeholder={t("filters.originCountry")}
        options={countries.map((country) => ({
          id: country.code,
          label: `${countryFlagEmoji(country.code)}  ${country.name}`,
        }))}
        selected={originCountries}
        onChange={(selected) => onChangeOriginCountries(selected as string[])}
        commonIds={COMMON_COUNTRY_CODES}
      />

      <View className="gap-2">
        <Text className="text-section font-semibold text-text">{t("filters.sortBy")}</Text>
        {/* Due per riga, larghezza uguale: con flex-wrap libero l'ultimo bottone
            restava solo sulla seconda riga, dimensioni diverse da tutti gli altri. */}
        <View className="gap-2">
          <View className="flex-row gap-2">
            {SORT_OPTIONS.slice(0, 2).map((option) => (
              <Button
                key={option.value}
                label={t(option.labelKey)}
                variant={sortBy === option.value ? "primary" : "ghost"}
                expand
                onPress={() => onChangeSortBy(option.value)}
              />
            ))}
          </View>
          <View className="flex-row gap-2">
            {SORT_OPTIONS.slice(2, 4).map((option) => (
              <Button
                key={option.value}
                label={t(option.labelKey)}
                variant={sortBy === option.value ? "primary" : "ghost"}
                expand
                onPress={() => onChangeSortBy(option.value)}
              />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}
