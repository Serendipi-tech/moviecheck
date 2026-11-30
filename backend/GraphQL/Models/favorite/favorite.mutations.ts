import { builder } from "../../Builder";
import { MediaTypeEnum } from "../../enum";
import { prisma } from "../../../src/lib/prisma";
import { MediaSummaryType } from "../discover/discover.objects";
import { buildMediaSummary } from "../discover/media.service";

/**
 * Restituisce MediaSummary, non Favorite: con keyFields: ["tmdbId","mediaType"]
 * lato Apollo, aggiorna da solo la stella in tutte le schermate aperte (§3.1).
 */
builder.mutationField("toggleFavorite", (t) =>
  t.field({
    type: MediaSummaryType,
    args: {
      tmdbId: t.arg.int({ required: true }),
      mediaType: t.arg({ type: MediaTypeEnum, required: true }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      const existing = await prisma.favorite.findUnique({
        where: {
          userId_tmdbId_mediaType: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType: args.mediaType },
        },
      });

      if (existing) {
        await prisma.favorite.delete({ where: { id: existing.id } });
      } else {
        await prisma.favorite.create({
          data: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType: args.mediaType },
        });
      }

      return buildMediaSummary(args.tmdbId, args.mediaType, ctx.user.id);
    },
  }),
);
