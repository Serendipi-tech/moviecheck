import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";
import { PublicUserType } from "../user/user.objects";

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
    // Doppio salto (List → ListMember → User): t.relation vale solo per relazioni
    // dirette, qui serve un campo manuale.
    members: t.field({
      type: [PublicUserType],
      resolve: async (list) => {
        const rows = await prisma.listMember.findMany({ where: { listId: list.id }, include: { user: true } });
        return rows.map((row) => row.user);
      },
    }),
  }),
});
