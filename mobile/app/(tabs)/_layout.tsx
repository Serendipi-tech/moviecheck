import { Tabs } from "expo-router";
import { useTranslation } from "react-i18next";
import { colors } from "../../src/theme/colors";

export default function TabsLayout() {
  const { t } = useTranslation();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        // Senza questo il colore di default è quasi nero: su tema scuro le voci
        // inattive sparivano (misurato: rgba(28,28,30,.5) su sfondo #16161D)
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
      }}
    >
      <Tabs.Screen name="discover" options={{ title: t("tabs.discover") }} />
      <Tabs.Screen name="favorites" options={{ title: t("tabs.favorites") }} />
      <Tabs.Screen name="lists" options={{ title: t("tabs.lists") }} />
      <Tabs.Screen name="profile" options={{ title: t("tabs.profile") }} />
    </Tabs>
  );
}
