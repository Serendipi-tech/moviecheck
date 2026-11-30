import { Text, View } from "react-native";

type RatingBadgeProps = {
  score: number | null;
  variant: "tmdb" | "mine";
};

/**
 * "tmdb" = voto pubblico (un decimale, stile neutro). "mine" = tua
 * valutazione (intero, colore primario): devono distinguersi a colpo
 * d'occhio, non solo per il numero mostrato.
 */
export function RatingBadge({ score, variant }: RatingBadgeProps) {
  if (score === null) return null;

  const isMine = variant === "mine";
  const label = isMine ? Math.round(score).toString() : score.toFixed(1);

  return (
    <View className={`rounded-full px-2 py-1 ${isMine ? "bg-primary" : "bg-surfaceAlt"}`}>
      <Text className={`text-caption font-medium ${isMine ? "text-text" : "text-muted"}`}>
        {label}
      </Text>
    </View>
  );
}
