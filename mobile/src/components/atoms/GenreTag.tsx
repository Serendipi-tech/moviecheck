import { Text, View } from "react-native";

type GenreTagProps = {
  label: string;
};

/** Pillola col nome di un genere. */
export function GenreTag({ label }: GenreTagProps) {
  return (
    <View className="rounded-full bg-surfaceAlt px-3 py-1">
      <Text className="text-caption font-medium text-muted">{label}</Text>
    </View>
  );
}
