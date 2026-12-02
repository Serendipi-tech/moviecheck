import { Image } from "react-native";

// Rapporto reale del file wordmark.png (800x520): tiene le proporzioni corrette
// qualunque sia la larghezza richiesta, senza deformare il logo.
const WORDMARK_ASPECT_RATIO = 800 / 520;

type LogoProps = {
  width?: number;
};

/** Wordmark dell'app (marchio + "moviecheck"), su sfondo trasparente: pensato per il tema scuro. */
export function Logo({ width = 180 }: LogoProps) {
  return (
    <Image
      source={require("../../../assets/wordmark.png")}
      style={{ width, height: width / WORDMARK_ASPECT_RATIO }}
      resizeMode="contain"
    />
  );
}
