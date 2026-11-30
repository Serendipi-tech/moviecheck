import { router } from "expo-router";
import { DiscoverScreen } from "../../src/components/organisms/DiscoverScreen";

export default function Discover() {
  return (
    <DiscoverScreen
      onSelectMovie={(tmdbId, mediaType) =>
        router.push({ pathname: "/movie/[id]", params: { id: String(tmdbId), mediaType } })
      }
    />
  );
}
