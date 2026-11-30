import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";
import { tmdbGet } from "../../../src/lib/tmdb";
import { MovieSummaryType } from "./discover.objects";
import type { TmdbDiscoverResponse } from "./discover.types";

// TMDB restituisce solo l'anno dentro la data completa (YYYY-MM-DD)
function extractYear(dateString: string | null): number | null {
  if (!dateString) return null;
  const year = Number(dateString.slice(0, 4));
  return Number.isNaN(year) ? null : year;
}

builder.queryField("discoverMovies", (t) =>
  t.field({
    type: [MovieSummaryType],
    args: {
      withGenres: t.arg.intList({ required: false }),
      year: t.arg.int({ required: false }),
      withWatchProviders: t.arg.intList({ required: false }),
      sortBy: t.arg.string({ required: false }),
      page: t.arg.int({ required: false }),
    },
    resolve: async (_root, args, ctx) => {
      const data = await tmdbGet<TmdbDiscoverResponse>("/discover/movie", {
        with_genres: args.withGenres?.join(","),
        primary_release_year: args.year ?? undefined,
        with_watch_providers: args.withWatchProviders?.join(","),
        watch_region: "IT",
        sort_by: args.sortBy ?? "popularity.desc",
        page: args.page ?? 1,
      });

      const tmdbIds = data.results.map((movie) => movie.id);
      const [ratings, favorites] = ctx.user
        ? await Promise.all([
            prisma.rating.findMany({
              where: { userId: ctx.user.id, mediaType: "MOVIE", tmdbId: { in: tmdbIds } },
            }),
            prisma.favorite.findMany({
              where: { userId: ctx.user.id, mediaType: "MOVIE", tmdbId: { in: tmdbIds } },
            }),
          ])
        : [[], []];

      return data.results.map((movie) => ({
        tmdbId: movie.id,
        mediaType: "MOVIE" as const,
        title: movie.title,
        posterPath: movie.poster_path,
        releaseYear: extractYear(movie.release_date),
        voteAverage: movie.vote_average,
        myRating: ratings.find((rating) => rating.tmdbId === movie.id)?.score ?? null,
        isFavorite: favorites.some((favorite) => favorite.tmdbId === movie.id),
      }));
    },
  }),
);
