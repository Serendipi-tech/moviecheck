import { Text, View } from "react-native";
import { TextField } from "../atoms/TextField";
import type { TextInputProps } from "react-native";

type FormFieldProps = TextInputProps & {
  label: string;
};

export function FormField({ label, ...inputProps }: FormFieldProps) {
  return (
    <View className="gap-1">
      <Text className="text-body font-medium text-muted">{label}</Text>
      <TextField {...inputProps} />
    </View>
  );
}
