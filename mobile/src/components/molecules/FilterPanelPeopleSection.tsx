import { useState } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { PersonPicker } from "./PersonPicker";
import { KeywordPicker } from "./KeywordPicker";
import { ActiveFilterChips } from "./ActiveFilterChips";
import { usePersonSearch } from "../../utils/hooks/usePersonSearch";
import { useKeywordSearch } from "../../utils/hooks/useKeywordSearch";
import type { DiscoverFilters, Keyword, MediaType, Person } from "../../types/domain";

type PersonRole = "CAST" | "CREW";

type FilterPanelPeopleSectionProps = {
  mediaType: MediaType;
  personIds: DiscoverFilters["personIds"];
  keywordIds: DiscoverFilters["keywordIds"];
  personNames: Record<number, string>;
  keywordNames: Record<number, string>;
  onChangePersonIds: (personIds: DiscoverFilters["personIds"]) => void;
  onChangeKeywordIds: (keywordIds: number[]) => void;
  onPersonNamed: (id: number, name: string) => void;
  onKeywordNamed: (id: number, name: string) => void;
};

type PersonRoleSectionProps = {
  label: string;
  role: PersonRole;
  personIds: DiscoverFilters["personIds"];
  personNames: Record<number, string>;
  onChangePersonIds: (personIds: DiscoverFilters["personIds"]) => void;
  onPersonNamed: (id: number, name: string) => void;
};

/**
 * Una sezione (Attore o Regista): il ruolo lo decide il box in cui si cerca, non più
 * il `department` restituito da TMDB — un box dedicato è l'unico modo perché il
 * regista sia visibile come filtro a sé, non "nascosto" dentro una ricerca attori.
 */
function PersonRoleSection({ label, role, personIds, personNames, onChangePersonIds, onPersonNamed }: PersonRoleSectionProps) {
  const [query, setQuery] = useState("");
  const { results } = usePersonSearch(query);

  const handleSelect = (person: Person) => {
    if (personIds.some((entry) => entry.id === person.id)) return;
    onPersonNamed(person.id, person.name);
    onChangePersonIds([...personIds, { id: person.id, role }]);
    setQuery("");
  };

  const chips = personIds
    .filter((entry) => entry.role === role)
    .map((entry) => ({ key: String(entry.id), label: personNames[entry.id] ?? String(entry.id) }));

  return (
    <View className="gap-2">
      <Text className="text-section font-semibold text-text">{label}</Text>
      <PersonPicker query={query} onQueryChange={setQuery} results={results} onSelect={handleSelect} />
      <ActiveFilterChips
        chips={chips}
        onRemove={(key) => onChangePersonIds(personIds.filter((entry) => String(entry.id) !== key))}
      />
    </View>
  );
}

/**
 * Sezione persone/keyword del FilterPanel. I nomi non stanno in DiscoverFilters
 * (solo id): la cache vive in DiscoverScreen, non qui — altrimenti si perderebbe
 * alla chiusura del pannello, proprio mentre la chip resterebbe visibile fuori.
 */
export function FilterPanelPeopleSection({
  mediaType,
  personIds,
  keywordIds,
  personNames,
  keywordNames,
  onChangePersonIds,
  onChangeKeywordIds,
  onPersonNamed,
  onKeywordNamed,
}: FilterPanelPeopleSectionProps) {
  const { t } = useTranslation();
  const [keywordQuery, setKeywordQuery] = useState("");

  const { results: keywordResults } = useKeywordSearch(keywordQuery);

  const handleSelectKeyword = (keyword: Keyword) => {
    if (keywordIds.includes(keyword.id)) return;
    onKeywordNamed(keyword.id, keyword.name);
    onChangeKeywordIds([...keywordIds, keyword.id]);
    setKeywordQuery("");
  };

  const keywordChips = keywordIds.map((id) => ({ key: String(id), label: keywordNames[id] ?? String(id) }));

  return (
    <View className="gap-4">
      {mediaType === "MOVIE" ? (
        <>
          <PersonRoleSection
            label={t("filters.cast")}
            role="CAST"
            personIds={personIds}
            personNames={personNames}
            onChangePersonIds={onChangePersonIds}
            onPersonNamed={onPersonNamed}
          />
          <PersonRoleSection
            label={t("filters.crew")}
            role="CREW"
            personIds={personIds}
            personNames={personNames}
            onChangePersonIds={onChangePersonIds}
            onPersonNamed={onPersonNamed}
          />
        </>
      ) : (
        <Text className="text-caption text-muted">{t("filters.notAvailableForSeries")}</Text>
      )}

      <View className="gap-2">
        <Text className="text-section font-semibold text-text">{t("filters.keywords")}</Text>
        <KeywordPicker
          query={keywordQuery}
          onQueryChange={setKeywordQuery}
          results={keywordResults}
          onSelect={handleSelectKeyword}
        />
        <ActiveFilterChips
          chips={keywordChips}
          onRemove={(key) => onChangeKeywordIds(keywordIds.filter((id) => String(id) !== key))}
        />
      </View>
    </View>
  );
}
