import { Text, View } from "react-native";

type RatingBadgeProps = {
  score: number | null;
};

export function RatingBadge({ score }: RatingBadgeProps) {
  if (score === null) return null;
  return (
    <View className="rounded-full bg-surfaceAlt px-2 py-1">
      <Text className="text-caption font-medium text-text">{score.toFixed(1)}</Text>
    </View>
  );
}
