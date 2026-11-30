import { useLocalSearchParams } from "expo-router";
import { MovieDetailScreen } from "../../src/components/organisms/MovieDetailScreen";
import type { MediaType } from "../../src/types/domain";

export default function MovieDetail() {
  const { id, mediaType } = useLocalSearchParams<{ id: string; mediaType: MediaType }>();

  return <MovieDetailScreen tmdbId={Number(id)} mediaType={mediaType ?? "MOVIE"} />;
}
