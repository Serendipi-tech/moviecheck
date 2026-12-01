import { useState, type ReactNode } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "../atoms/Icon";
import { Button } from "../atoms/Button";
import { TextField } from "../atoms/TextField";
import { colors } from "../../theme/colors";

type MultiSelectOption = { id: string | number; label: string; leading?: ReactNode };

type MultiSelectFieldProps = {
  label: string;
  placeholder: string;
  options: MultiSelectOption[];
  selected: (string | number)[];
  onChange: (selected: (string | number)[]) => void;
};

/**
 * Campo compatto che apre una sheet a schermo intero con ricerca e multiselezione —
 * sostituisce il filtro-a-pillole inline (troppe opzioni, es. 251 paesi, non ci stanno
 * in una riga). Stesso pattern del Modal già usato da FilterPanel.
 */
export function MultiSelectField({ label, placeholder, options, selected, onChange }: MultiSelectFieldProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();
  const filteredOptions =
    normalizedQuery.length === 0
      ? options
      : options.filter((option) => option.label.toLowerCase().includes(normalizedQuery));

  const toggleOption = (id: string | number) => {
    const isSelected = selected.includes(id);
    onChange(isSelected ? selected.filter((value) => value !== id) : [...selected, id]);
  };

  const summary =
    selected.length === 0
      ? placeholder
      : selected.length === 1
        ? options.find((option) => option.id === selected[0])?.label ?? placeholder
        : t("filters.selectedCount", { count: selected.length });

  return (
    <View className="gap-2">
      <Text className="text-caption font-medium text-muted">{label}</Text>
      <Pressable
        onPress={() => setIsOpen(true)}
        className="flex-row items-center justify-between rounded-xl border border-border bg-surface px-4 py-3"
      >
        <Text className={`text-card ${selected.length === 0 ? "text-muted" : "text-text"}`} numberOfLines={1}>
          {summary}
        </Text>
        <Icon name="chevron-down" size={18} color={colors.muted} />
      </Pressable>

      <Modal visible={isOpen} animationType="slide" onRequestClose={() => setIsOpen(false)}>
        <View className="flex-1 gap-4 bg-background px-screen py-4" style={{ paddingTop: insets.top + 16 }}>
          <View className="flex-row items-center justify-between">
            <Text className="text-screen font-bold text-text">{label}</Text>
            <Button label={t("common.close")} variant="ghost" onPress={() => setIsOpen(false)} />
          </View>

          <View className="flex-row items-center gap-2">
            <Icon name="search-outline" color={colors.muted} />
            <View className="flex-1">
              <TextField value={query} onChangeText={setQuery} placeholder={placeholder} />
            </View>
          </View>

          <ScrollView className="flex-1">
            {filteredOptions.map((option) => {
              const isSelected = selected.includes(option.id);
              return (
                <Pressable
                  key={option.id}
                  onPress={() => toggleOption(option.id)}
                  className="flex-row items-center gap-3 rounded-xl px-2 py-3"
                >
                  {option.leading}
                  <Text className="flex-1 text-card text-text">{option.label}</Text>
                  {isSelected ? <Icon name="checkmark-circle" color={colors.primary} /> : null}
                </Pressable>
              );
            })}
          </ScrollView>

          {selected.length > 0 ? (
            <Button label={t("filters.reset")} variant="ghost" onPress={() => onChange([])} />
          ) : null}
        </View>
      </Modal>
    </View>
  );
}
