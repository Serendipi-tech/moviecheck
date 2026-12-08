import { router } from "expo-router";
import { DiscoverScreen } from "../../src/components/organisms/DiscoverScreen";

export default function Discover() {
  return (
    <DiscoverScreen
      onSelectMedia={(params) => router.push({ pathname: "/movie/[id]", params })}
    />
  );
}
