import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Icon } from "../atoms/Icon";
import { Screen } from "../atoms/Screen";
import { UserRow } from "../molecules/UserRow";
import { FriendRequestCard } from "../molecules/FriendRequestCard";
import { UserSearchField } from "../molecules/UserSearchField";
import { useFriends } from "../../utils/hooks/useFriends";
import { useUserSearch } from "../../utils/hooks/useUserSearch";
import { colors } from "../../theme/colors";
import type { PublicUser } from "../../types/domain";

type FriendsScreenProps = {
  onSelectFriend: (userId: string, username: string) => void;
};

export function FriendsScreen({ onSelectFriend }: FriendsScreenProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const { friends, pendingRequests, sentRequests, loading, sendFriendRequest, respondToFriendRequest } =
    useFriends();
  const { results } = useUserSearch(query);

  // Chi è già amico o ha già una richiesta in sospeso (in un senso o nell'altro): "Aggiungi"
  // nella ricerca deve disabilitarsi, non restare lì identico come se il tocco non fosse servito a nulla.
  const pendingUserIds = new Set([
    ...friends.map((friend) => friend.id),
    ...sentRequests.map((request) => request.addressee.id),
    ...pendingRequests.map((request) => request.requester.id),
  ]);

  // Senza try/catch un fallimento (utente non trovato, errore di rete...) non dava
  // alcun riscontro: stesso sintomo "clicco e non succede nulla" già visto altrove.
  const handleAdd = async (user: PublicUser) => {
    setAddError(null);
    try {
      await sendFriendRequest(user.username);
    } catch (err) {
      setAddError(err instanceof Error ? err.message : t("common.error"));
    }
  };

  return (
    <Screen title={t("friends.title")}>
      <ScrollView className="flex-1 px-screen" contentContainerStyle={{ gap: 16 }}>
        <UserSearchField
          query={query}
          onQueryChange={setQuery}
          results={results}
          onAdd={handleAdd}
          pendingUserIds={pendingUserIds}
        />
        {addError !== null ? <Text className="text-body text-primary">{addError}</Text> : null}

        <View className="gap-2">
          <Text className="text-body font-semibold text-text">{t("friends.requestsTitle")}</Text>
          {pendingRequests.length > 0 ? (
            pendingRequests.map((request) => (
              <FriendRequestCard
                key={request.id}
                request={request}
                onAccept={() => respondToFriendRequest(request.id, true)}
                onReject={() => respondToFriendRequest(request.id, false)}
              />
            ))
          ) : (
            <Text className="text-muted">{t("friends.requestsEmpty")}</Text>
          )}
        </View>

        <View className="gap-2">
          <Text className="text-body font-semibold text-text">{t("friends.sentTitle")}</Text>
          {sentRequests.length > 0 ? (
            sentRequests.map((request) => <UserRow key={request.id} user={request.addressee} />)
          ) : (
            <Text className="text-muted">{t("friends.sentEmpty")}</Text>
          )}
        </View>

        <View className="gap-2">
          <Text className="text-body font-semibold text-text">{t("friends.friendsTitle")}</Text>
          {friends.length > 0 ? (
            friends.map((friend) => (
              <Pressable key={friend.id} onPress={() => onSelectFriend(friend.id, friend.username)} className="active:opacity-70">
                <UserRow user={friend} action={<Icon name="chevron-forward" color={colors.muted} />} />
              </Pressable>
            ))
          ) : (
            <Text className="text-muted">
              {loading ? t("common.loading") : t("friends.friendsEmpty")}
            </Text>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
