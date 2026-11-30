import { Image, Text, View } from "react-native";

import { tmdbImageUrl, type PosterSize } from "../../utils/generic_function";

type PosterImageProps = {
  path: string | null;
  size?: PosterSize;
  className?: string;
};

/**
 * Poster TMDB, proporzioni 2:3. Se il path è null (TMDB non ha l'immagine
 * per tutti i titoli) mostra un riquadro neutro con un'icona, mai uno
 * spazio vuoto che farebbe collassare la griglia a due colonne.
 */
export function PosterImage({ path, size = "w342", className = "" }: PosterImageProps) {
  const uri = tmdbImageUrl(path, size);

  if (!uri) {
    return (
      <View className={`aspect-[2/3] w-full items-center justify-center rounded-lg bg-placeholder ${className}`}>
        <Text className="text-section text-muted">🎬</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      className={`aspect-[2/3] w-full rounded-lg ${className}`}
      resizeMode="cover"
    />
  );
}
