import "../src/theme/global.css";
import "../src/i18n";
import { ApolloProvider } from "@apollo/client/react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { apolloClient } from "../src/utils/apolloClient";
import { colors } from "../src/theme/colors";

export default function RootLayout() {
  return (
    <ApolloProvider client={apolloClient}>
      <SafeAreaProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          {/* Provider delle sheet trascinabili (Filtri, Aggiungi a lista...): serve una sola volta, in cima. */}
          <BottomSheetModalProvider>
            <StatusBar style="light" />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                // Su Android il default nativo è quasi impercettibile: esplicito per averlo uguale ovunque.
                animation: "slide_from_right",
              }}
            />
          </BottomSheetModalProvider>
        </GestureHandlerRootView>
      </SafeAreaProvider>
    </ApolloProvider>
  );
}
