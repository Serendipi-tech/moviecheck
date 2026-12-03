import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { Avatar } from "../atoms/Avatar";
import type { PublicUser } from "../../types/domain";

type UserRowProps = {
  user: PublicUser;
  /** Slot per l'azione variabile: aggiungi / accetta-rifiuta / rimuovi, decisa da chi usa la riga. */
  action?: ReactNode;
};

/** Riga persona riusabile: avatar (uno dei 9 precaricati, o iniziale se non scelto), username + nome. */
export function UserRow({ user, action }: UserRowProps) {
  const initial = (user.displayName ?? user.username).charAt(0).toUpperCase();

  return (
    <View className="flex-row items-center gap-3 py-2">
      <Avatar avatarId={user.avatarId} fallbackInitial={initial} size={40} />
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
