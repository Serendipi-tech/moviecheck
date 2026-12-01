import { Text, View } from "react-native";
import { TextField } from "../atoms/TextField";

type RangeFieldProps = {
  label: string;
  min: number;
  max: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
};

/** Coppia di campi numerici min/max entro un intervallo: usata per durata e voto minimo. */
export function RangeField({ label, min, max, value, onChange }: RangeFieldProps) {
  const [from, to] = value;

  const clamp = (raw: string, fallback: number) => {
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return fallback;
    return Math.min(max, Math.max(min, parsed));
  };

  return (
    <View className="gap-1">
      <Text className="text-body font-medium text-muted">{label}</Text>
      <View className="flex-row items-center gap-2">
        <View className="flex-1">
          <TextField
            keyboardType="numeric"
            value={String(from)}
            onChangeText={(text) => onChange([clamp(text, from), to])}
          />
        </View>
        <Text className="text-body text-muted">–</Text>
        <View className="flex-1">
          <TextField
            keyboardType="numeric"
            value={String(to)}
            onChangeText={(text) => onChange([from, clamp(text, to)])}
          />
        </View>
      </View>
    </View>
  );
}
