import { Pressable, ScrollView, Text, View } from "react-native";
import { Icon } from "../atoms/Icon";
import { TextField } from "../atoms/TextField";
import { colors } from "../../theme/colors";
import type { Person } from "../../types/domain";

type PersonPickerProps = {
  query: string;
  onQueryChange: (query: string) => void;
  results: Person[];
  onSelect: (person: Person) => void;
};

/** Ricerca persone (attore/regista): il debounce vive in usePersonSearch, non qui. */
export function PersonPicker({ query, onQueryChange, results, onSelect }: PersonPickerProps) {
  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-2">
        <Icon name="search-outline" color={colors.muted} />
        <View className="flex-1">
          <TextField value={query} onChangeText={onQueryChange} />
        </View>
      </View>
      {results.length > 0 ? (
        <ScrollView className="max-h-40" keyboardShouldPersistTaps="handled">
          {results.map((person) => (
            <Pressable key={person.id} onPress={() => onSelect(person)} className="px-3 py-2">
              <Text className="text-body text-text">{person.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}
