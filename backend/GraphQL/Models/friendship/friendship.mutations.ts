import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";

builder.mutationField("sendFriendRequest", (t) =>
  t.prismaField({
    type: "Friendship",
    args: { username: t.arg.string({ required: true }) },
    resolve: async (query, _root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");

      const target = await prisma.user.findUnique({ where: { username: args.username.toLowerCase() } });
      if (!target) throw new Error("Utente non trovato");
      if (target.id === ctx.user.id) throw new Error("Non puoi inviare una richiesta a te stesso");

      // Richiesta incrociata (§3, caso 1): se l'altro mi ha già chiesto, questa
      // richiesta la accetta — è anche l'esito che l'utente si aspetta.
      const inverse = await prisma.friendship.findUnique({
        where: { requesterId_addresseeId: { requesterId: target.id, addresseeId: ctx.user.id } },
      });
      if (inverse && inverse.status === "PENDING") {
        return prisma.friendship.update({
          ...query,
          where: { id: inverse.id },
          data: { status: "ACCEPTED", respondedAt: new Date() },
        });
      }

      return prisma.friendship.upsert({
        ...query,
        where: { requesterId_addresseeId: { requesterId: ctx.user.id, addresseeId: target.id } },
        create: { requesterId: ctx.user.id, addresseeId: target.id },
        update: {},
      });
    },
  }),
);

builder.mutationField("respondToFriendRequest", (t) =>
  t.field({
    type: "Boolean",
    args: {
      friendshipId: t.arg.id({ required: true }),
      accept: t.arg.boolean({ required: true }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      const request = await prisma.friendship.findFirst({
        where: { id: String(args.friendshipId), addresseeId: ctx.user.id, status: "PENDING" },
      });
      if (!request) throw new Error("Richiesta non trovata");

      if (args.accept) {
        await prisma.friendship.update({
          where: { id: request.id },
          data: { status: "ACCEPTED", respondedAt: new Date() },
        });
      } else {
        // Un rifiuto cancella la riga: un "no" che nessuno ha interesse a rileggere,
        // e permette di riprovare in futuro (§3).
        await prisma.friendship.delete({ where: { id: request.id } });
      }
      return true;
    },
  }),
);
