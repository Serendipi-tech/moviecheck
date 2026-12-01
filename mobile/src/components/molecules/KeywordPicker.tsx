import { Pressable, ScrollView, Text, View } from "react-native";
import { Icon } from "../atoms/Icon";
import { TextField } from "../atoms/TextField";
import { colors } from "../../theme/colors";
import type { Keyword } from "../../types/domain";

type KeywordPickerProps = {
  query: string;
  onQueryChange: (query: string) => void;
  results: Keyword[];
  onSelect: (keyword: Keyword) => void;
};

/** Ricerca parole chiave: stessa forma di PersonPicker, il debounce vive in useKeywordSearch. */
export function KeywordPicker({ query, onQueryChange, results, onSelect }: KeywordPickerProps) {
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
          {results.map((keyword) => (
            <Pressable key={keyword.id} onPress={() => onSelect(keyword)} className="px-3 py-2">
              <Text className="text-body text-text">{keyword.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}
