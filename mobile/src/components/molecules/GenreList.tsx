import { View } from "react-native";
import { GenreTag } from "../atoms/GenreTag";

type GenreListProps = {
  genres: string[];
};

/** Riga orizzontale di tag genere, per il dettaglio. */
export function GenreList({ genres }: GenreListProps) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {genres.map((genre) => (
        <GenreTag key={genre} label={genre} />
      ))}
    </View>
  );
}
