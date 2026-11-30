import { TextInput, type TextInputProps } from "react-native";
import { colors } from "../../theme/colors";

export function TextField(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={colors.muted}
      className="rounded-xl border border-border bg-surface px-4 py-3 text-text"
      {...props}
    />
  );
}
