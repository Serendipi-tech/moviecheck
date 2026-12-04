import bcrypt from "bcryptjs";
import { Prisma } from "../../../generated/prisma/client";
import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";
import { signToken } from "../../../src/lib/auth";
import { AvatarIdEnum } from "../../enum";
import { AuthPayloadType, UserType } from "./user.objects";

const PASSWORD_SALT_ROUNDS = 10;
// Pubblico (amici-liste-condivise.md §2): solo minuscole/cifre/underscore, 3-20 caratteri.
const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;

builder.mutationField("signup", (t) =>
  t.field({
    type: AuthPayloadType,
    args: {
      email: t.arg.string({ required: true }),
      username: t.arg.string({ required: true }),
      password: t.arg.string({ required: true }),
      displayName: t.arg.string({ required: false }),
    },
    resolve: async (_root, args) => {
      // Normalizzato in minuscolo prima del controllo di unicità: "Marco" e "marco"
      // sarebbero due righe diverse per Postgres (case-sensitive), ma lo stesso
      // username per chi cerca una persona.
      const username = args.username.toLowerCase();
      if (!USERNAME_PATTERN.test(username)) {
        throw new Error("Lo username può contenere solo lettere minuscole, numeri e underscore (3-20 caratteri)");
      }

      const passwordHash = await bcrypt.hash(args.password, PASSWORD_SALT_ROUNDS);
      try {
        const user = await prisma.user.create({
          data: { email: args.email, username, passwordHash, displayName: args.displayName ?? null },
        });
        return { token: signToken({ id: user.id, email: user.email }), user };
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
          const target = (error.meta?.target as string[] | undefined) ?? [];
          if (target.includes("username")) throw new Error("Username già in uso");
          if (target.includes("email")) throw new Error("Email già registrata");
        }
        throw error;
      }
    },
  }),
);

builder.mutationField("login", (t) =>
  t.field({
    type: AuthPayloadType,
    args: {
      email: t.arg.string({ required: true }),
      password: t.arg.string({ required: true }),
    },
    resolve: async (_root, args) => {
      const user = await prisma.user.findUnique({ where: { email: args.email } });
      const valid = user ? await bcrypt.compare(args.password, user.passwordHash) : false;
      if (!user || !valid) throw new Error("Credenziali non valide");
      return { token: signToken({ id: user.id, email: user.email }), user };
    },
  }),
);

builder.mutationField("setAvatar", (t) =>
  t.field({
    type: UserType,
    args: { avatarId: t.arg({ type: AvatarIdEnum, required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      return prisma.user.update({ where: { id: ctx.user.id }, data: { avatarId: args.avatarId } });
    },
  }),
);

/** Default per il filtro piattaforma in Scopri: un vincolo mai, il profilo resta precompilazione. */
builder.mutationField("setPreferredWatchProviders", (t) =>
  t.field({
    type: UserType,
    args: { watchProviderIds: t.arg.intList({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      return prisma.user.update({
        where: { id: ctx.user.id },
        data: { preferredWatchProviderIds: args.watchProviderIds },
      });
    },
  }),
);
