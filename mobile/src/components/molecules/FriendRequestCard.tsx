import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { Button } from "../atoms/Button";
import { UserRow } from "./UserRow";
import type { PublicUser } from "../../types/domain";

type FriendRequestCardProps = {
  request: { id: string; requester: PublicUser };
  onAccept: () => void;
  onReject: () => void;
};

/** Riga di una richiesta di amicizia ricevuta: chi l'ha mandata + accetta/rifiuta. */
export function FriendRequestCard({ request, onAccept, onReject }: FriendRequestCardProps) {
  const { t } = useTranslation();

  return (
    <UserRow
      user={request.requester}
      action={
        <View className="flex-row gap-2">
          <Button label={t("friends.accept")} icon="checkmark" expand onPress={onAccept} />
          <Button label={t("friends.reject")} icon="close" variant="ghost" expand onPress={onReject} />
        </View>
      }
    />
  );
}
