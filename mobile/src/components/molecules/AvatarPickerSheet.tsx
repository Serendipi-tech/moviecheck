import { Pressable, Text, View } from "react-native";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomSheet } from "../atoms/BottomSheet";
import { Avatar } from "../atoms/Avatar";
import { Button } from "../atoms/Button";
import { Icon } from "../atoms/Icon";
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

type AvatarPickerSheetProps = {
  visible: boolean;
  onClose: () => void;
  currentAvatarId: AvatarId | null;
  onSelect: (avatarId: AvatarId) => void;
};

/**
 * Sheet con i 9 avatar: un tocco sceglie, resta aperta (come le altre sheet a
 * scelta — MultiSelectField, AddListMemberSheet — chiusa solo da "Chiudi" o
 * swipe). Chiudere da dentro il tocco su una riga di contenuto, mentre gorhom
 * sta ancora gestendo quel gesto, lasciava la sheet nello stato da cui non si
 * riapriva più al tocco successivo.
 */
export function AvatarPickerSheet({ visible, onClose, currentAvatarId, onSelect }: AvatarPickerSheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View className="flex-1 gap-4 bg-background px-screen pt-2" style={{ paddingBottom: insets.bottom + 16 }}>
        <View className="flex-row items-center justify-between">
          <Text className="text-screen font-bold text-text">{t("profile.chooseAvatar")}</Text>
          <Button label={t("common.close")} variant="ghost" onPress={onClose} />
        </View>

        <BottomSheetScrollView style={{ flex: 1 }}>
          <View className="flex-row flex-wrap gap-4 pb-2">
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
        </BottomSheetScrollView>
      </View>
    </BottomSheet>
  );
}
