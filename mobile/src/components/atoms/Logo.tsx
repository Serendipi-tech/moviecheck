import { Image } from "react-native";

type LogoProps = {
  size?: number;
};

/** Icona dell'app: stesso file usato per l'icona nativa, qui mostrato dentro l'interfaccia (login/signup). */
export function Logo({ size = 72 }: LogoProps) {
  return (
    <Image
      source={require("../../../assets/icon.png")}
      style={{ width: size, height: size, borderRadius: size * 0.22 }}
    />
  );
}
