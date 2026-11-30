import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";

export const ListType = builder.prismaObject("List", {
  fields: (t) => ({
    id: t.exposeID("id"),
    name: t.exposeString("name"),
    itemCount: t.int({
      resolve: (list) => prisma.listItem.count({ where: { listId: list.id } }),
    }),
  }),
});
