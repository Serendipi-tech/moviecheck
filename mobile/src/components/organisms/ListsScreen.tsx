import { useState } from "react";
import { FlatList, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Button } from "../atoms/Button";
import { TextField } from "../atoms/TextField";
import { useLists } from "../../utils/hooks/useLists";

export function ListsScreen() {
  const { t } = useTranslation();
  const { lists, loading, createList, deleteList } = useLists();
  const [newListName, setNewListName] = useState("");

  const handleCreate = async () => {
    if (!newListName.trim()) return;
    await createList(newListName.trim());
    setNewListName("");
  };

  return (
    <View className="flex-1 gap-4 bg-background p-4">
      <Text className="text-screen font-bold text-text">{t("lists.title")}</Text>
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
          <View className="flex-row items-center justify-between rounded-xl bg-surface p-3">
            <Text className="text-text">
              {item.name} · {item.itemCount}
            </Text>
            <Text className="text-primary" onPress={() => deleteList(item.id)}>
              {t("lists.delete")}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text className="text-muted">{loading ? t("common.loading") : t("lists.empty")}</Text>
        }
      />
    </View>
  );
}
