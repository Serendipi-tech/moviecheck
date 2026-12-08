import { router, useLocalSearchParams } from "expo-router";
import { FriendListsScreen } from "../../../src/components/organisms/FriendListsScreen";

export default function FriendLists() {
  const { userId, username } = useLocalSearchParams<{ userId: string; username: string }>();

  return (
    <FriendListsScreen
      userId={userId}
      username={username}
      onSelectList={(listId, name) => router.push({ pathname: "/friendList/[listId]", params: { listId, name } })}
    />
  );
}
