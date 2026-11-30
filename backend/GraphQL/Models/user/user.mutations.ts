import bcrypt from "bcryptjs";
import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";
import { signToken } from "../../../src/lib/auth";
import { AuthPayloadType } from "./user.objects";

const PASSWORD_SALT_ROUNDS = 10;

builder.mutationField("signup", (t) =>
  t.field({
    type: AuthPayloadType,
    args: {
      email: t.arg.string({ required: true }),
      password: t.arg.string({ required: true }),
      displayName: t.arg.string({ required: false }),
    },
    resolve: async (_root, args) => {
      const passwordHash = await bcrypt.hash(args.password, PASSWORD_SALT_ROUNDS);
      const user = await prisma.user.create({
        data: { email: args.email, passwordHash, displayName: args.displayName ?? null },
      });
      return { token: signToken({ id: user.id, email: user.email }), user };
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
