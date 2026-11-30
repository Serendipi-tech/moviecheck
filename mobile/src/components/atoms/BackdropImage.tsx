import { Image, View } from "react-native";

import { tmdbImageUrl, type BackdropSize } from "../../utils/generic_function";

type BackdropImageProps = {
  path: string | null;
  size?: BackdropSize;
};

/**
 * Backdrop TMDB, proporzioni 16:9, per l'header del dettaglio. Se il path
 * è null mostra un riquadro neutro: come per il poster, mai uno spazio vuoto.
 */
export function BackdropImage({ path, size = "w780" }: BackdropImageProps) {
  const uri = tmdbImageUrl(path, size);

  if (!uri) {
    return <View className="aspect-[16/9] w-full bg-placeholder" />;
  }

  return <Image source={{ uri }} className="aspect-[16/9] w-full" resizeMode="cover" />;
}
