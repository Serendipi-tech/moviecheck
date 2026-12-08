import { Image, Pressable, Text, View } from "react-native";
import { tmdbImageUrl } from "../../utils/generic_function";
import type { CastMember } from "../../types/domain";

type CastMemberCardProps = {
  member: CastMember;
  /** Opzionale solo per non forzare un no-op su chi non vuole aprire la modale. */
  onPress?: () => void;
};

/** Foto tonda + nome + personaggio, per lo scroll orizzontale del cast. Un tocco apre la modale persona. */
export function CastMemberCard({ member, onPress }: CastMemberCardProps) {
  const photoUrl = tmdbImageUrl(member.profilePath, "w185");

  return (
    <Pressable onPress={onPress} className="w-20 items-center gap-1 active:opacity-70">
      {photoUrl ? (
        <Image source={{ uri: photoUrl }} className="h-20 w-20 rounded-full bg-placeholder" />
      ) : (
        <View className="h-20 w-20 items-center justify-center rounded-full bg-placeholder">
          <Text className="text-card font-semibold text-muted">{member.name.charAt(0)}</Text>
        </View>
      )}
      <Text className="text-caption font-medium text-text" numberOfLines={1}>
        {member.name}
      </Text>
      {member.character ? (
        <Text className="text-caption text-muted" numberOfLines={1}>
          {member.character}
        </Text>
      ) : null}
    </Pressable>
  );
}
