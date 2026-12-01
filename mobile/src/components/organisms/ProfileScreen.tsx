import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Screen } from "../atoms/Screen";
import { Button } from "../atoms/Button";
import { useAuth } from "../../utils/hooks/useAuth";

export function ProfileScreen() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();

  return (
    <Screen title={t("profile.title")}>
      <View className="gap-6 px-screen">
        <View className="gap-1">
          <Text className="text-section font-semibold text-text">
            {user?.displayName ?? t("common.notAvailable")}
          </Text>
          <Text className="text-body text-muted">{user?.email ?? t("common.notAvailable")}</Text>
        </View>
        <Button label={t("profile.logout")} variant="ghost" onPress={logout} />
      </View>
    </Screen>
  );
}
