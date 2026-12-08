import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";
import { findViewableList, listAccessWhere } from "../../../src/lib/listAccess";
import { MediaSummaryType } from "../discover/discover.objects";
import { buildMediaSummaries } from "../discover/media.service";

/** Proprie + condivise con me (accesso, non proprietà — amici-liste-condivise.md §4). */
builder.queryField("myLists", (t) =>
  t.prismaField({
    type: ["List"],
    resolve: async (query, _root, _args, ctx) => {
      if (!ctx.user) return [];
      return prisma.list.findMany({ ...query, where: listAccessWhere(ctx.user.id) });
    },
  }),
);

/** Liste pubbliche di un amico: non richiede che io ne sia membro, solo che siamo amici. */
builder.queryField("friendLists", (t) =>
  t.prismaField({
    type: ["List"],
    args: { userId: t.arg.id({ required: true }) },
    resolve: async (query, _root, args, ctx) => {
      if (!ctx.user) return [];
      const friendship = await prisma.friendship.findFirst({
        where: {
          status: "ACCEPTED",
          OR: [
            { requesterId: ctx.user.id, addresseeId: String(args.userId) },
            { requesterId: String(args.userId), addresseeId: ctx.user.id },
          ],
        },
      });
      if (!friendship) return [];
      return prisma.list.findMany({ ...query, where: { userId: String(args.userId), isPrivate: false } });
    },
  }),
);

/** Contenuto di una lista, già arricchito con i dati TMDB (stesso motivo di favoriteMedia). */
builder.queryField("listMedia", (t) =>
  t.field({
    type: [MediaSummaryType],
    args: { listId: t.arg.id({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      const list = await findViewableList(String(args.listId), ctx.user.id);
      if (!list) throw new Error("Lista non trovata");

      const items = await prisma.listItem.findMany({ where: { listId: list.id } });
      return buildMediaSummaries(
        items.map((item) => ({ tmdbId: item.tmdbId, mediaType: item.mediaType })),
        ctx.user.id,
      );
    },
  }),
);
