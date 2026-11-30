import "dotenv/config";
import express from "express";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import { schema } from "../GraphQL/schema";
import { getUserFromHeaders, type AuthUser } from "./lib/auth";

type GraphQLContext = { user: AuthUser | null };

async function main() {
  const app = express();
  const frontendUrls = (process.env.FRONTEND_URLS ?? "").split(",").filter(Boolean);

  app.use(cors(frontendUrls.length > 0 ? { origin: frontendUrls } : undefined));

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  const apolloServer = new ApolloServer<GraphQLContext>({ schema });
  await apolloServer.start();

  app.use(
    "/graphql",
    express.json(),
    expressMiddleware(apolloServer, {
      context: async ({ req }) => ({ user: getUserFromHeaders(req.headers) }),
    }),
  );

  const port = Number(process.env.PORT) || 4000;
  app.listen(port, () => {
    console.log(`Moviecheck backend in ascolto su http://localhost:${port}/graphql`);
  });
}

main();
