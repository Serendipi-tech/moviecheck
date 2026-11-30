import { builder } from "../../Builder";
import { MediaTypeEnum } from "../../enum";
import type { CastMemberShape, MediaDetailShape, MediaSummaryShape } from "./discover.types";

export const MediaSummaryType = builder.objectRef<MediaSummaryShape>("MediaSummary").implement({
  fields: (t) => ({
    tmdbId: t.exposeInt("tmdbId"),
    mediaType: t.expose("mediaType", { type: MediaTypeEnum }),
    title: t.exposeString("title"),
    overview: t.exposeString("overview", { nullable: true }),
    posterPath: t.exposeString("posterPath", { nullable: true }),
    releaseYear: t.exposeInt("releaseYear", { nullable: true }),
    voteAverage: t.exposeFloat("voteAverage", { nullable: true }),
    genres: t.field({ type: ["String"], resolve: (summary) => summary.genres }),
    myRating: t.exposeFloat("myRating", { nullable: true }),
    isFavorite: t.exposeBoolean("isFavorite"),
    isWatched: t.exposeBoolean("isWatched"),
    seasonsWatched: t.exposeInt("seasonsWatched", { nullable: true }),
  }),
});

export const CastMemberType = builder.objectRef<CastMemberShape>("CastMember").implement({
  fields: (t) => ({
    tmdbId: t.exposeInt("tmdbId"),
    name: t.exposeString("name"),
    character: t.exposeString("character", { nullable: true }),
    profilePath: t.exposeString("profilePath", { nullable: true }),
  }),
});

export const MediaDetailType = builder.objectRef<MediaDetailShape>("MediaDetail").implement({
  fields: (t) => ({
    tmdbId: t.exposeInt("tmdbId"),
    mediaType: t.expose("mediaType", { type: MediaTypeEnum }),
    title: t.exposeString("title"),
    overview: t.exposeString("overview", { nullable: true }),
    posterPath: t.exposeString("posterPath", { nullable: true }),
    releaseYear: t.exposeInt("releaseYear", { nullable: true }),
    voteAverage: t.exposeFloat("voteAverage", { nullable: true }),
    genres: t.field({ type: ["String"], resolve: (detail) => detail.genres }),
    myRating: t.exposeFloat("myRating", { nullable: true }),
    isFavorite: t.exposeBoolean("isFavorite"),
    isWatched: t.exposeBoolean("isWatched"),
    seasonsWatched: t.exposeInt("seasonsWatched", { nullable: true }),
    backdropPath: t.exposeString("backdropPath", { nullable: true }),
    runtimeMinutes: t.exposeInt("runtimeMinutes", { nullable: true }),
    totalSeasons: t.exposeInt("totalSeasons", { nullable: true }),
    tagline: t.exposeString("tagline", { nullable: true }),
    trailerYoutubeKey: t.exposeString("trailerYoutubeKey", { nullable: true }),
    cast: t.field({ type: [CastMemberType], resolve: (detail) => detail.cast }),
    similar: t.field({ type: [MediaSummaryType], resolve: (detail) => detail.similar }),
  }),
});
