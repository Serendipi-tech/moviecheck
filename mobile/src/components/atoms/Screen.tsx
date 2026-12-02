import type { ReactNode } from "react";
import { Image, Text, View } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

type ScreenProps = {
  children: ReactNode;
  /** Titolo della schermata: se c'è, lo rende con la stessa misura ovunque, sempre con margine laterale */
  title?: string;
  /** Di default protegge solo il bordo alto: in basso ci pensa la tab bar */
  edges?: readonly Edge[];
};

/**
 * Contenitore di ogni schermata. Esiste per tre motivi, tutti riscontrati:
 * la safe area non era applicata da nessuna parte (su un telefono col notch
 * il titolo finiva sotto la barra di stato), lo sfondo veniva ridichiarato
 * in ogni file, e il margine laterale variava fra p-3, p-4 e p-6.
 */
export function Screen({ children, title, edges = ["top"] }: ScreenProps) {
  return (
    <SafeAreaView edges={edges} className="flex-1 bg-background">
      {title ? (
        <View className="flex-row items-center gap-2 px-screen pb-4 pt-2">
          {/* icon.png ha lo sfondo #0B0B10 pieno, identico a bg-background: niente bordo visibile */}
          <Image source={require("../../../assets/icon.png")} style={{ width: 28, height: 28, borderRadius: 7 }} />
          <Text className="text-screen font-bold text-text">{title}</Text>
        </View>
      ) : null}
      {children}
    </SafeAreaView>
  );
}
