import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { TextField } from "../atoms/TextField";
import { Icon } from "../atoms/Icon";
import { colors } from "../../theme/colors";
import type { TextInputProps } from "react-native";

type FormFieldProps = TextInputProps & {
  label: string;
};

/** `secureTextEntry` guadagna un occhio per mostrare/nascondere: senza, un errore
 * di digitazione nella password resta invisibile finché non si invia il form. */
export function FormField({ label, secureTextEntry, ...inputProps }: FormFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <View className="gap-1">
      <Text className="text-body font-medium text-muted">{label}</Text>
      <View className="relative">
        <TextField
          {...inputProps}
          secureTextEntry={secureTextEntry ? !isVisible : undefined}
          style={secureTextEntry ? { paddingRight: 44 } : undefined}
        />
        {secureTextEntry ? (
          <Pressable
            onPress={() => setIsVisible((current) => !current)}
            hitSlop={8}
            className="absolute bottom-0 right-3 top-0 items-center justify-center"
          >
            <Icon name={isVisible ? "eye-off-outline" : "eye-outline"} size={20} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
