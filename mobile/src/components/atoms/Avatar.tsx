import { Image, Text, View } from "react-native";
import type { AvatarId } from "../../types/domain";

// Gli avatar precaricati: nessun upload, solo questi file nel bundle (§CLAUDE.md
// backend-driven, ma qui non c'è nulla da scaricare — l'id arriva già dal server).
const AVATAR_SOURCES: Record<AvatarId, number> = {
  CIAK: require("../../../assets/avatars/avatar-ciak.png"),
  POPCORN: require("../../../assets/avatars/avatar-popcorn.png"),
  CINEPRESA: require("../../../assets/avatars/avatar-cinepresa.png"),
  TESCHIO: require("../../../assets/avatars/avatar-teschio.png"),
  CORONA: require("../../../assets/avatars/avatar-corona.png"),
  ASTRONAUTA: require("../../../assets/avatars/avatar-astronauta.png"),
  ROBOT: require("../../../assets/avatars/avatar-robot.png"),
  GATTO_NERO: require("../../../assets/avatars/avatar-gatto-nero.png"),
  GUFO: require("../../../assets/avatars/avatar-gufo.png"),
  FANTASMA: require("../../../assets/avatars/avatar-fantasma.png"),
  STREGA: require("../../../assets/avatars/avatar-strega.png"),
  ALIENO: require("../../../assets/avatars/avatar-alieno.png"),
  FARFALLA: require("../../../assets/avatars/avatar-farfalla.png"),
  SOLE: require("../../../assets/avatars/avatar-sole.png"),
  PALLONCINO: require("../../../assets/avatars/avatar-palloncino.png"),
};

type AvatarProps = {
  avatarId: AvatarId | null;
  /** Usata solo se avatarId è null: stesso fallback a cerchio-con-iniziale di sempre. */
  fallbackInitial: string;
  size?: number;
};

/** Avatar utente ovunque compaia una persona: amici, membri di lista, profilo. */
export function Avatar({ avatarId, fallbackInitial, size = 40 }: AvatarProps) {
  if (avatarId === null) {
    return (
      <View
        className="items-center justify-center rounded-full bg-surfaceAlt"
        style={{ width: size, height: size }}
      >
        <Text className="font-semibold text-text" style={{ fontSize: size * 0.4 }}>
          {fallbackInitial}
        </Text>
      </View>
    );
  }

  return <Image source={AVATAR_SOURCES[avatarId]} style={{ width: size, height: size, borderRadius: size / 2 }} />;
}
