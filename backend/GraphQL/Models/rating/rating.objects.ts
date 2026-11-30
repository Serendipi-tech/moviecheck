import { builder } from "../../Builder";
import { MediaTypeEnum } from "../../enum";

export const RatingType = builder.prismaObject("Rating", {
  fields: (t) => ({
    id: t.exposeID("id"),
    tmdbId: t.exposeInt("tmdbId"),
    mediaType: t.expose("mediaType", { type: MediaTypeEnum }),
    score: t.exposeInt("score"),
    note: t.exposeString("note", { nullable: true }),
  }),
});
