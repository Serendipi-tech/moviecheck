import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Icon } from "../atoms/Icon";
import { Button } from "../atoms/Button";
import { TextField } from "../atoms/TextField";
import { colors } from "../../theme/colors";
import type { SavedFilter } from "../../types/domain";

type SavedFilterBarProps = {
  filters: SavedFilter[];
  onApply: (filter: SavedFilter) => void;
  onDelete: (filterId: string) => void;
  onSaveCurrent: (name: string) => void;
  saveError: string | null;
};

/**
 * Barra dei filtri salvati: applica, elimina, e salva il filtro corrente sotto
 * un nome. `saveError` arriva da chi implementa `onSaveCurrent` (filtri-Scopri,
 * contratto-filtri-icone.md §6) — qui solo il rendering del messaggio sotto il
 * campo nome, senza chiudere nulla.
 */
export function SavedFilterBar({ filters, onApply, onDelete, onSaveCurrent, saveError }: SavedFilterBarProps) {
  const { t } = useTranslation();
  const [name, setName] = useState("");

  return (
    <View className="gap-2">
      <Text className="text-section font-semibold text-text">{t("filters.savedFilters")}</Text>

      {filters.length === 0 ? (
        <Text className="text-body text-muted">{t("filters.savedFiltersEmpty")}</Text>
      ) : (
        <ScrollView horizontal>
          <View className="flex-row gap-2">
            {filters.map((filter) => (
              <View key={filter.id} className="flex-row items-center gap-1 rounded-full bg-surfaceAlt px-3 py-1">
                <Pressable onPress={() => onApply(filter)} className="active:opacity-60">
                  <Text className="text-caption font-medium text-text">{filter.name}</Text>
                </Pressable>
                <Pressable onPress={() => onDelete(filter.id)} className="active:opacity-60">
                  <Icon name="trash-outline" size={16} color={colors.muted} />
                </Pressable>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      <View className="flex-row items-center gap-2">
        <View className="flex-1">
          <TextField value={name} onChangeText={setName} placeholder={t("filters.savedFilterNamePlaceholder")} />
        </View>
        <Button label={t("filters.save")} onPress={() => onSaveCurrent(name)} />
      </View>
      {saveError !== null ? <Text className="text-body text-primary">{t("common.error")}</Text> : null}
    </View>
  );
}
