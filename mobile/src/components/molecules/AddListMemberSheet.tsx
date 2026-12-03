import { Pressable, Text, View } from "react-native";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomSheet } from "../atoms/BottomSheet";
import { Icon } from "../atoms/Icon";
import { Button } from "../atoms/Button";
import { UserRow } from "./UserRow";
import { colors } from "../../theme/colors";
import { useFriends } from "../../utils/hooks/useFriends";
import { useListMembers } from "../../utils/hooks/useListMembers";

type AddListMemberSheetProps = {
  visible: boolean;
  onClose: () => void;
  listId: string;
};

/**
 * Invitare digitando un nome utente resta possibile (non tutti quelli da
 * invitare sono già amici), ma la via più comune — un amico già in elenco —
 * merita una sheet con la lista precaricata, non la tastiera.
 */
export function AddListMemberSheet({ visible, onClose, listId }: AddListMemberSheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { friends } = useFriends();
  const { members, addMember } = useListMembers(listId);

  const memberIds = new Set(members.map((member) => member.id));

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View className="flex-1 gap-4 bg-background px-screen pt-2" style={{ paddingBottom: insets.bottom + 16 }}>
        <View className="flex-row items-center justify-between">
          <Text className="text-screen font-bold text-text">{t("listMembers.addFromFriends")}</Text>
          <Button label={t("common.close")} variant="ghost" onPress={onClose} />
        </View>

        {friends.length === 0 ? (
          <Text className="text-body text-muted">{t("listMembers.addFromFriendsEmpty")}</Text>
        ) : (
          <BottomSheetScrollView style={{ flex: 1 }}>
            {friends.map((friend) => {
              const isMember = memberIds.has(friend.id);
              return (
                <Pressable
                  key={friend.id}
                  onPress={() => {
                    if (!isMember) addMember(friend.username);
                  }}
                  className="active:opacity-70"
                >
                  <UserRow
                    user={friend}
                    action={
                      <Icon
                        name={isMember ? "checkmark-circle" : "add-circle-outline"}
                        color={isMember ? colors.primary : colors.muted}
                      />
                    }
                  />
                </Pressable>
              );
            })}
          </BottomSheetScrollView>
        )}
      </View>
    </BottomSheet>
  );
}
