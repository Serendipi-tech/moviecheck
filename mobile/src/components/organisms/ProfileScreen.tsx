import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Button } from "../atoms/Button";
import { useAuth } from "../../utils/hooks/useAuth";

export function ProfileScreen() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();

  return (
    <View className="flex-1 gap-4 bg-background p-6">
      <Text className="text-screen font-bold text-text">{t("profile.title")}</Text>
      <Text className="text-text">{user?.displayName ?? user?.email ?? "—"}</Text>
      <Button label={t("profile.logout")} variant="ghost" onPress={logout} />
    </View>
  );
}
