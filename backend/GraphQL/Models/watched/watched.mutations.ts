import { builder } from "../../Builder";
import { MediaTypeEnum } from "../../enum";
import { prisma } from "../../../src/lib/prisma";
import { MediaSummaryType } from "../discover/discover.objects";
import { buildMediaSummary, getTvTotalSeasons } from "../discover/media.service";

/**
 * `watched: false` elimina la riga (stesso pattern di Favorite: riga presente = vero).
 * `watched: true` su un film crea la riga con seasonsWatched null; su una serie
 * equivale a segnare tutte le stagioni viste, leggendo il totale reale da TMDB.
 */
builder.mutationField("setWatched", (t) =>
  t.field({
    type: MediaSummaryType,
    args: {
      tmdbId: t.arg.int({ required: true }),
      mediaType: t.arg({ type: MediaTypeEnum, required: true }),
      watched: t.arg.boolean({ required: true }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");

      if (!args.watched) {
        await prisma.watched.deleteMany({
          where: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType: args.mediaType },
        });
      } else if (args.mediaType === "MOVIE") {
        await prisma.watched.upsert({
          where: {
            userId_tmdbId_mediaType: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType: args.mediaType },
          },
          create: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType: args.mediaType, seasonsWatched: null },
          update: {},
        });
      } else {
        const totalSeasons = await getTvTotalSeasons(args.tmdbId);
        if (totalSeasons === null) {
          throw new Error("Impossibile verificare il numero di stagioni, riprova");
        }
        await prisma.watched.upsert({
          where: {
            userId_tmdbId_mediaType: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType: args.mediaType },
          },
          create: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType: args.mediaType, seasonsWatched: totalSeasons },
          update: { seasonsWatched: totalSeasons },
        });
      }

      return buildMediaSummary(args.tmdbId, args.mediaType, ctx.user.id);
    },
  }),
);

/**
 * Solo serie: niente mediaType in input, il resolver assume sempre TV (§5.4.6).
 * Rifiuta un valore superiore al totale reale, letto da TMDB (§5.4.2).
 */
builder.mutationField("setSeasonsWatched", (t) =>
  t.field({
    type: MediaSummaryType,
    args: {
      tmdbId: t.arg.int({ required: true }),
      seasons: t.arg.int({ required: true }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      const mediaType = "TV" as const;

      const totalSeasons = await getTvTotalSeasons(args.tmdbId);
      if (totalSeasons === null) {
        throw new Error("Impossibile verificare il numero di stagioni, riprova");
      }
      if (args.seasons > totalSeasons) {
        throw new Error(`La serie ha solo ${totalSeasons} stagioni`);
      }

      await prisma.watched.upsert({
        where: { userId_tmdbId_mediaType: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType } },
        create: { userId: ctx.user.id, tmdbId: args.tmdbId, mediaType, seasonsWatched: args.seasons },
        update: { seasonsWatched: args.seasons },
      });

      return buildMediaSummary(args.tmdbId, mediaType, ctx.user.id);
    },
  }),
);
