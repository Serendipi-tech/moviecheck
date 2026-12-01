import { Tabs } from "expo-router";
import { useTranslation } from "react-i18next";
import { Icon } from "../../src/components/atoms/Icon";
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
      <Tabs.Screen
        name="discover"
        options={{
          title: t("tabs.discover"),
          // tabBarIcon passa ColorValue (tipo di react-navigation): qui è sempre
          // una delle stringhe hex di colors.ts, passate sopra come tint attivo/inattivo.
          tabBarIcon: ({ color, focused }) => (
            <Icon name={focused ? "compass" : "compass-outline"} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: t("tabs.favorites"),
          tabBarIcon: ({ color, focused }) => (
            <Icon name={focused ? "heart" : "heart-outline"} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="lists"
        options={{
          title: t("tabs.lists"),
          tabBarIcon: ({ color, focused }) => (
            <Icon name={focused ? "bookmark" : "bookmark-outline"} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="friends"
        options={{
          title: t("tabs.friends"),
          tabBarIcon: ({ color, focused }) => (
            <Icon name={focused ? "people" : "people-outline"} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t("tabs.profile"),
          tabBarIcon: ({ color, focused }) => (
            <Icon name={focused ? "person" : "person-outline"} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}
