import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Animated, { SlideInDown, SlideOutDown } from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../atoms/Button";
import { TextField } from "../atoms/TextField";
import { Icon } from "../atoms/Icon";
import { UserRow } from "./UserRow";
import { colors } from "../../theme/colors";
import { useFriends } from "../../utils/hooks/useFriends";
import { useListMembers } from "../../utils/hooks/useListMembers";

type ListMembersModalProps = {
  visible: boolean;
  onClose: () => void;
  listId: string;
};

/**
 * Pagina a tutto schermo, non una BottomSheet: stesso motivo di AvatarPickerSheet —
 * una sheet gorhom non si riapre più dopo la prima chiusura quando una selezione
 * al suo interno fa partire una mutation (qui, ogni add/remove membro).
 * Unisce in un solo posto le tre vie per gestire i membri, prima sparse fra la
 * schermata e una sheet separata: invito per username, amici già pronti, rimozione.
 */
export function ListMembersModal({ visible, onClose, listId }: ListMembersModalProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { friends } = useFriends();
  const { members, addMember, removeMember } = useListMembers(listId);
  const [username, setUsername] = useState("");

  if (!visible) return null;

  const memberIds = new Set(members.map((member) => member.id));
  const availableFriends = friends.filter((friend) => !memberIds.has(friend.id));

  const handleAddUsername = async () => {
    if (!username.trim()) return;
    await addMember(username.trim());
    setUsername("");
  };

  return (
    <Animated.View
      entering={SlideInDown.duration(220)}
      exiting={SlideOutDown.duration(180)}
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, backgroundColor: colors.background }}
    >
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <View className="flex-row items-center justify-between px-screen pb-2 pt-2">
          <Text className="text-screen font-bold text-text">{t("listMembers.title")}</Text>
          <Button label={t("common.close")} variant="ghost" onPress={onClose} />
        </View>

        <ScrollView contentContainerStyle={{ gap: 16, paddingBottom: insets.bottom + 16 }} className="px-screen">
          <View className="gap-2">
            {members.length === 0 ? (
              <Text className="text-body text-muted">{t("listMembers.empty")}</Text>
            ) : (
              members.map((member) => (
                <UserRow
                  key={member.id}
                  user={member}
                  action={
                    <Pressable onPress={() => removeMember(member.id)} hitSlop={8} accessibilityLabel={t("listMembers.remove")}>
                      <Icon name="close-circle-outline" color={colors.muted} />
                    </Pressable>
                  }
                />
              ))
            )}
          </View>

          <View className="flex-row gap-2">
            <View className="flex-1">
              <TextField placeholder={t("listMembers.addPlaceholder")} value={username} onChangeText={setUsername} />
            </View>
            <Button label={t("listMembers.add")} onPress={handleAddUsername} />
          </View>

          <View className="gap-2">
            <Text className="text-section font-semibold text-text">{t("listMembers.addFromFriends")}</Text>
            {availableFriends.length === 0 ? (
              <Text className="text-body text-muted">{t("listMembers.addFromFriendsEmpty")}</Text>
            ) : (
              availableFriends.map((friend) => (
                <Pressable key={friend.id} onPress={() => addMember(friend.username)} className="active:opacity-70">
                  <UserRow user={friend} action={<Icon name="add-circle-outline" color={colors.muted} />} />
                </Pressable>
              ))
            )}
          </View>
        </ScrollView>
      </View>
    </Animated.View>
  );
}
