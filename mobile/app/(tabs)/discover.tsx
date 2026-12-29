import { router, useLocalSearchParams } from "expo-router";
import { DiscoverScreen } from "../../src/components/organisms/DiscoverScreen";

export default function Discover() {
  const { applyFilter } = useLocalSearchParams<{ applyFilter?: string }>();

  return (
    <DiscoverScreen
      onSelectMedia={(params) => router.push({ pathname: "/movie/[id]", params })}
      applyFilterParam={applyFilter}
    />
  );
}
