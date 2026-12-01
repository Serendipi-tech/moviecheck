import { useState } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { PersonPicker } from "./PersonPicker";
import { KeywordPicker } from "./KeywordPicker";
import { ActiveFilterChips } from "./ActiveFilterChips";
import { usePersonSearch } from "../../utils/hooks/usePersonSearch";
import { useKeywordSearch } from "../../utils/hooks/useKeywordSearch";
import type { DiscoverFilters, Keyword, MediaType, Person } from "../../types/domain";

type FilterPanelPeopleSectionProps = {
  mediaType: MediaType;
  personIds: DiscoverFilters["personIds"];
  keywordIds: DiscoverFilters["keywordIds"];
  onChangePersonIds: (personIds: DiscoverFilters["personIds"]) => void;
  onChangeKeywordIds: (keywordIds: number[]) => void;
};

// TMDB non distingue un terzo ruolo: chi non è "Acting" va trattato come crew (contratto §6).
function roleFromDepartment(department: Person["department"]): "CAST" | "CREW" {
  return department === "ACTING" ? "CAST" : "CREW";
}

/**
 * Sezione persone/keyword del FilterPanel. I nomi di persone/keyword già scelte
 * non stanno in DiscoverFilters (solo id), quindi questa sezione li tiene in una
 * cache locale solo per mostrarli come chip rimovibili.
 */
export function FilterPanelPeopleSection({
  mediaType,
  personIds,
  keywordIds,
  onChangePersonIds,
  onChangeKeywordIds,
}: FilterPanelPeopleSectionProps) {
  const { t } = useTranslation();
  const [personQuery, setPersonQuery] = useState("");
  const [keywordQuery, setKeywordQuery] = useState("");
  const [personNames, setPersonNames] = useState<Record<number, string>>({});
  const [keywordNames, setKeywordNames] = useState<Record<number, string>>({});

  const { results: personResults } = usePersonSearch(personQuery);
  const { results: keywordResults } = useKeywordSearch(keywordQuery);

  const handleSelectPerson = (person: Person) => {
    if (personIds.some((entry) => entry.id === person.id)) return;
    setPersonNames((current) => ({ ...current, [person.id]: person.name }));
    onChangePersonIds([...personIds, { id: person.id, role: roleFromDepartment(person.department) }]);
    setPersonQuery("");
  };

  const handleSelectKeyword = (keyword: Keyword) => {
    if (keywordIds.includes(keyword.id)) return;
    setKeywordNames((current) => ({ ...current, [keyword.id]: keyword.name }));
    onChangeKeywordIds([...keywordIds, keyword.id]);
    setKeywordQuery("");
  };

  const personChips = personIds.map((entry) => ({
    key: String(entry.id),
    label: personNames[entry.id] ?? String(entry.id),
  }));
  const keywordChips = keywordIds.map((id) => ({ key: String(id), label: keywordNames[id] ?? String(id) }));

  return (
    <View className="gap-4">
      {mediaType === "MOVIE" ? (
        <View className="gap-2">
          <Text className="text-section font-semibold text-text">{t("filters.cast")}</Text>
          <PersonPicker query={personQuery} onQueryChange={setPersonQuery} results={personResults} onSelect={handleSelectPerson} />
          <ActiveFilterChips
            chips={personChips}
            onRemove={(key) => onChangePersonIds(personIds.filter((entry) => String(entry.id) !== key))}
          />
        </View>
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
