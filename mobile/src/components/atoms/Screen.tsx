import type { ReactNode } from "react";
import { Text } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

type ScreenProps = {
  children: ReactNode;
  /** Titolo della schermata: se c'è, lo rende con la stessa misura ovunque */
  title?: string;
  /** Toglie il margine laterale, per griglie e liste a tutta larghezza */
  flush?: boolean;
  /** Di default protegge solo il bordo alto: in basso ci pensa la tab bar */
  edges?: readonly Edge[];
};

/**
 * Contenitore di ogni schermata. Esiste per tre motivi, tutti riscontrati:
 * la safe area non era applicata da nessuna parte (su un telefono col notch
 * il titolo finiva sotto la barra di stato), lo sfondo veniva ridichiarato
 * in ogni file, e il margine laterale variava fra p-3, p-4 e p-6.
 */
export function Screen({ children, title, flush = false, edges = ["top"] }: ScreenProps) {
  return (
    <SafeAreaView edges={edges} className="flex-1 bg-background">
      {title ? (
        <Text className={`pb-4 pt-2 text-screen font-bold text-text ${flush ? "px-screen" : ""}`}>
          {title}
        </Text>
      ) : null}
      {children}
    </SafeAreaView>
  );
}
