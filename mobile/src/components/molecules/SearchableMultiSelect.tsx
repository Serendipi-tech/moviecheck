import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Icon } from "../atoms/Icon";
import { TextField } from "../atoms/TextField";
import { colors } from "../../theme/colors";

type Option = { id: string | number; label: string };

type SearchableMultiSelectProps = {
  options: Option[];
  selected: (string | number)[];
  onChange: (selected: (string | number)[]) => void;
  placeholder: string;
};

/** Selezione multipla con filtro testuale: generica, usata per piattaforme/paesi/lingue/generi. */
export function SearchableMultiSelect({ options, selected, onChange, placeholder }: SearchableMultiSelectProps) {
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

  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-2">
        <Icon name="search-outline" color={colors.muted} />
        <View className="flex-1">
          <TextField value={query} onChangeText={setQuery} placeholder={placeholder} />
        </View>
      </View>
      <ScrollView className="max-h-48">
        <View className="flex-row flex-wrap gap-2">
          {filteredOptions.map((option) => {
            const isSelected = selected.includes(option.id);
            return (
              <Pressable
                key={option.id}
                onPress={() => toggleOption(option.id)}
                className={`rounded-full px-3 py-1 ${isSelected ? "bg-primary" : "bg-surfaceAlt"}`}
              >
                <Text className={`text-caption font-medium ${isSelected ? "text-text" : "text-muted"}`}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
