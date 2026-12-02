import { Image, Pressable, Text, View } from "react-native";
import { Icon } from "../atoms/Icon";
import { colors } from "../../theme/colors";
import type { FilterChip } from "../../utils/hooks/useActiveFilterChips";

type FilterChipPillProps = {
  chip: FilterChip;
  onRemove: (key: string) => void;
};

/** Una pillola della riga filtri attivi: bandiera o loghi piattaforma sovrapposti al posto del solo testo. */
export function FilterChipPill({ chip, onRemove }: FilterChipPillProps) {
  return (
    <Pressable
      onPress={() => onRemove(chip.key)}
      className="flex-row items-center gap-1 rounded-full bg-surfaceAlt px-3 py-1 active:opacity-70"
    >
      {chip.logoUrls && chip.logoUrls.length > 0 && (
        <View className="flex-row">
          {chip.logoUrls.map((url, index) => (
            <Image
              key={url}
              source={{ uri: url }}
              className="h-5 w-5 rounded-full border border-background"
              style={index > 0 ? { marginLeft: -8 } : undefined}
            />
          ))}
        </View>
      )}
      {chip.flagEmoji && <Text className="text-caption">{chip.flagEmoji}</Text>}
      {chip.label.length > 0 && <Text className="text-caption font-medium text-text">{chip.label}</Text>}
      <Icon name="close-circle" size={16} color={colors.muted} />
    </Pressable>
  );
}
