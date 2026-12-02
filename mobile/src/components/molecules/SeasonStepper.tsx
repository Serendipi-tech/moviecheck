import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { clampSeasons } from "../../utils/generic_function";

type SeasonStepperProps = {
  watched: number;
  total: number;
  onChange: (seasons: number) => void;
};

/** Stepper limitato a 0..total: TMDB può correggere il totale al ribasso. */
export function SeasonStepper({ watched, total, onChange }: SeasonStepperProps) {
  const { t } = useTranslation();
  const current = clampSeasons(watched, total);
  const atMin = current <= 0;
  const atMax = current >= total;

  return (
    <View className="flex-row items-center justify-between gap-3 rounded-lg bg-surface p-2">
      <Pressable
        onPress={() => onChange(Math.max(0, current - 1))}
        disabled={atMin}
        className={`h-8 w-8 items-center justify-center rounded-full ${atMin ? "bg-disabled" : "bg-surfaceAlt active:opacity-70"}`}
      >
        <Text className={`text-card ${atMin ? "text-textDisabled" : "text-text"}`}>−</Text>
      </Pressable>

      <Text className="text-body text-text">
        {t("mediaDetail.seasonsProgress", { watched: current, total })}
      </Text>

      <Pressable
        onPress={() => onChange(Math.min(total, current + 1))}
        disabled={atMax}
        className={`h-8 w-8 items-center justify-center rounded-full ${atMax ? "bg-disabled" : "bg-surfaceAlt active:opacity-70"}`}
      >
        <Text className={`text-card ${atMax ? "text-textDisabled" : "text-text"}`}>+</Text>
      </Pressable>
    </View>
  );
}
