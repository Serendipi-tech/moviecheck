import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";

type IconProps = {
  name: keyof typeof Ionicons.glyphMap; // niente stringa libera: un nome sbagliato va rosso in tsc, non a runtime
  size?: number;
  color?: string;
};

export function Icon({ name, size = 20, color = colors.text }: IconProps) {
  return <Ionicons name={name} size={size} color={color} />;
}
