import { Image, Text, View } from "react-native";

import { tmdbImageUrl, type PosterSize } from "../../utils/generic_function";

type PosterImageProps = {
  path: string | null;
  size?: PosterSize;
  className?: string;
  /**
   * Altezza in pixel invece che dedotta dalle proporzioni. Serve dentro una lista
   * virtualizzata: un'altezza derivata da `aspect-ratio` va ricalcolata dal motore
   * di layout a ogni riaggancio della cella, e quando non succede il poster
   * collassa a una striscia. Fuori da una lista `aspect-[2/3]` va benissimo.
   */
  height?: number;
};

/**
 * Poster TMDB, proporzioni 2:3. Se il path è null (TMDB non ha l'immagine
 * per tutti i titoli) mostra un riquadro neutro con un'icona, mai uno
 * spazio vuoto che farebbe collassare la griglia a due colonne.
 */
export function PosterImage({ path, size = "w342", className = "", height }: PosterImageProps) {
  const uri = tmdbImageUrl(path, size);
  const sizing = height === undefined ? "aspect-[2/3] w-full" : "w-full";
  const explicitHeight = height === undefined ? undefined : { height };

  if (!uri) {
    return (
      <View
        className={`${sizing} items-center justify-center rounded-lg bg-placeholder ${className}`}
        style={explicitHeight}
      >
        <Text className="text-section text-muted">🎬</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      className={`${sizing} rounded-lg ${className}`}
      style={explicitHeight}
      resizeMode="cover"
    />
  );
}
