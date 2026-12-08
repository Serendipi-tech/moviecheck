import { useState } from "react";
import { Pressable, Switch, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { router } from "expo-router";
import { Screen } from "../atoms/Screen";
import { Button } from "../atoms/Button";
import { AvatarStack } from "../molecules/AvatarStack";
import { ListMembersModal } from "../molecules/ListMembersModal";
import { MediaGrid } from "./MediaGrid";
import { AddMediaToListSheet } from "./AddMediaToListSheet";
import { useListMedia } from "../../utils/hooks/useListMedia";
import { useLists } from "../../utils/hooks/useLists";
import { useListMembers } from "../../utils/hooks/useListMembers";
import { useFavorites } from "../../utils/hooks/useFavorites";
import { useWatched } from "../../utils/hooks/useWatched";
import { colors } from "../../theme/colors";
import { buildMediaNavParams, type MediaNavParams } from "../../utils/generic_function";
import type { MediaType } from "../../types/domain";

type ListDetailScreenProps = {
  listId: string;
  onSelectMedia: (params: MediaNavParams) => void;
};

export function ListDetailScreen({ listId, onSelectMedia }: ListDetailScreenProps) {
  const { t } = useTranslation();
  const { items, loading, error, refetch } = useListMedia(listId);
  const { removeItemFromList, setListPrivate } = useLists();
  const { list, isOwner, members } = useListMembers(listId);
  const { toggleFavorite } = useFavorites();
  const { setWatched } = useWatched();
  const [removeMode, setRemoveMode] = useState(false);
  const [isAddMediaOpen, setIsAddMediaOpen] = useState(false);
  const [isMembersOpen, setIsMembersOpen] = useState(false);

  // In modalità rimozione il tocco su una card togliere il titolo dalla lista
  // invece di navigare al dettaglio: evita di aggiungere un pulsante per card
  // dentro MediaGrid, che è condiviso con Scopri e Preferiti.
  const handleSelectMedia = (tmdbId: number, mediaType: MediaType) => {
    if (removeMode) {
      removeItemFromList(listId, tmdbId, mediaType);
      return;
    }
    onSelectMedia(buildMediaNavParams(tmdbId, mediaType, items));
  };

  const emptyLabel = error ? t("listDetail.notFound") : t("listDetail.empty");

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
      {members.length > 0 || isOwner ? (
        <View className="gap-3 px-screen pb-4">
          <Pressable
            onPress={isOwner ? () => setIsMembersOpen(true) : undefined}
            className="flex-row items-center gap-2 active:opacity-70"
          >
            <AvatarStack users={members} />
            {isOwner ? <Text className="text-caption text-muted">{t("listMembers.manage")}</Text> : null}
          </Pressable>

          {isOwner ? (
            <View className="flex-row items-center justify-between">
              <Text className="text-caption text-muted">{t("listDetail.private")}</Text>
              <Switch
                value={list?.isPrivate ?? false}
                onValueChange={(value) => void setListPrivate(listId, value)}
                trackColor={{ false: colors.surfaceAlt, true: colors.primary }}
                thumbColor={colors.text}
              />
            </View>
          ) : null}
        </View>
      ) : null}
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
      <ListMembersModal visible={isMembersOpen} onClose={() => setIsMembersOpen(false)} listId={listId} />
    </Screen>
  );
}
