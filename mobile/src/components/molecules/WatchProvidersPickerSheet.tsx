import { useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import Animated, { SlideInDown, SlideOutDown } from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../atoms/Button";
import { Icon } from "../atoms/Icon";
import { TextField } from "../atoms/TextField";
import { colors } from "../../theme/colors";
import { tmdbImageUrl } from "../../utils/generic_function";
import { COMMON_WATCH_PROVIDER_NAMES } from "../../utils/commonWatchProviders";
import type { WatchProvider } from "../../types/domain";

type WatchProvidersPickerSheetProps = {
  visible: boolean;
  onClose: () => void;
  watchProviders: WatchProvider[];
  selected: number[];
  onChange: (selected: number[]) => void;
};

/**
 * Pagina a tutto schermo, non una BottomSheet (atomo condiviso): selezionare una
 * piattaforma qui chiama subito setPreferredWatchProviders (profile.tsx), e una
 * mutation che aggiorna la cache mentre la BottomSheetModal di gorhom è aperta
 * lasciava la sheet nello stesso stato "non si riapre più" già visto per
 * l'avatar — stesso fix, stesso motivo. MultiSelectField (usato nei filtri di
 * Scopri) non ha questo problema: lì onChange aggiorna solo stato locale, mai
 * una mutation, quindi resta una BottomSheet vera.
 */
export function WatchProvidersPickerSheet({
  visible,
  onClose,
  watchProviders,
  selected,
  onChange,
}: WatchProvidersPickerSheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");

  if (!visible) return null;

  const normalizedQuery = query.trim().toLowerCase();
  const filtered =
    normalizedQuery.length === 0
      ? watchProviders
      : watchProviders.filter((provider) => provider.name.toLowerCase().includes(normalizedQuery));

  const commonProviders = COMMON_WATCH_PROVIDER_NAMES.map((name) =>
    filtered.find((provider) => provider.name === name),
  ).filter((provider): provider is WatchProvider => Boolean(provider));
  const commonIdSet = new Set(commonProviders.map((provider) => provider.id));
  const restProviders = filtered.filter((provider) => !commonIdSet.has(provider.id));

  const toggleProvider = (id: number) => {
    onChange(selected.includes(id) ? selected.filter((value) => value !== id) : [...selected, id]);
  };

  const renderProvider = (provider: WatchProvider) => {
    const isSelected = selected.includes(provider.id);
    return (
      <Pressable
        key={provider.id}
        onPress={() => toggleProvider(provider.id)}
        className="flex-row items-center gap-3 rounded-xl px-2 py-3 active:opacity-70"
      >
        <Image source={{ uri: tmdbImageUrl(provider.logoPath, "w45") ?? undefined }} className="h-6 w-6 rounded" />
        <Text className="flex-1 text-card text-text">{provider.name}</Text>
        {isSelected ? <Icon name="checkmark-circle" color={colors.primary} /> : null}
      </Pressable>
    );
  };

  return (
    <Animated.View
      entering={SlideInDown.duration(220)}
      exiting={SlideOutDown.duration(180)}
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, backgroundColor: colors.background }}
    >
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <View className="flex-row items-center justify-between px-screen pb-3 pt-2">
          <Text className="text-screen font-bold text-text">{t("profile.preferredPlatforms")}</Text>
          <Button label={t("common.close")} variant="ghost" onPress={onClose} />
        </View>

        <View className="flex-row items-center gap-2 px-screen pb-2">
          <Icon name="search-outline" color={colors.muted} />
          <View className="flex-1">
            <TextField value={query} onChangeText={setQuery} placeholder={t("filters.watchProviders")} />
          </View>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}>
          <View className="px-screen">
            {commonProviders.length > 0 ? (
              <>
                <Text className="px-2 pb-1 pt-2 text-caption font-semibold text-muted">
                  {t("filters.commonOptions")}
                </Text>
                {commonProviders.map(renderProvider)}
                <View className="my-2 h-px bg-border" />
              </>
            ) : null}
            {restProviders.map(renderProvider)}
          </View>
        </ScrollView>
      </View>
    </Animated.View>
  );
}
