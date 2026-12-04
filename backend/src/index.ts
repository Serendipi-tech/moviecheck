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

  // RENDER_GIT_COMMIT è iniettata automaticamente da Render: serve a verificare
  // da fuori quale commit stia davvero servendo le richieste, senza fidarsi
  // della dashboard (vista un'incoerenza reale: commit segnato online ma
  // campo aggiunto prima ancora rifiutato dalla validazione GraphQL).
  app.get("/health", (_req, res) => {
    res.json({ ok: true, commit: process.env.RENDER_GIT_COMMIT ?? null });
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
