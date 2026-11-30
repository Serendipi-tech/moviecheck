import { Text, View } from "react-native";

type WatchedMarkProps = {
  watched: boolean;
};

/**
 * Indicatore discreto (spunta), non un bottone: sulla card lo spazio è già
 * conteso. Per una serie "in corso" è comunque accesa — qui "visto" significa
 * "riga presente", non "completata" (il progresso preciso sta nel dettaglio).
 */
export function WatchedMark({ watched }: WatchedMarkProps) {
  if (!watched) return null;

  return (
    <View className="h-5 w-5 items-center justify-center rounded-full bg-surfaceAlt">
      <Text className="text-caption font-semibold text-primary">✓</Text>
    </View>
  );
}
