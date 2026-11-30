import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";

builder.queryField("mySavedFilters", (t) =>
  t.prismaField({
    type: ["SavedFilter"],
    resolve: async (query, _root, _args, ctx) => {
      if (!ctx.user) return [];
      return prisma.savedFilter.findMany({ ...query, where: { userId: ctx.user.id } });
    },
  }),
);
