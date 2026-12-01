import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";

// Proprietà, non accesso: solo il proprietario invita o rimuove membri (§4).
async function findOwnedList(listId: string, userId: string) {
  const list = await prisma.list.findFirst({ where: { id: listId, userId } });
  if (!list) throw new Error("Lista non trovata");
  return list;
}

builder.mutationField("addListMember", (t) =>
  t.prismaField({
    type: "List",
    args: {
      listId: t.arg.id({ required: true }),
      username: t.arg.string({ required: true }),
    },
    resolve: async (query, _root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      const list = await findOwnedList(String(args.listId), ctx.user.id);

      const member = await prisma.user.findUnique({ where: { username: args.username.toLowerCase() } });
      if (!member) throw new Error("Utente non trovato");
      if (member.id === list.userId) throw new Error("Il proprietario è già nella lista");

      await prisma.listMember.upsert({
        where: { listId_userId: { listId: list.id, userId: member.id } },
        create: { listId: list.id, userId: member.id },
        update: {},
      });

      return prisma.list.findUniqueOrThrow({ ...query, where: { id: list.id } });
    },
  }),
);

builder.mutationField("removeListMember", (t) =>
  t.prismaField({
    type: "List",
    args: {
      listId: t.arg.id({ required: true }),
      userId: t.arg.id({ required: true }),
    },
    resolve: async (query, _root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      const list = await findOwnedList(String(args.listId), ctx.user.id);

      await prisma.listMember.deleteMany({ where: { listId: list.id, userId: String(args.userId) } });

      return prisma.list.findUniqueOrThrow({ ...query, where: { id: list.id } });
    },
  }),
);
