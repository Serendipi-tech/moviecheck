import { router, useLocalSearchParams } from "expo-router";
import { FriendListDetailScreen } from "../../src/components/organisms/FriendListDetailScreen";
import type { MediaType } from "../../src/types/domain";

export default function FriendListDetail() {
  const { listId, name } = useLocalSearchParams<{ listId: string; name: string }>();

  return (
    <FriendListDetailScreen
      listId={listId}
      name={name}
      onSelectMedia={(tmdbId: number, mediaType: MediaType) =>
        router.push({ pathname: "/movie/[id]", params: { id: String(tmdbId), mediaType } })
      }
    />
  );
}
