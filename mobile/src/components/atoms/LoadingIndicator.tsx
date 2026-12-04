import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Logo } from "./Logo";
import { colors } from "../../theme/colors";

// Sotto questa soglia è un caricamento normale: aspettare in silenzio va bene.
const SLOW_HINT_DELAY_SECONDS = 4;

type LoadingIndicatorProps = {
  size?: "small" | "large";
};

/**
 * Spinner condiviso da ogni schermata che aspetta una risposta dal backend.
 * Oltre i 4s mostra anche un cronometro: il piano gratuito di Render riaddormenta
 * il server dopo ~15 minuti di inattività, e il primo risveglio può richiedere
 * fino a un minuto — senza nulla scritto, sembra solo bloccata, non "in corso".
 */
export function LoadingIndicator({ size = "small" }: LoadingIndicatorProps) {
  const { t } = useTranslation();
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setElapsedSeconds((current) => current + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <View className="items-center gap-4">
      <Logo width={220} />
      <ActivityIndicator size={size} color={colors.primary} />
      {elapsedSeconds >= SLOW_HINT_DELAY_SECONDS ? (
        <Text className="text-center text-caption text-muted">
          {t("common.slowLoadingHint", { seconds: elapsedSeconds })}
        </Text>
      ) : null}
    </View>
  );
}
