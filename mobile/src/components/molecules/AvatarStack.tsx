import { Text, View } from "react-native";
import { Avatar } from "../atoms/Avatar";
import { colors } from "../../theme/colors";
import type { PublicUser } from "../../types/domain";

type AvatarStackProps = {
  users: PublicUser[];
  max?: number;
  size?: number;
};

const RING_WIDTH = 2;

/** Avatar sovrapposti (membri di una lista): solo le immagini, un "+N" se sono di più. */
export function AvatarStack({ users, max = 4, size = 28 }: AvatarStackProps) {
  if (users.length === 0) return null;

  const shown = users.slice(0, max);
  const overflow = users.length - shown.length;
  // L'anello attorno a ogni avatar li separa quando si sovrappongono, sopra
  // qualsiasi sfondo abbiano sotto: stesso colore dello sfondo schermo.
  const ringStyle = { borderRadius: size / 2 + RING_WIDTH, borderWidth: RING_WIDTH, borderColor: colors.background };

  return (
    <View className="flex-row items-center">
      {shown.map((user, index) => (
        <View key={user.id} style={[ringStyle, { marginLeft: index === 0 ? 0 : -size * 0.4, zIndex: shown.length - index }]}>
          <Avatar
            avatarId={user.avatarId}
            fallbackInitial={(user.displayName ?? user.username).charAt(0).toUpperCase()}
            size={size}
          />
        </View>
      ))}
      {overflow > 0 ? (
        <View
          className="items-center justify-center rounded-full bg-surfaceAlt"
          style={[ringStyle, { width: size, height: size, marginLeft: -size * 0.4 }]}
        >
          <Text className="text-caption text-muted">+{overflow}</Text>
        </View>
      ) : null}
    </View>
  );
}
