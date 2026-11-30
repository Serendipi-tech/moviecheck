import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";

builder.queryField("myFavorites", (t) =>
  t.prismaField({
    type: ["Favorite"],
    resolve: async (query, _root, _args, ctx) => {
      if (!ctx.user) return [];
      return prisma.favorite.findMany({ ...query, where: { userId: ctx.user.id } });
    },
  }),
);
