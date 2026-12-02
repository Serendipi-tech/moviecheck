import { Pressable, Text } from "react-native";
import { Icon } from "../atoms/Icon";
import { colors } from "../../theme/colors";
import type { MediaSummary } from "../../types/domain";

type MediaPickRowProps = {
  media: MediaSummary;
  inList: boolean;
  onToggle: () => void;
};

/** Riga compatta (solo testo, niente poster): titolo + anno, spuntato se già nella lista corrente. */
export function MediaPickRow({ media, inList, onToggle }: MediaPickRowProps) {
  return (
    <Pressable onPress={onToggle} className="flex-row items-center gap-3 rounded-xl px-2 py-3 active:opacity-70">
      <Text className="flex-1 text-card text-text" numberOfLines={1}>
        {media.title}
        {media.releaseYear ? ` (${media.releaseYear})` : ""}
      </Text>
      <Icon
        name={inList ? "checkmark-circle" : "add-circle-outline"}
        color={inList ? colors.primary : colors.muted}
      />
    </Pressable>
  );
}
