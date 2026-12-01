import { builder } from "../../Builder";
import { MediaTypeEnum } from "../../enum";
import { prisma } from "../../../src/lib/prisma";
import { listAccessWhere } from "../../../src/lib/listAccess";

const listItemArgs = {
  listId: { required: true } as const,
  tmdbId: { required: true } as const,
  mediaType: { required: true } as const,
};

// Accesso (proprietario O membro), non proprietà: tutti i membri aggiungono e
// tolgono (amici-liste-condivise.md §4).
async function findAccessibleList(listId: string, userId: string) {
  const list = await prisma.list.findFirst({ where: { id: listId, ...listAccessWhere(userId) } });
  if (!list) throw new Error("Lista non trovata");
  return list;
}

builder.mutationField("addItemToList", (t) =>
  t.prismaField({
    type: "List",
    args: {
      listId: t.arg.id(listItemArgs.listId),
      tmdbId: t.arg.int(listItemArgs.tmdbId),
      mediaType: t.arg({ type: MediaTypeEnum, ...listItemArgs.mediaType }),
    },
    resolve: async (query, _root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      const list = await findAccessibleList(String(args.listId), ctx.user.id);

      await prisma.listItem.upsert({
        where: {
          listId_tmdbId_mediaType: { listId: list.id, tmdbId: args.tmdbId, mediaType: args.mediaType },
        },
        create: { listId: list.id, tmdbId: args.tmdbId, mediaType: args.mediaType, addedById: ctx.user.id },
        update: {},
      });

      return prisma.list.findUniqueOrThrow({ ...query, where: { id: list.id } });
    },
  }),
);

builder.mutationField("removeItemFromList", (t) =>
  t.prismaField({
    type: "List",
    args: {
      listId: t.arg.id(listItemArgs.listId),
      tmdbId: t.arg.int(listItemArgs.tmdbId),
      mediaType: t.arg({ type: MediaTypeEnum, ...listItemArgs.mediaType }),
    },
    resolve: async (query, _root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      const list = await findAccessibleList(String(args.listId), ctx.user.id);

      await prisma.listItem.deleteMany({
        where: { listId: list.id, tmdbId: args.tmdbId, mediaType: args.mediaType },
      });

      return prisma.list.findUniqueOrThrow({ ...query, where: { id: list.id } });
    },
  }),
);
