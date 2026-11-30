import { useLocalSearchParams } from "expo-router";
import { ListDetailScreen } from "../../../src/components/organisms/ListDetailScreen";

export default function ListDetail() {
  const { listId } = useLocalSearchParams<{ listId: string }>();

  return <ListDetailScreen listId={listId} />;
}
