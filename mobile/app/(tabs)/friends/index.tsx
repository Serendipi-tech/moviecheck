import { router } from "expo-router";
import { FriendsScreen } from "../../../src/components/organisms/FriendsScreen";

export default function Friends() {
  return (
    <FriendsScreen
      onSelectFriend={(userId, username) =>
        router.push({ pathname: "/(tabs)/friends/[userId]", params: { userId, username } })
      }
    />
  );
}
