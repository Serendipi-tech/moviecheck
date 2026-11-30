import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";

builder.mutationField("createList", (t) =>
  t.prismaField({
    type: "List",
    args: { name: t.arg.string({ required: true }) },
    resolve: async (query, _root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      return prisma.list.create({ ...query, data: { userId: ctx.user.id, name: args.name } });
    },
  }),
);

builder.mutationField("deleteList", (t) =>
  t.field({
    type: "Boolean",
    args: { listId: t.arg.id({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      await prisma.list.deleteMany({ where: { id: String(args.listId), userId: ctx.user.id } });
      return true;
    },
  }),
);
