import { router, useLocalSearchParams } from "expo-router";
import { FriendListDetailScreen } from "../../src/components/organisms/FriendListDetailScreen";

export default function FriendListDetail() {
  const { listId, name } = useLocalSearchParams<{ listId: string; name: string }>();

  return (
    <FriendListDetailScreen
      listId={listId}
      name={name}
      onSelectMedia={(params) => router.push({ pathname: "/movie/[id]", params })}
    />
  );
}
