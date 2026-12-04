import { Pressable, ScrollView, Text, View } from "react-native";
import Animated, { SlideInDown, SlideOutDown } from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "../atoms/Avatar";
import { Button } from "../atoms/Button";
import { Icon } from "../atoms/Icon";
import { colors } from "../../theme/colors";
import type { AvatarId } from "../../types/domain";

// Gli avatar precaricati nell'app: nessun upload, solo questi id fissi (vedi backend AvatarId).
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
  "FANTASMA",
  "STREGA",
  "ALIENO",
  "FARFALLA",
  "SOLE",
  "PALLONCINO",
];

type AvatarPickerSheetProps = {
  visible: boolean;
  onClose: () => void;
  currentAvatarId: AvatarId | null;
  onSelect: (avatarId: AvatarId) => void;
};

/**
 * Pagina a tutto schermo, non una BottomSheet: con la sheet (BottomSheetModal di
 * gorhom) non si riapriva più dopo la prima chiusura, su questo schermo e in
 * nessun altro modo trovato per risolverlo. Stesso pattern già usato per Filtri
 * per lo stesso identico motivo — qui niente gesture handler, niente lifecycle
 * di libreria da cui dipendere, solo un rendering condizionale.
 */
export function AvatarPickerSheet({ visible, onClose, currentAvatarId, onSelect }: AvatarPickerSheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  if (!visible) return null;

  return (
    <Animated.View
      entering={SlideInDown.duration(220)}
      exiting={SlideOutDown.duration(180)}
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, backgroundColor: colors.background }}
    >
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <View className="flex-row items-center justify-between px-screen pb-3 pt-2">
          <Text className="text-screen font-bold text-text">{t("profile.chooseAvatar")}</Text>
          <Button label={t("common.close")} variant="ghost" onPress={onClose} />
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}>
          <View className="flex-row flex-wrap gap-4 px-screen">
            {AVATAR_IDS.map((avatarId) => {
              const isSelected = currentAvatarId === avatarId;
              return (
                <Pressable
                  key={avatarId}
                  onPress={() => onSelect(avatarId)}
                  className="active:opacity-70"
                  style={isSelected ? { borderWidth: 2, borderColor: colors.primary, borderRadius: 32 } : undefined}
                >
                  <Avatar avatarId={avatarId} fallbackInitial="" size={64} />
                  {isSelected ? (
                    <View className="absolute -bottom-1 -right-1 rounded-full bg-background">
                      <Icon name="checkmark-circle" size={20} color={colors.primary} />
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </Animated.View>
  );
}
