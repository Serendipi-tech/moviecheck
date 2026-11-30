import { Pressable, Text, type PressableProps } from "react-native";

type ButtonProps = PressableProps & {
  label: string;
  variant?: "primary" | "ghost";
};

export function Button({ label, variant = "primary", ...pressableProps }: ButtonProps) {
  const isPrimary = variant === "primary";
  return (
    <Pressable
      {...pressableProps}
      className={
        isPrimary
          ? "items-center rounded-xl bg-primary px-4 py-3"
          : "items-center rounded-xl border border-border px-4 py-3"
      }
    >
      <Text className={isPrimary ? "font-semibold text-text" : "font-semibold text-muted"}>
        {label}
      </Text>
    </Pressable>
  );
}
