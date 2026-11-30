import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";

builder.queryField("myRatings", (t) =>
  t.prismaField({
    type: ["Rating"],
    resolve: async (query, _root, _args, ctx) => {
      if (!ctx.user) return [];
      return prisma.rating.findMany({ ...query, where: { userId: ctx.user.id } });
    },
  }),
);
