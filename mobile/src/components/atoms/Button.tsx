import { Pressable, Text, type PressableProps } from "react-native";
import type { Ionicons } from "@expo/vector-icons";
import { Icon } from "./Icon";
import { colors } from "../../theme/colors";

type ButtonProps = PressableProps & {
  /** Opzionale: senza label il bottone mostra solo l'icona (serve `accessibilityLabel`). */
  label?: string;
  variant?: "primary" | "ghost" | "danger";
  icon?: keyof typeof Ionicons.glyphMap;
  /** In una riga di più bottoni, occupa lo spazio in parti uguali invece di restare largo quanto il testo. */
  expand?: boolean;
};

export function Button({
  label,
  variant = "primary",
  icon,
  disabled,
  expand = false,
  ...pressableProps
}: ButtonProps) {
  // La prop disabled veniva passata ma non cambiava nulla: durante il login
  // il bottone sembrava ancora premibile.
  const background = disabled
    ? "bg-disabled"
    : variant === "primary"
      ? "bg-primary"
      : variant === "danger"
        ? "bg-danger"
        : "border border-border";

  const labelColor = disabled ? "text-textDisabled" : variant === "ghost" ? "text-muted" : "text-text";
  const iconColor = disabled ? colors.textDisabled : variant === "ghost" ? colors.muted : colors.text;

  return (
    <Pressable
      {...pressableProps}
      disabled={disabled}
      accessibilityLabel={pressableProps.accessibilityLabel ?? label}
      className={`flex-row items-center justify-center gap-2 rounded-xl px-4 py-3 active:opacity-70 ${expand ? "flex-1" : ""} ${background}`}
    >
      {icon && <Icon name={icon} color={iconColor} />}
      {label && <Text className={`text-card font-semibold ${labelColor}`}>{label}</Text>}
    </Pressable>
  );
}
