import { builder } from "../../Builder";
import { MediaTypeEnum } from "../../enum";
import { prisma } from "../../../src/lib/prisma";

builder.mutationField("toggleFavorite", (t) =>
  t.prismaField({
    type: "Favorite",
    nullable: true,
    args: {
      tmdbId: t.arg.int({ required: true }),
      mediaType: t.arg({ type: MediaTypeEnum, required: true }),
    },
    resolve: async (query, _root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      const existing = await prisma.favorite.findUnique({
        where: {
          userId_tmdbId_mediaType: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType: args.mediaType },
        },
      });

      if (existing) {
        await prisma.favorite.delete({ where: { id: existing.id } });
        return null;
      }

      return prisma.favorite.create({
        ...query,
        data: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType: args.mediaType },
      });
    },
  }),
);
