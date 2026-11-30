import { builder } from "../../Builder";
import { MediaTypeEnum } from "../../enum";
import { prisma } from "../../../src/lib/prisma";

builder.mutationField("upsertRating", (t) =>
  t.prismaField({
    type: "Rating",
    args: {
      tmdbId: t.arg.int({ required: true }),
      mediaType: t.arg({ type: MediaTypeEnum, required: true }),
      score: t.arg.int({ required: true }),
      note: t.arg.string({ required: false }),
    },
    resolve: async (query, _root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      return prisma.rating.upsert({
        ...query,
        where: {
          userId_tmdbId_mediaType: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType: args.mediaType },
        },
        create: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType: args.mediaType, score: args.score, note: args.note ?? null },
        update: { score: args.score, note: args.note ?? null },
      });
    },
  }),
);
