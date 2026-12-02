import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomSheet } from "../atoms/BottomSheet";
import { Icon } from "../atoms/Icon";
import { Button } from "../atoms/Button";
import { TextField } from "../atoms/TextField";
import { colors } from "../../theme/colors";
import { useAddToList } from "../../utils/hooks/useAddToList";
import type { MediaType } from "../../types/domain";

type AddToListSheetProps = {
  visible: boolean;
  onClose: () => void;
  tmdbId: number;
  mediaType: MediaType;
};

/**
 * Sheet montata dentro ogni card della griglia: senza il montaggio ritardato
 * della query (non del montaggio della sheet, già risolto dentro BottomSheet.tsx),
 * ogni card in vista terrebbe comunque attiva una query useAddToList, decine
 * insieme nella stessa griglia. Prima del primo tocco non parte nessuna query.
 */
export function AddToListSheet({ visible, onClose, tmdbId, mediaType }: AddToListSheetProps) {
  const [hasOpened, setHasOpened] = useState(false);

  useEffect(() => {
    if (visible) setHasOpened(true);
  }, [visible]);

  if (!hasOpened) return null;

  return <AddToListSheetContent visible={visible} onClose={onClose} tmdbId={tmdbId} mediaType={mediaType} />;
}

function AddToListSheetContent({ visible, onClose, tmdbId, mediaType }: AddToListSheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { lists, loading, toggleList, createListAndAdd } = useAddToList(tmdbId, mediaType);
  const [newListName, setNewListName] = useState("");

  const handleCreate = async () => {
    if (!newListName.trim()) return;
    await createListAndAdd(newListName.trim());
    setNewListName("");
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View className="flex-1 gap-4 bg-background px-screen pt-2" style={{ paddingBottom: insets.bottom + 16 }}>
        <View className="flex-row items-center justify-between">
          <Text className="text-screen font-bold text-text">{t("lists.addToList.title")}</Text>
          <Button label={t("common.close")} variant="ghost" onPress={onClose} />
        </View>

        <View className="flex-row items-center gap-2">
          <View className="flex-1">
            <TextField
              placeholder={t("lists.newListPlaceholder")}
              value={newListName}
              onChangeText={setNewListName}
            />
          </View>
          <Button label={t("lists.create")} onPress={handleCreate} />
        </View>

        {!loading && lists.length === 0 ? (
          <Text className="text-body text-muted">{t("lists.addToList.empty")}</Text>
        ) : (
          <BottomSheetScrollView style={{ flex: 1 }}>
            {lists.map((list) => (
              <Pressable
                key={list.id}
                onPress={() => toggleList(list.id, list.containsItem)}
                className="flex-row items-center gap-3 rounded-xl px-2 py-3 active:opacity-70"
              >
                <Text className="flex-1 text-card text-text" numberOfLines={1}>
                  {list.name}
                </Text>
                <Text className="text-caption text-muted">
                  {t("lists.itemCount", { count: list.itemCount })}
                </Text>
                <Icon
                  name={list.containsItem ? "checkmark-circle" : "ellipse-outline"}
                  color={list.containsItem ? colors.primary : colors.muted}
                />
              </Pressable>
            ))}
          </BottomSheetScrollView>
        )}
      </View>
    </BottomSheet>
  );
}
