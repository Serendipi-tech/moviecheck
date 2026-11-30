import jwt from "jsonwebtoken";
import type { IncomingHttpHeaders } from "http";

export type AuthUser = { id: string; email: string };

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET non configurato");
  return secret;
}

export function signToken(user: AuthUser): string {
  return jwt.sign(user, getJwtSecret(), { expiresIn: "30d" });
}

// Il context GraphQL legge l'header Authorization ad ogni richiesta: niente sessione lato server
export function getUserFromHeaders(headers: IncomingHttpHeaders): AuthUser | null {
  const authHeader = headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) return null;

  const token = authHeader.slice("Bearer ".length);
  try {
    return jwt.verify(token, getJwtSecret()) as AuthUser;
  } catch {
    return null;
  }
}
