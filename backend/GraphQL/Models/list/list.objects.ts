import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";
import { PublicUserType } from "../user/user.objects";
import { MediaTypeEnum } from "../../enum";

export const ListType = builder.prismaObject("List", {
  fields: (t) => ({
    id: t.exposeID("id"),
    name: t.exposeString("name"),
    itemCount: t.int({
      resolve: (list) => prisma.listItem.count({ where: { listId: list.id } }),
    }),
    owner: t.relation("user", { type: PublicUserType }),
    // Due liste di proprietari diversi possono chiamarsi uguale (@@unique è per
    // proprietario): l'interfaccia deve distinguerle, non solo mostrare il nome (§4).
    isOwner: t.boolean({
      resolve: (list, _args, ctx) => list.userId === ctx.user?.id,
    }),
    isPrivate: t.exposeBoolean("isPrivate"),
    // Doppio salto (List → ListMember → User): t.relation vale solo per relazioni
    // dirette, qui serve un campo manuale.
    members: t.field({
      type: [PublicUserType],
      resolve: async (list) => {
        const rows = await prisma.listMember.findMany({ where: { listId: list.id }, include: { user: true } });
        return rows.map((row) => row.user);
      },
    }),
    // Serve alla sheet "aggiungi a una lista": per ogni lista, il titolo richiesto c'è già?
    containsItem: t.boolean({
      args: {
        tmdbId: t.arg.int({ required: true }),
        mediaType: t.arg({ type: MediaTypeEnum, required: true }),
      },
      resolve: async (list, args) => {
        const count = await prisma.listItem.count({
          where: { listId: list.id, tmdbId: args.tmdbId, mediaType: args.mediaType },
        });
        return count > 0;
      },
    }),
  }),
});
