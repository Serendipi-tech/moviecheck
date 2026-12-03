import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Screen } from "../atoms/Screen";
import { Button } from "../atoms/Button";
import { Avatar } from "../atoms/Avatar";
import { Icon } from "../atoms/Icon";
import { useAuth } from "../../utils/hooks/useAuth";
import { colors } from "../../theme/colors";
import type { AvatarId } from "../../types/domain";

// I 9 avatar precaricati nell'app: nessun upload, solo questi id fissi (vedi backend AvatarId).
const AVATAR_IDS: AvatarId[] = [
  "CIAK",
  "POPCORN",
  "CINEPRESA",
  "TESCHIO",
  "CORONA",
  "ASTRONAUTA",
  "ROBOT",
  "GATTO_NERO",
  "GUFO",
];

export function ProfileScreen() {
  const { t } = useTranslation();
  const { user, logout, setAvatar } = useAuth();
  const initial = (user?.displayName ?? user?.username ?? "?").charAt(0).toUpperCase();

  return (
    <Screen title={t("profile.title")}>
      <View className="gap-6 px-screen">
        <View className="flex-row items-center gap-4">
          <Avatar avatarId={user?.avatarId ?? null} fallbackInitial={initial} size={64} />
          <View className="gap-1">
            <Text className="text-section font-semibold text-text">
              {user?.displayName ?? t("common.notAvailable")}
            </Text>
            <Text className="text-body text-muted">{user?.email ?? t("common.notAvailable")}</Text>
          </View>
        </View>

        <View className="gap-2">
          <Text className="text-caption font-medium text-muted">{t("profile.chooseAvatar")}</Text>
          <View className="flex-row flex-wrap gap-3">
            {AVATAR_IDS.map((avatarId) => {
              const isSelected = user?.avatarId === avatarId;
              return (
                <Pressable
                  key={avatarId}
                  onPress={() => setAvatar(avatarId)}
                  className="active:opacity-70"
                  style={isSelected ? { borderWidth: 2, borderColor: colors.primary, borderRadius: 32 } : undefined}
                >
                  <Avatar avatarId={avatarId} fallbackInitial="" size={56} />
                  {isSelected ? (
                    <View className="absolute -bottom-1 -right-1 rounded-full bg-background">
                      <Icon name="checkmark-circle" size={18} color={colors.primary} />
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        <Button label={t("profile.logout")} variant="ghost" onPress={logout} />
      </View>
    </Screen>
  );
}
