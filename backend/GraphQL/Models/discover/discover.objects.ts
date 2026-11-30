import { builder } from "../../Builder";
import { MediaTypeEnum } from "../../enum";
import type { MovieSummaryShape } from "./discover.types";

export const MovieSummaryType = builder.objectRef<MovieSummaryShape>("MovieSummary").implement({
  fields: (t) => ({
    tmdbId: t.exposeInt("tmdbId"),
    mediaType: t.expose("mediaType", { type: MediaTypeEnum }),
    title: t.exposeString("title"),
    posterPath: t.exposeString("posterPath", { nullable: true }),
    releaseYear: t.exposeInt("releaseYear", { nullable: true }),
    voteAverage: t.exposeFloat("voteAverage", { nullable: true }),
    myRating: t.exposeFloat("myRating", { nullable: true }),
    isFavorite: t.exposeBoolean("isFavorite"),
  }),
});
