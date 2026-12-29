import { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { router } from "expo-router";
import { Screen } from "../atoms/Screen";
import { Button } from "../atoms/Button";
import { Avatar } from "../atoms/Avatar";
import { Icon } from "../atoms/Icon";
import { AvatarPickerSheet } from "../molecules/AvatarPickerSheet";
import { WatchProvidersPickerSheet } from "../molecules/WatchProvidersPickerSheet";
import { useAuth } from "../../utils/hooks/useAuth";
import { useWatchProviders } from "../../utils/hooks/useWatchProviders";
import { tmdbImageUrl } from "../../utils/generic_function";
import { colors } from "../../theme/colors";

// Oltre questa soglia i loghi uscirebbero dal bordo della card: il resto va in un "+N".
const MAX_PREFERRED_LOGOS = 6;

export function ProfileScreen() {
  const { t } = useTranslation();
  const { user, logout, setAvatar, setPreferredWatchProviders } = useAuth();
  const { watchProviders } = useWatchProviders("MOVIE");
  const [isAvatarSheetOpen, setIsAvatarSheetOpen] = useState(false);
  const [isPlatformsSheetOpen, setIsPlatformsSheetOpen] = useState(false);
  const initial = (user?.displayName ?? user?.username ?? "?").charAt(0).toUpperCase();
  const preferredIds = user?.preferredWatchProviderIds ?? [];
  const preferredCount = preferredIds.length;
  const preferredProviders = watchProviders.filter((provider) => preferredIds.includes(provider.id));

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

        {/* Precompilano il filtro piattaforma in Scopri: un default, non un vincolo —
            resta sempre modificabile o azzerabile per la singola ricerca. */}
        <View className="gap-2">
          <Text className="text-caption font-medium text-muted">{t("profile.preferredPlatforms")}</Text>
          {preferredProviders.length > 0 ? (
            <View className="flex-row items-center gap-1">
              {preferredProviders.slice(0, MAX_PREFERRED_LOGOS).map((provider) => (
                <Image
                  key={provider.id}
                  source={{ uri: tmdbImageUrl(provider.logoPath, "w45") ?? undefined }}
                  className="h-6 w-6 rounded"
                />
              ))}
              {preferredProviders.length > MAX_PREFERRED_LOGOS ? (
                <Text className="text-caption text-muted">+{preferredProviders.length - MAX_PREFERRED_LOGOS}</Text>
              ) : null}
            </View>
          ) : null}
          <Pressable
            onPress={() => setIsPlatformsSheetOpen(true)}
            className="flex-row items-center justify-between rounded-xl border border-border bg-surface px-4 py-3"
          >
            <Text className={`text-card ${preferredCount === 0 ? "text-muted" : "text-text"}`} numberOfLines={1}>
              {preferredCount === 0 ? t("filters.watchProviders") : t("filters.selectedCount", { count: preferredCount })}
            </Text>
            <Icon name="chevron-down" size={18} color={colors.muted} />
          </Pressable>
        </View>

        <Pressable
          onPress={() => router.push("/savedFilters")}
          className="flex-row items-center justify-between rounded-xl border border-border bg-surface px-4 py-3 active:opacity-70"
        >
          <Text className="text-card text-text">{t("filters.savedFilters")}</Text>
          <Icon name="chevron-forward" size={18} color={colors.muted} />
        </Pressable>

        <Button label={t("profile.logout")} variant="ghost" onPress={logout} />
      </View>

      <AvatarPickerSheet
        visible={isAvatarSheetOpen}
        onClose={() => setIsAvatarSheetOpen(false)}
        currentAvatarId={user?.avatarId ?? null}
        onSelect={setAvatar}
      />

      <WatchProvidersPickerSheet
        visible={isPlatformsSheetOpen}
        onClose={() => setIsPlatformsSheetOpen(false)}
        watchProviders={watchProviders}
        selected={user?.preferredWatchProviderIds ?? []}
        onChange={setPreferredWatchProviders}
      />
    </Screen>
  );
}
