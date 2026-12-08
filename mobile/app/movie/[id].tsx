import { useLocalSearchParams } from "expo-router";
import { MediaDetailScreen } from "../../src/components/organisms/MediaDetailScreen";
import type { MediaType } from "../../src/types/domain";

export default function MediaDetail() {
  const { id, mediaType, navRefs, navIndex } = useLocalSearchParams<{
    id: string;
    mediaType: MediaType;
    navRefs?: string;
    navIndex?: string;
  }>();

  return (
    <MediaDetailScreen
      tmdbId={Number(id)}
      mediaType={mediaType ?? "MOVIE"}
      navRefs={navRefs}
      navIndex={navIndex ? Number(navIndex) : undefined}
    />
  );
}
