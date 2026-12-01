import type { ReactNode } from "react";
import { Text, View } from "react-native";
import type { PublicUser } from "../../types/domain";

type UserRowProps = {
  user: PublicUser;
  /** Slot per l'azione variabile: aggiungi / accetta-rifiuta / rimuovi, decisa da chi usa la riga. */
  action?: ReactNode;
};

/** Riga persona riusabile: avatar a iniziale (nessuna foto profilo nel modello), username + nome. */
export function UserRow({ user, action }: UserRowProps) {
  const initial = (user.displayName ?? user.username).charAt(0).toUpperCase();

  return (
    <View className="flex-row items-center gap-3 py-2">
      <View className="h-10 w-10 items-center justify-center rounded-full bg-surfaceAlt">
        <Text className="text-card font-semibold text-text">{initial}</Text>
      </View>
      <View className="flex-1 gap-0.5">
        <Text className="text-card font-medium text-text" numberOfLines={1}>
          {user.displayName ?? user.username}
        </Text>
        <Text className="text-caption text-muted" numberOfLines={1}>
          @{user.username}
        </Text>
      </View>
      {action}
    </View>
  );
}
