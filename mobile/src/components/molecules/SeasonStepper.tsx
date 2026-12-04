import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { clampSeasons } from "../../utils/generic_function";
import { useDebouncedCallback } from "../../utils/hooks/useDebouncedCallback";

// Oltre questa pausa fra un tocco e il successivo, si considera "fermo": parte la POST.
const SAVE_DELAY_MS = 600;

type SeasonStepperProps = {
  watched: number;
  total: number;
  onChange: (seasons: number) => void;
};

/**
 * Stepper limitato a 0..total: TMDB può correggere il totale al ribasso.
 *
 * Il valore mostrato è locale, aggiornato a ogni tocco per restare reattivo;
 * `onChange` (la mutation vera) è ritardato — più tocchi ravvicinati si
 * accorpano in una sola richiesta invece di una per tocco.
 */
export function SeasonStepper({ watched, total, onChange }: SeasonStepperProps) {
  const { t } = useTranslation();
  const [localWatched, setLocalWatched] = useState(watched);
  const debouncedOnChange = useDebouncedCallback(onChange, SAVE_DELAY_MS);

  // Il valore esterno può cambiare senza passare da qui (altro dispositivo, refetch).
  useEffect(() => setLocalWatched(watched), [watched]);

  const current = clampSeasons(localWatched, total);
  const atMin = current <= 0;
  const atMax = current >= total;

  const handleChange = (next: number) => {
    setLocalWatched(next);
    debouncedOnChange(next);
  };

  return (
    <View className="flex-row items-center justify-between gap-3 rounded-lg bg-surface p-2">
      <Pressable
        onPress={() => handleChange(Math.max(0, current - 1))}
        disabled={atMin}
        className={`h-8 w-8 items-center justify-center rounded-full ${atMin ? "bg-disabled" : "bg-surfaceAlt active:opacity-70"}`}
      >
        <Text className={`text-card ${atMin ? "text-textDisabled" : "text-text"}`}>−</Text>
      </Pressable>

      <Text className="text-body text-text">
        {t("mediaDetail.seasonsProgress", { watched: current, total })}
      </Text>

      <Pressable
        onPress={() => handleChange(Math.min(total, current + 1))}
        disabled={atMax}
        className={`h-8 w-8 items-center justify-center rounded-full ${atMax ? "bg-disabled" : "bg-surfaceAlt active:opacity-70"}`}
      >
        <Text className={`text-card ${atMax ? "text-textDisabled" : "text-text"}`}>+</Text>
      </Pressable>
    </View>
  );
}
