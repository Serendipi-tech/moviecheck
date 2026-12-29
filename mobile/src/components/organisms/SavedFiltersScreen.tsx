import { useState } from "react";
import { FlatList, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { router } from "expo-router";
import { Screen } from "../atoms/Screen";
import { Button } from "../atoms/Button";
import { SavedFilterCard } from "../molecules/SavedFilterCard";
import { EditSavedFilterSheet } from "./EditSavedFilterSheet";
import { useSavedFilters } from "../../utils/hooks/useSavedFilters";
import type { SavedFilter } from "../../types/domain";

/** Pagina dedicata (da Profilo): applicare porta a Scopri già filtrato, modificare apre una sheet. */
export function SavedFiltersScreen() {
  const { t } = useTranslation();
  const { savedFilters, deleteSavedFilter, updateSavedFilter } = useSavedFilters();
  const [editingFilter, setEditingFilter] = useState<SavedFilter | null>(null);

  const handleApply = (filter: SavedFilter) => {
    router.push({ pathname: "/(tabs)/discover", params: { applyFilter: JSON.stringify(filter.params) } });
  };

  return (
    <Screen>
      <View className="flex-row items-center gap-2 px-screen pb-2 pt-2">
        <Button icon="chevron-back" variant="ghost" accessibilityLabel={t("common.back")} onPress={() => router.back()} />
        <Text className="text-screen font-bold text-text">{t("filters.savedFilters")}</Text>
      </View>

      <View className="flex-1 px-screen">
        <FlatList
          data={savedFilters}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ gap: 8 }}
          renderItem={({ item }) => (
            <SavedFilterCard
              filter={item}
              onApply={() => handleApply(item)}
              onEdit={() => setEditingFilter(item)}
              onDelete={() => deleteSavedFilter(item.id)}
            />
          )}
          ListEmptyComponent={<Text className="text-muted">{t("filters.savedFiltersEmpty")}</Text>}
        />
      </View>

      <EditSavedFilterSheet
        visible={editingFilter !== null}
        filter={editingFilter}
        onClose={() => setEditingFilter(null)}
        onSave={(name, params) => updateSavedFilter(editingFilter!, name, params)}
      />
    </Screen>
  );
}
