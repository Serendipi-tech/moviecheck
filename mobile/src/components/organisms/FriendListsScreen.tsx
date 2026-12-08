import { FlatList, Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { router } from "expo-router";
import { Screen } from "../atoms/Screen";
import { Button } from "../atoms/Button";
import { useFriendLists } from "../../utils/hooks/useFriendLists";

type FriendListsScreenProps = {
  userId: string;
  username: string;
  onSelectList: (listId: string, name: string) => void;
};

/** Solo le liste pubbliche dell'amico: il backend filtra già amicizia e privacy. */
export function FriendListsScreen({ userId, username, onSelectList }: FriendListsScreenProps) {
  const { t } = useTranslation();
  const { lists, loading } = useFriendLists(userId);

  return (
    <Screen>
      <View className="flex-row items-center gap-2 px-screen pb-2 pt-2">
        <Button icon="chevron-back" variant="ghost" accessibilityLabel={t("common.back")} onPress={() => router.back()} />
        <Text className="text-screen font-bold text-text">{t("friendLists.title", { username })}</Text>
      </View>
      <View className="flex-1 px-screen">
        <FlatList
          data={lists}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ gap: 8 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => onSelectList(item.id, item.name)}
              className="flex-row items-center justify-between rounded-xl bg-surface p-3 active:opacity-80"
            >
              <Text className="text-text">
                {item.name} · {item.itemCount}
              </Text>
            </Pressable>
          )}
          ListEmptyComponent={
            <Text className="text-muted">{loading ? t("common.loading") : t("friendLists.empty")}</Text>
          }
        />
      </View>
    </Screen>
  );
}
