import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";

builder.mutationField("saveFilter", (t) =>
  t.prismaField({
    type: "SavedFilter",
    args: {
      name: t.arg.string({ required: true }),
      params: t.arg({ type: "JSON", required: true }),
    },
    resolve: async (query, _root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      return prisma.savedFilter.upsert({
        ...query,
        where: { userId_name: { userId: ctx.user.id, name: args.name } },
        create: { userId: ctx.user.id, name: args.name, params: args.params as object },
        update: { params: args.params as object },
      });
    },
  }),
);

builder.mutationField("deleteSavedFilter", (t) =>
  t.field({
    type: "Boolean",
    args: { filterId: t.arg.id({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      await prisma.savedFilter.deleteMany({ where: { id: String(args.filterId), userId: ctx.user.id } });
      return true;
    },
  }),
);
