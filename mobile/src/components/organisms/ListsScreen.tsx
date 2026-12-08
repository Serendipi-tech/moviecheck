import { useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Button } from "../atoms/Button";
import { TextField } from "../atoms/TextField";
import { Screen } from "../atoms/Screen";
import { AvatarStack } from "../molecules/AvatarStack";
import { useLists } from "../../utils/hooks/useLists";

type ListsScreenProps = {
  onSelectList: (listId: string) => void;
};

export function ListsScreen({ onSelectList }: ListsScreenProps) {
  const { t } = useTranslation();
  const { lists, loading, createList, deleteList } = useLists();
  const [newListName, setNewListName] = useState("");

  const handleCreate = async () => {
    if (!newListName.trim()) return;
    await createList(newListName.trim());
    setNewListName("");
  };

  return (
    <Screen title={t("lists.title")}>
      <View className="flex-1 gap-4 px-screen">
        <View className="flex-row gap-2">
          <View className="flex-1">
            <TextField placeholder={t("lists.newListPlaceholder")} value={newListName} onChangeText={setNewListName} />
          </View>
          <Button label={t("lists.create")} onPress={handleCreate} />
        </View>
        <FlatList
          data={lists}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ gap: 8 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => onSelectList(item.id)}
              className="flex-row items-center justify-between rounded-xl bg-surface p-3 active:opacity-80"
            >
              <View className="gap-1">
                <Text className="text-text">
                  {item.name} · {item.itemCount}
                </Text>
                {item.members.length > 0 ? <AvatarStack users={item.members} size={20} /> : null}
              </View>
              {item.isOwner ? (
                <Text
                  className="text-primary"
                  // La riga intera naviga: qui serve bloccare la risalita del tocco,
                  // altrimenti "Elimina" aprirebbe anche il dettaglio della lista.
                  onPress={(event) => {
                    event.stopPropagation();
                    deleteList(item.id);
                  }}
                >
                  {t("lists.delete")}
                </Text>
              ) : (
                <Text className="text-muted">
                  {t("listMembers.sharedBy", { username: item.owner.username })}
                </Text>
              )}
            </Pressable>
          )}
          ListEmptyComponent={
            <Text className="text-muted">{loading ? t("common.loading") : t("lists.empty")}</Text>
          }
        />
      </View>
    </Screen>
  );
}
