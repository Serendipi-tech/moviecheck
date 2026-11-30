import { router } from "expo-router";
import { ListsScreen } from "../../../src/components/organisms/ListsScreen";

export default function Lists() {
  return <ListsScreen onSelectList={(listId) => router.push({ pathname: "/(tabs)/lists/[listId]", params: { listId } })} />;
}
