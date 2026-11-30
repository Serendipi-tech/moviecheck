import { builder } from "../../Builder";
import { MediaTypeEnum } from "../../enum";

export const FavoriteType = builder.prismaObject("Favorite", {
  fields: (t) => ({
    id: t.exposeID("id"),
    tmdbId: t.exposeInt("tmdbId"),
    mediaType: t.expose("mediaType", { type: MediaTypeEnum }),
    addedAt: t.field({ type: "String", resolve: (favorite) => favorite.addedAt.toISOString() }),
  }),
});
