import { useState } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { router } from "expo-router";
import { Screen } from "../atoms/Screen";
import { Button } from "../atoms/Button";
import { TextField } from "../atoms/TextField";
import { UserRow } from "../molecules/UserRow";
import { MediaGrid } from "./MediaGrid";
import { useListMedia } from "../../utils/hooks/useListMedia";
import { useLists } from "../../utils/hooks/useLists";
import { useListMembers } from "../../utils/hooks/useListMembers";
import { useFavorites } from "../../utils/hooks/useFavorites";
import type { MediaType } from "../../types/domain";

type ListDetailScreenProps = {
  listId: string;
  onSelectMedia: (tmdbId: number, mediaType: MediaType) => void;
};

export function ListDetailScreen({ listId, onSelectMedia }: ListDetailScreenProps) {
  const { t } = useTranslation();
  const { items, loading, error } = useListMedia(listId);
  const { removeItemFromList } = useLists();
  const { isOwner, members, addMember, removeMember } = useListMembers(listId);
  const { toggleFavorite } = useFavorites();
  const [removeMode, setRemoveMode] = useState(false);
  const [newMemberUsername, setNewMemberUsername] = useState("");

  // In modalità rimozione il tocco su una card togliere il titolo dalla lista
  // invece di navigare al dettaglio: evita di aggiungere un pulsante per card
  // dentro MediaGrid, che è condiviso con Scopri e Preferiti.
  const handleSelectMedia = (tmdbId: number, mediaType: MediaType) => {
    if (removeMode) {
      removeItemFromList(listId, tmdbId, mediaType);
      return;
    }
    onSelectMedia(tmdbId, mediaType);
  };

  const emptyLabel = error ? t("listDetail.notFound") : t("listDetail.empty");

  const handleAddMember = async () => {
    if (!newMemberUsername.trim()) return;
    await addMember(newMemberUsername.trim());
    setNewMemberUsername("");
  };

  return (
    <Screen flush>
      <View className="flex-row items-center justify-between px-screen pb-2">
        <Button label={t("common.back")} variant="ghost" onPress={() => router.back()} />
        <Button
          label={t("listDetail.remove")}
          variant={removeMode ? "danger" : "ghost"}
          onPress={() => setRemoveMode((prev) => !prev)}
        />
      </View>
      {isOwner && (
        <View className="gap-2 px-screen pb-4">
          <Text className="text-card font-semibold text-text">{t("listMembers.title")}</Text>
          <View className="flex-row gap-2">
            <View className="flex-1">
              <TextField
                placeholder={t("listMembers.addPlaceholder")}
                value={newMemberUsername}
                onChangeText={setNewMemberUsername}
              />
            </View>
            <Button label={t("listMembers.add")} onPress={handleAddMember} />
          </View>
          {members.length === 0 ? (
            <Text className="text-muted">{t("listMembers.empty")}</Text>
          ) : (
            members.map((member) => (
              <UserRow
                key={member.id}
                user={member}
                action={
                  <Button
                    label={t("listMembers.remove")}
                    variant="ghost"
                    onPress={() => removeMember(member.id)}
                  />
                }
              />
            ))
          )}
        </View>
      )}
      <MediaGrid
        items={items}
        loading={loading}
        emptyLabel={emptyLabel}
        onSelectMedia={handleSelectMedia}
        onToggleFavorite={toggleFavorite}
      />
    </Screen>
  );
}
