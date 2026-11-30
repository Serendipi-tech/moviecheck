import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";
import { UserType } from "./user.objects";

builder.queryField("me", (t) =>
  t.field({
    type: UserType,
    nullable: true,
    resolve: async (_root, _args, ctx) => {
      if (!ctx.user) return null;
      return prisma.user.findUnique({ where: { id: ctx.user.id } });
    },
  }),
);
