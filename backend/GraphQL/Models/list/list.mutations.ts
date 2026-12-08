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

builder.mutationField("setListPrivate", (t) =>
  t.prismaField({
    type: "List",
    args: {
      listId: t.arg.id({ required: true }),
      isPrivate: t.arg.boolean({ required: true }),
    },
    resolve: async (query, _root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      const { count } = await prisma.list.updateMany({
        where: { id: String(args.listId), userId: ctx.user.id },
        data: { isPrivate: args.isPrivate },
      });
      if (count === 0) throw new Error("Lista non trovata");
      return prisma.list.findUniqueOrThrow({ ...query, where: { id: String(args.listId) } });
    },
  }),
);

builder.mutationField("deleteList", (t) =>
  t.field({
    type: "Boolean",
    args: { listId: t.arg.id({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      // deleteMany non lancia se non trova righe: senza il controllo sul conteggio,
      // un membro (accesso, non proprietà) riceverebbe "true" senza aver eliminato
      // nulla — scoperto dal vivo provando esattamente questo caso.
      const { count } = await prisma.list.deleteMany({ where: { id: String(args.listId), userId: ctx.user.id } });
      if (count === 0) throw new Error("Lista non trovata");
      return true;
    },
  }),
);
