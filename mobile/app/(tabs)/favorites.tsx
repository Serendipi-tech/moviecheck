import { router } from "expo-router";
import { FavoritesScreen } from "../../src/components/organisms/FavoritesScreen";

export default function Favorites() {
  return (
    <FavoritesScreen
      onSelectMedia={(tmdbId, mediaType) =>
        router.push({ pathname: "/movie/[id]", params: { id: String(tmdbId), mediaType } })
      }
    />
  );
}
