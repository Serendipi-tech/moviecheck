import { Pressable, Text, type PressableProps } from "react-native";

type ButtonProps = PressableProps & {
  label: string;
  variant?: "primary" | "ghost" | "danger";
};

export function Button({ label, variant = "primary", disabled, ...pressableProps }: ButtonProps) {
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

  return (
    <Pressable
      {...pressableProps}
      disabled={disabled}
      className={`items-center rounded-xl px-4 py-3 ${background}`}
    >
      <Text className={`text-card font-semibold ${labelColor}`}>{label}</Text>
    </Pressable>
  );
}
