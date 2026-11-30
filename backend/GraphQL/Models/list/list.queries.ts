import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";

builder.queryField("myLists", (t) =>
  t.prismaField({
    type: ["List"],
    resolve: async (query, _root, _args, ctx) => {
      if (!ctx.user) return [];
      return prisma.list.findMany({ ...query, where: { userId: ctx.user.id } });
    },
  }),
);
