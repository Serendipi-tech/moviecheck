import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";
import { listAccessWhere } from "../../../src/lib/listAccess";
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

/** Contenuto di una lista, già arricchito con i dati TMDB (stesso motivo di favoriteMedia). */
builder.queryField("listMedia", (t) =>
  t.field({
    type: [MediaSummaryType],
    args: { listId: t.arg.id({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      const list = await prisma.list.findFirst({ where: { id: String(args.listId), ...listAccessWhere(ctx.user.id) } });
      if (!list) throw new Error("Lista non trovata");

      const items = await prisma.listItem.findMany({ where: { listId: list.id } });
      return buildMediaSummaries(
        items.map((item) => ({ tmdbId: item.tmdbId, mediaType: item.mediaType })),
        ctx.user.id,
      );
    },
  }),
);
