import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";
import { PublicUserType } from "../user/user.objects";

/** Amicizia accettata: può avermi come richiedente O destinatario (amici-liste-condivise.md §3). */
builder.queryField("myFriends", (t) =>
  t.field({
    type: [PublicUserType],
    resolve: async (_root, _args, ctx) => {
      if (!ctx.user) return [];
      const friendships = await prisma.friendship.findMany({
        where: { status: "ACCEPTED", OR: [{ requesterId: ctx.user.id }, { addresseeId: ctx.user.id }] },
        include: { requester: true, addressee: true },
      });
      return friendships.map((friendship) =>
        friendship.requesterId === ctx.user!.id ? friendship.addressee : friendship.requester,
      );
    },
  }),
);

/** Richieste ricevute da accettare o rifiutare — non quelle che ho mandato io. */
builder.queryField("pendingFriendRequests", (t) =>
  t.prismaField({
    type: ["Friendship"],
    resolve: async (query, _root, _args, ctx) => {
      if (!ctx.user) return [];
      return prisma.friendship.findMany({ ...query, where: { addresseeId: ctx.user.id, status: "PENDING" } });
    },
  }),
);

/** Richieste che ho mandato io, ancora in attesa — senza, chi invia non ha modo di sapere che è andata a buon fine. */
builder.queryField("sentFriendRequests", (t) =>
  t.prismaField({
    type: ["Friendship"],
    resolve: async (query, _root, _args, ctx) => {
      if (!ctx.user) return [];
      return prisma.friendship.findMany({ ...query, where: { requesterId: ctx.user.id, status: "PENDING" } });
    },
  }),
);

/** Ricerca per username pubblico (§2): mai per email, altrimenti chiunque potrebbe scoprire chi ha un account qui. */
builder.queryField("searchUsers", (t) =>
  t.field({
    type: [PublicUserType],
    args: { query: t.arg.string({ required: true }) },
    resolve: async (_root, args, ctx) => {
      const query = args.query.trim();
      if (query.length === 0 || !ctx.user) return [];
      return prisma.user.findMany({
        where: { username: { contains: query, mode: "insensitive" }, id: { not: ctx.user.id } },
        take: 20,
      });
    },
  }),
);
