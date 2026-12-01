import { builder } from "../../Builder";
import { FriendshipStatusEnum } from "../../enum";
import { PublicUserType } from "../user/user.objects";

/** Una riga per amicizia: il campo utile dipende da chi guarda (vedi friendship.queries.ts). */
export const FriendshipType = builder.prismaObject("Friendship", {
  fields: (t) => ({
    id: t.exposeID("id"),
    status: t.expose("status", { type: FriendshipStatusEnum }),
    requester: t.relation("requester", { type: PublicUserType }),
    addressee: t.relation("addressee", { type: PublicUserType }),
  }),
});
