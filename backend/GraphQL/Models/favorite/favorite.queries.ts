import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";
import { MediaSummaryType } from "../discover/discover.objects";
import { buildMediaSummaries } from "../discover/media.service";

/**
 * Restituisce già i titoli arricchiti, non i soli riferimenti: il backend
 * conosce i preferiti dell'utente, mandarli al client per farseli rispedire
 * sarebbe un viaggio di rete inutile (§3.2 del contratto).
 */
builder.queryField("favoriteMedia", (t) =>
  t.field({
    type: [MediaSummaryType],
    resolve: async (_root, _args, ctx) => {
      if (!ctx.user) return [];
      const favorites = await prisma.favorite.findMany({ where: { userId: ctx.user.id } });
      return buildMediaSummaries(
        favorites.map((favorite) => ({ tmdbId: favorite.tmdbId, mediaType: favorite.mediaType })),
        ctx.user.id,
      );
    },
  }),
);
