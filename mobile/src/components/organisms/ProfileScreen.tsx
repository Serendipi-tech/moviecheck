import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Screen } from "../atoms/Screen";
import { Button } from "../atoms/Button";
import { Avatar } from "../atoms/Avatar";
import { Icon } from "../atoms/Icon";
import { AvatarPickerSheet } from "../molecules/AvatarPickerSheet";
import { useAuth } from "../../utils/hooks/useAuth";
import { colors } from "../../theme/colors";

export function ProfileScreen() {
  const { t } = useTranslation();
  const { user, logout, setAvatar } = useAuth();
  const [isAvatarSheetOpen, setIsAvatarSheetOpen] = useState(false);
  const initial = (user?.displayName ?? user?.username ?? "?").charAt(0).toUpperCase();

  return (
    <Screen title={t("profile.title")}>
      <View className="gap-6 px-screen">
        <View className="flex-row items-center gap-4">
          <Pressable onPress={() => setIsAvatarSheetOpen(true)} className="active:opacity-70">
            <Avatar avatarId={user?.avatarId ?? null} fallbackInitial={initial} size={64} />
            <View className="absolute -bottom-1 -right-1 h-6 w-6 items-center justify-center rounded-full bg-primary">
              <Icon name="pencil" size={13} color={colors.text} />
            </View>
          </Pressable>
          <View className="gap-1">
            <Text className="text-section font-semibold text-text">
              {user?.displayName ?? t("common.notAvailable")}
            </Text>
            <Text className="text-body text-muted">{user?.email ?? t("common.notAvailable")}</Text>
          </View>
        </View>

        <Button label={t("profile.logout")} variant="ghost" onPress={logout} />
      </View>

      <AvatarPickerSheet
        visible={isAvatarSheetOpen}
        onClose={() => setIsAvatarSheetOpen(false)}
        currentAvatarId={user?.avatarId ?? null}
        onSelect={setAvatar}
      />
    </Screen>
  );
}
