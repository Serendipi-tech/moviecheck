import { router, useLocalSearchParams } from "expo-router";
import { ListDetailScreen } from "../../../src/components/organisms/ListDetailScreen";
import type { MediaType } from "../../../src/types/domain";

export default function ListDetail() {
  const { listId } = useLocalSearchParams<{ listId: string }>();

  return (
    <ListDetailScreen
      listId={listId}
      onSelectMedia={(tmdbId: number, mediaType: MediaType) =>
        router.push({ pathname: "/movie/[id]", params: { id: String(tmdbId), mediaType } })
      }
    />
  );
}
