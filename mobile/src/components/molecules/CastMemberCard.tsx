import { Image, Text, View } from "react-native";
import { tmdbImageUrl } from "../../utils/generic_function";
import type { CastMember } from "../../types/domain";

type CastMemberCardProps = {
  member: CastMember;
};

/** Foto tonda + nome + personaggio, per lo scroll orizzontale del cast. */
export function CastMemberCard({ member }: CastMemberCardProps) {
  const photoUrl = tmdbImageUrl(member.profilePath, "w185");

  return (
    <View className="w-20 items-center gap-1">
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
    </View>
  );
}
