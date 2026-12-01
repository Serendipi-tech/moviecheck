import { View } from "react-native";
import { Icon } from "../atoms/Icon";
import { TextField } from "../atoms/TextField";
import { colors } from "../../theme/colors";

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
};

/** Barra di ricerca testuale libera: TextField esistente, affiancata dall'icona di ricerca. */
export function SearchBar({ value, onChangeText, placeholder }: SearchBarProps) {
  return (
    <View className="flex-row items-center gap-2">
      <Icon name="search-outline" color={colors.muted} />
      <View className="flex-1">
        <TextField value={value} onChangeText={onChangeText} placeholder={placeholder} />
      </View>
    </View>
  );
}
