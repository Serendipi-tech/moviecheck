import { useLocalSearchParams } from "expo-router";
import { MediaDetailScreen } from "../../src/components/organisms/MediaDetailScreen";
import type { MediaType } from "../../src/types/domain";

export default function MediaDetail() {
  const { id, mediaType } = useLocalSearchParams<{ id: string; mediaType: MediaType }>();

  return <MediaDetailScreen tmdbId={Number(id)} mediaType={mediaType ?? "MOVIE"} />;
}
