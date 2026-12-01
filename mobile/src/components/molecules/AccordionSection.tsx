import { useState, type ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { Icon } from "../atoms/Icon";
import { colors } from "../../theme/colors";

type AccordionSectionProps = {
  title: string;
  children: ReactNode;
  initiallyOpen?: boolean;
};

/**
 * Sezione a scomparsa generica: nessuna logica specifica ai film, la riusano
 * cast, trama e titoli simili nel dettaglio.
 */
export function AccordionSection({ title, children, initiallyOpen = false }: AccordionSectionProps) {
  const [open, setOpen] = useState(initiallyOpen);

  return (
    <View className="gap-2">
      <Pressable
        onPress={() => setOpen((current) => !current)}
        className="flex-row items-center justify-between py-2"
      >
        <Text className="text-section font-semibold text-text">{title}</Text>
        <Icon name={open ? "chevron-down" : "chevron-forward"} color={colors.muted} />
      </Pressable>
      {open ? <View>{children}</View> : null}
    </View>
  );
}
