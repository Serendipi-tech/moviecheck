import { builder } from "../../Builder";
import { tmdbGet } from "../../../src/lib/tmdb";
import { MediaTypeEnum } from "../../enum";
import { MediaDetailType, MediaSummaryType } from "./discover.objects";
import type { TmdbDiscoverMovie, TmdbDiscoverResponse, TmdbDiscoverTv } from "./discover.types";
import { buildDiscoverMedia, buildMediaDetail, fetchMovieDetail, fetchTvDetail, getGenreMap, mapMovieBase, mapTvBase } from "./media.service";

builder.queryField("discoverMedia", (t) =>
  t.field({
    type: [MediaSummaryType],
    args: {
      mediaType: t.arg({ type: MediaTypeEnum, required: true }),
      withGenres: t.arg.intList({ required: false }),
      year: t.arg.int({ required: false }),
      withWatchProviders: t.arg.intList({ required: false }),
      sortBy: t.arg.string({ required: false }),
      page: t.arg.int({ required: false }),
    },
    resolve: async (_root, args, ctx) => {
      const genreMap = await getGenreMap(args.mediaType);

      if (args.mediaType === "MOVIE") {
        const data = await tmdbGet<TmdbDiscoverResponse<TmdbDiscoverMovie>>("/discover/movie", {
          with_genres: args.withGenres?.join(","),
          primary_release_year: args.year ?? undefined,
          with_watch_providers: args.withWatchProviders?.join(","),
          watch_region: "IT",
          sort_by: args.sortBy ?? "popularity.desc",
          page: args.page ?? 1,
        });
        const bases = data.results.map((movie) => mapMovieBase(movie, genreMap));
        return buildDiscoverMedia("MOVIE", bases, ctx.user?.id ?? null);
      }

      // Le serie usano endpoint e nome del filtro anno diversi (§5.3 del contratto)
      const data = await tmdbGet<TmdbDiscoverResponse<TmdbDiscoverTv>>("/discover/tv", {
        with_genres: args.withGenres?.join(","),
        first_air_date_year: args.year ?? undefined,
        with_watch_providers: args.withWatchProviders?.join(","),
        watch_region: "IT",
        sort_by: args.sortBy ?? "popularity.desc",
        page: args.page ?? 1,
      });
      const bases = data.results.map((tv) => mapTvBase(tv, genreMap));
      return buildDiscoverMedia("TV", bases, ctx.user?.id ?? null);
    },
  }),
);

builder.queryField("mediaDetails", (t) =>
  t.field({
    type: MediaDetailType,
    nullable: true,
    args: {
      tmdbId: t.arg.int({ required: true }),
      mediaType: t.arg({ type: MediaTypeEnum, required: true }),
    },
    resolve: async (_root, args, ctx) => {
      const userId = ctx.user?.id ?? null;

      if (args.mediaType === "MOVIE") {
        const { detail, base } = await fetchMovieDetail(args.tmdbId, "credits,videos,similar");
        const genreMap = await getGenreMap("MOVIE");
        const similarBases = (detail.similar?.results ?? []).map((movie) => mapMovieBase(movie, genreMap));
        return buildMediaDetail(base, detail, similarBases, userId);
      }

      const { detail, base } = await fetchTvDetail(args.tmdbId, "credits,videos,similar");
      const genreMap = await getGenreMap("TV");
      const similarBases = (detail.similar?.results ?? []).map((tv) => mapTvBase(tv, genreMap));
      return buildMediaDetail(base, detail, similarBases, userId);
    },
  }),
);
