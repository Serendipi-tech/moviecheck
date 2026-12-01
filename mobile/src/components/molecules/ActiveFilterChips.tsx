import { Pressable, Text, View } from "react-native";
import { Icon } from "../atoms/Icon";
import { colors } from "../../theme/colors";

type FilterChip = { key: string; label: string };

type ActiveFilterChipsProps = {
  chips: FilterChip[];
  onRemove: (key: string) => void;
};

/** Riga di pillole rimovibili: riceve chip già pronte da useActiveFilterChips, niente trasformazioni qui. */
export function ActiveFilterChips({ chips, onRemove }: ActiveFilterChipsProps) {
  if (chips.length === 0) return null;

  return (
    <View className="flex-row flex-wrap gap-2">
      {chips.map((chip) => (
        <Pressable
          key={chip.key}
          onPress={() => onRemove(chip.key)}
          className="flex-row items-center gap-1 rounded-full bg-surfaceAlt px-3 py-1"
        >
          <Text className="text-caption font-medium text-text">{chip.label}</Text>
          <Icon name="close-circle" size={16} color={colors.muted} />
        </Pressable>
      ))}
    </View>
  );
}
