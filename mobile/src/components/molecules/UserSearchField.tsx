import { ScrollView, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Icon } from "../atoms/Icon";
import { TextField } from "../atoms/TextField";
import { Button } from "../atoms/Button";
import { UserRow } from "./UserRow";
import { colors } from "../../theme/colors";
import type { PublicUser } from "../../types/domain";

type UserSearchFieldProps = {
  query: string;
  onQueryChange: (query: string) => void;
  results: PublicUser[];
  onAdd: (user: PublicUser) => void;
  /** Id di chi è già amico o ha già una richiesta inviata in sospeso: "Aggiungi" diventa disabilitato. */
  pendingUserIds: Set<string>;
};

/** Ricerca utenti per username: ogni risultato è un UserRow con azione "Aggiungi" (§3 del contratto). */
export function UserSearchField({ query, onQueryChange, results, onAdd, pendingUserIds }: UserSearchFieldProps) {
  const { t } = useTranslation();

  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-2">
        <Icon name="search-outline" color={colors.muted} />
        <View className="flex-1">
          <TextField
            placeholder={t("friends.searchPlaceholder")}
            value={query}
            onChangeText={onQueryChange}
          />
        </View>
      </View>
      {results.length > 0 ? (
        <ScrollView className="max-h-60" keyboardShouldPersistTaps="handled">
          {results.map((user) => {
            const isPending = pendingUserIds.has(user.id);
            return (
              <UserRow
                key={user.id}
                user={user}
                action={
                  <Button
                    label={isPending ? t("friends.requestSent") : t("friends.add")}
                    variant={isPending ? "ghost" : "primary"}
                    disabled={isPending}
                    onPress={() => onAdd(user)}
                  />
                }
              />
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );
}
