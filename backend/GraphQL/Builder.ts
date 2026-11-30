import SchemaBuilder from "@pothos/core";
import PrismaPlugin from "@pothos/plugin-prisma";
import type PrismaTypes from "@pothos/plugin-prisma/generated";
import { Prisma } from "../generated/prisma/client";
import { prisma } from "../src/lib/prisma";
import type { AuthUser } from "../src/lib/auth";

export type GraphQLContext = { user: AuthUser | null };

export const builder = new SchemaBuilder<{
  PrismaTypes: PrismaTypes;
  Context: GraphQLContext;
  Scalars: { JSON: { Input: unknown; Output: unknown } };
}>({
  plugins: [PrismaPlugin],
  prisma: {
    client: prisma,
    dmmf: Prisma.dmmf,
  },
});

builder.queryType({});
builder.mutationType({});
