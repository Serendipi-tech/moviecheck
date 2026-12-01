import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Screen } from "../atoms/Screen";
import { UserRow } from "../molecules/UserRow";
import { FriendRequestCard } from "../molecules/FriendRequestCard";
import { UserSearchField } from "../molecules/UserSearchField";
import { useFriends } from "../../utils/hooks/useFriends";
import { useUserSearch } from "../../utils/hooks/useUserSearch";
import type { PublicUser } from "../../types/domain";

export function FriendsScreen() {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const { friends, pendingRequests, loading, sendFriendRequest, respondToFriendRequest } = useFriends();
  const { results } = useUserSearch(query);

  const handleAdd = (user: PublicUser) => {
    sendFriendRequest(user.username);
  };

  return (
    <Screen title={t("friends.title")}>
      <ScrollView className="flex-1 px-screen" contentContainerStyle={{ gap: 16 }}>
        <UserSearchField query={query} onQueryChange={setQuery} results={results} onAdd={handleAdd} />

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
          <Text className="text-body font-semibold text-text">{t("friends.friendsTitle")}</Text>
          {friends.length > 0 ? (
            friends.map((friend) => <UserRow key={friend.id} user={friend} />)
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
