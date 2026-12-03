import { builder } from "../../Builder";
import { MediaTypeEnum } from "../../enum";
import { prisma } from "../../../src/lib/prisma";
import { MediaSummaryType } from "../discover/discover.objects";
import { buildMediaSummary } from "../discover/media.service";

builder.mutationField("upsertRating", (t) =>
  t.field({
    type: MediaSummaryType,
    args: {
      tmdbId: t.arg.int({ required: true }),
      mediaType: t.arg({ type: MediaTypeEnum, required: true }),
      score: t.arg.int({ required: true }),
      note: t.arg.string({ required: false }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");

      await prisma.rating.upsert({
        where: {
          userId_tmdbId_mediaType: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType: args.mediaType },
        },
        create: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType: args.mediaType, score: args.score, note: args.note ?? null },
        update: { score: args.score, note: args.note ?? null },
      });

      // Votare segna "visto" solo per i film (§5.4.4): per le serie creare la riga
      // da un voto mostrerebbe la card "vista" con il dettaglio a "0 di N stagioni".
      // Il progresso di una serie si aggiorna solo con setSeasonsWatched.
      if (args.mediaType === "MOVIE") {
        await prisma.watched.upsert({
          where: {
            userId_tmdbId_mediaType: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType: args.mediaType },
          },
          create: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType: args.mediaType, seasonsWatched: null },
          update: {},
        });
      }

      return buildMediaSummary(args.tmdbId, args.mediaType, ctx.user.id);
    },
  }),
);

/** Annulla un voto dato per errore: non tocca "visto" (resta una scelta separata, l'occhio in card). */
builder.mutationField("deleteRating", (t) =>
  t.field({
    type: MediaSummaryType,
    args: {
      tmdbId: t.arg.int({ required: true }),
      mediaType: t.arg({ type: MediaTypeEnum, required: true }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");

      await prisma.rating.deleteMany({
        where: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType: args.mediaType },
      });

      return buildMediaSummary(args.tmdbId, args.mediaType, ctx.user.id);
    },
  }),
);
