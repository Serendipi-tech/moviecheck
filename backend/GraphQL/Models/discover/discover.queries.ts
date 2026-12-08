import { builder } from "../../Builder";
import { tmdbGet } from "../../../src/lib/tmdb";
import { MediaTypeEnum } from "../../enum";
import {
  CountryType,
  GenreType,
  KeywordType,
  LanguageType,
  MediaDetailType,
  MediaSummaryType,
  PersonDetailType,
  PersonFilterInput,
  PersonType,
  WatchProviderType,
} from "./discover.objects";
import type { TmdbDiscoverMovie, TmdbDiscoverResponse, TmdbDiscoverTv } from "./discover.types";
import {
  buildDiscoverMedia,
  buildDiscoverParams,
  buildMediaDetail,
  fetchCountries,
  fetchGenres,
  fetchLanguages,
  fetchMovieDetail,
  fetchPersonDetail,
  fetchTvDetail,
  fetchWatchProviderCatalog,
  getGenreMap,
  mapMovieBase,
  mapTvBase,
  searchKeywords,
  searchMultiMedia,
  searchPeople,
} from "./media.service";

builder.queryField("discoverMedia", (t) =>
  t.field({
    type: [MediaSummaryType],
    args: {
      mediaType: t.arg({ type: MediaTypeEnum, required: true }),
      genreIds: t.arg.intList({ required: false }),
      watchProviderIds: t.arg.intList({ required: false }),
      yearFrom: t.arg.int({ required: false }),
      yearTo: t.arg.int({ required: false }),
      personIds: t.arg({ type: [PersonFilterInput], required: false }),
      keywordIds: t.arg.intList({ required: false }),
      runtimeMin: t.arg.int({ required: false }),
      runtimeMax: t.arg.int({ required: false }),
      voteMin: t.arg.float({ required: false }),
      originalLanguage: t.arg.string({ required: false }),
      originCountries: t.arg.stringList({ required: false }),
      sortBy: t.arg.string({ required: false }),
      page: t.arg.int({ required: false }),
    },
    resolve: async (_root, args, ctx) => {
      // Tetto TMDB (500 pagine / 20000 risultati): risposta vuota senza pagare la chiamata (§6)
      if (args.page && args.page > 500) return [];

      const genreMap = await getGenreMap(args.mediaType);
      const params = buildDiscoverParams(args);

      if (args.mediaType === "MOVIE") {
        const data = await tmdbGet<TmdbDiscoverResponse<TmdbDiscoverMovie>>("/discover/movie", params);
        const bases = data.results.map((movie) => mapMovieBase(movie, genreMap));
        return buildDiscoverMedia(bases, ctx.user?.id ?? null);
      }

      // Le serie usano endpoint e nome del filtro anno diversi (già tradotto in buildDiscoverParams)
      const data = await tmdbGet<TmdbDiscoverResponse<TmdbDiscoverTv>>("/discover/tv", params);
      const bases = data.results.map((tv) => mapTvBase(tv, genreMap));
      return buildDiscoverMedia(bases, ctx.user?.id ?? null);
    },
  }),
);

builder.queryField("genres", (t) =>
  t.field({
    type: [GenreType],
    args: { mediaType: t.arg({ type: MediaTypeEnum, required: true }) },
    resolve: (_root, args) => fetchGenres(args.mediaType),
  }),
);

builder.queryField("watchProviders", (t) =>
  t.field({
    type: [WatchProviderType],
    args: { mediaType: t.arg({ type: MediaTypeEnum, required: true }) },
    resolve: (_root, args) => fetchWatchProviderCatalog(args.mediaType),
  }),
);

builder.queryField("countries", (t) =>
  t.field({
    type: [CountryType],
    resolve: () => fetchCountries(),
  }),
);

builder.queryField("languages", (t) =>
  t.field({
    type: [LanguageType],
    resolve: () => fetchLanguages(),
  }),
);

builder.queryField("searchPeople", (t) =>
  t.field({
    type: [PersonType],
    args: { query: t.arg.string({ required: true }) },
    resolve: (_root, args) => searchPeople(args.query),
  }),
);

builder.queryField("personDetails", (t) =>
  t.field({
    type: PersonDetailType,
    nullable: true,
    args: { personId: t.arg.int({ required: true }) },
    resolve: (_root, args, ctx) => fetchPersonDetail(args.personId, ctx.user?.id ?? null),
  }),
);

builder.queryField("searchKeywords", (t) =>
  t.field({
    type: [KeywordType],
    args: { query: t.arg.string({ required: true }) },
    resolve: (_root, args) => searchKeywords(args.query),
  }),
);

builder.queryField("searchMulti", (t) =>
  t.field({
    type: [MediaSummaryType],
    args: {
      query: t.arg.string({ required: true }),
      page: t.arg.int({ required: false }),
    },
    resolve: (_root, args, ctx) => {
      // Stesso tetto TMDB di discoverMedia (§6): risposta vuota senza pagare la chiamata.
      if (args.page && args.page > 500) return [];
      return searchMultiMedia(args.query, ctx.user?.id ?? null, args.page ?? 1);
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
        const { detail, base, availability } = await fetchMovieDetail(args.tmdbId, "credits,videos,similar");
        const genreMap = await getGenreMap("MOVIE");
        const similarBases = (detail.similar?.results ?? []).map((movie) => mapMovieBase(movie, genreMap));
        return buildMediaDetail(base, detail, similarBases, userId, availability);
      }

      const { detail, base, availability } = await fetchTvDetail(args.tmdbId, "credits,videos,similar");
      const genreMap = await getGenreMap("TV");
      const similarBases = (detail.similar?.results ?? []).map((tv) => mapTvBase(tv, genreMap));
      return buildMediaDetail(base, detail, similarBases, userId, availability);
    },
  }),
);
