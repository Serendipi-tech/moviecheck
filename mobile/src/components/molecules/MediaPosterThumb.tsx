import { Pressable, Text } from "react-native";
import { PosterImage } from "../atoms/PosterImage";
import type { MediaSummary } from "../../types/domain";

type MediaPosterThumbProps = {
  media: MediaSummary;
  onPress: () => void;
};

/** Solo poster + titolo: per lo scroll orizzontale compatto (titoli simili). */
export function MediaPosterThumb({ media, onPress }: MediaPosterThumbProps) {
  return (
    <Pressable onPress={onPress} className="w-24 gap-1">
      <PosterImage path={media.posterPath} size="w154" className="w-full rounded-lg" />
      <Text className="text-caption text-text" numberOfLines={2}>
        {media.title}
      </Text>
    </Pressable>
  );
}
