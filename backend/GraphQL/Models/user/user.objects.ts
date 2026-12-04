import { builder } from "../../Builder";
import { AvatarIdEnum } from "../../enum";
import type { User } from "../../../generated/prisma/client";

export const UserType = builder.prismaObject("User", {
  fields: (t) => ({
    id: t.exposeID("id"),
    email: t.exposeString("email"),
    username: t.exposeString("username"),
    displayName: t.exposeString("displayName", { nullable: true }),
    avatarId: t.expose("avatarId", { type: AvatarIdEnum, nullable: true }),
    // Privato: precompila il filtro piattaforma in Scopri, non serve sugli altri utenti.
    preferredWatchProviderIds: t.exposeIntList("preferredWatchProviderIds"),
  }),
});

/**
 * Variante dello stesso modello Prisma, campi diversi: UserType rappresenta solo
 * `me` (ha l'email); PublicUser rappresenta un'altra persona (ricerca, amici,
 * membri di una lista, `addedBy`). Nessun campo privato sul tipo pubblico, così
 * l'errore non è possibile invece che sconsigliato (amici-liste-condivise.md §5).
 * avatarId invece è pubblico apposta: deve vedersi anche sugli altri (amici, membri).
 */
export const PublicUserType = builder.prismaObject("User", {
  variant: "PublicUser",
  fields: (t) => ({
    id: t.exposeID("id"),
    username: t.exposeString("username"),
    displayName: t.exposeString("displayName", { nullable: true }),
    avatarId: t.expose("avatarId", { type: AvatarIdEnum, nullable: true }),
  }),
});

type AuthPayloadShape = {
  token: string;
  user: User;
};

export const AuthPayloadType = builder.objectRef<AuthPayloadShape>("AuthPayload").implement({
  fields: (t) => ({
    token: t.exposeString("token"),
    user: t.field({ type: UserType, resolve: (payload) => payload.user }),
  }),
});
