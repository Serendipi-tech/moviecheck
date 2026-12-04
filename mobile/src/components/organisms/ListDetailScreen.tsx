import { useState } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { router } from "expo-router";
import { Screen } from "../atoms/Screen";
import { Button } from "../atoms/Button";
import { TextField } from "../atoms/TextField";
import { UserRow } from "../molecules/UserRow";
import { MediaGrid } from "./MediaGrid";
import { AddMediaToListSheet } from "./AddMediaToListSheet";
import { AddListMemberSheet } from "../molecules/AddListMemberSheet";
import { useListMedia } from "../../utils/hooks/useListMedia";
import { useLists } from "../../utils/hooks/useLists";
import { useListMembers } from "../../utils/hooks/useListMembers";
import { useFavorites } from "../../utils/hooks/useFavorites";
import { useWatched } from "../../utils/hooks/useWatched";
import type { MediaType } from "../../types/domain";

type ListDetailScreenProps = {
  listId: string;
  onSelectMedia: (tmdbId: number, mediaType: MediaType) => void;
};

export function ListDetailScreen({ listId, onSelectMedia }: ListDetailScreenProps) {
  const { t } = useTranslation();
  const { items, loading, error, refetch } = useListMedia(listId);
  const { removeItemFromList } = useLists();
  const { isOwner, members, addMember, removeMember } = useListMembers(listId);
  const { toggleFavorite } = useFavorites();
  const { setWatched } = useWatched();
  const [removeMode, setRemoveMode] = useState(false);
  const [newMemberUsername, setNewMemberUsername] = useState("");
  const [isAddMediaOpen, setIsAddMediaOpen] = useState(false);
  const [isAddFriendOpen, setIsAddFriendOpen] = useState(false);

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
    <Screen>
      <View className="flex-row items-center justify-between px-screen pb-2 pt-2">
        <Button icon="chevron-back" variant="ghost" accessibilityLabel={t("common.back")} onPress={() => router.back()} />
        <View className="flex-row gap-2">
          <Button
            icon="add-circle-outline"
            variant="ghost"
            accessibilityLabel={t("listDetail.addMedia.action")}
            onPress={() => setIsAddMediaOpen(true)}
          />
          <Button
            label={t("listDetail.remove")}
            icon="trash-outline"
            variant={removeMode ? "danger" : "ghost"}
            onPress={() => setRemoveMode((prev) => !prev)}
          />
        </View>
      </View>
      {isOwner && (
        <View className="gap-2 px-screen pb-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-card font-semibold text-text">{t("listMembers.title")}</Text>
            <Button
              icon="person-add-outline"
              variant="ghost"
              accessibilityLabel={t("listMembers.addFromFriends")}
              onPress={() => setIsAddFriendOpen(true)}
            />
          </View>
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
                    icon="person-remove-outline"
                    variant="ghost"
                    accessibilityLabel={t("listMembers.remove")}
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
        onToggleWatched={(tmdbId, mediaType, nextWatched) => setWatched(tmdbId, mediaType, nextWatched)}
        onRefresh={refetch}
        showMediaTypeBadge
      />

      <AddMediaToListSheet visible={isAddMediaOpen} onClose={() => setIsAddMediaOpen(false)} listId={listId} />
      <AddListMemberSheet visible={isAddFriendOpen} onClose={() => setIsAddFriendOpen(false)} listId={listId} />
    </Screen>
  );
}
