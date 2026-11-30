import { builder } from "../../Builder";
import type { User } from "../../../generated/prisma/client";

export const UserType = builder.prismaObject("User", {
  fields: (t) => ({
    id: t.exposeID("id"),
    email: t.exposeString("email"),
    displayName: t.exposeString("displayName", { nullable: true }),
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
