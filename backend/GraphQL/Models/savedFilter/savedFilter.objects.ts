import { builder } from "../../Builder";

export const SavedFilterType = builder.prismaObject("SavedFilter", {
  fields: (t) => ({
    id: t.exposeID("id"),
    name: t.exposeString("name"),
    params: t.field({ type: "JSON", resolve: (filter) => filter.params }),
  }),
});
