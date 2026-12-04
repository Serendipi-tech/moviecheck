import { GraphQLJSON } from "graphql-scalars";
import { builder } from "./Builder";

export const MediaTypeEnum = builder.enumType("MediaType", {
  values: ["MOVIE", "TV"] as const,
});

// Ruolo della persona in PersonFilterInput (discover): attore o regista/crew (contratto §6).
export const PersonRoleEnum = builder.enumType("PersonRole", {
  values: ["CAST", "CREW"] as const,
});

export const FriendshipStatusEnum = builder.enumType("FriendshipStatus", {
  values: ["PENDING", "ACCEPTED"] as const,
});

// Gli avatar precaricati nell'app (nessun upload): l'enum è anche la validazione,
// un valore fuori da questa lista non può mai arrivare al database.
export const AVATAR_IDS = [
  "CIAK",
  "POPCORN",
  "CINEPRESA",
  "TESCHIO",
  "CORONA",
  "ASTRONAUTA",
  "ROBOT",
  "GATTO_NERO",
  "GUFO",
  "FANTASMA",
  "STREGA",
  "ALIENO",
  "FARFALLA",
  "SOLE",
  "PALLONCINO",
] as const;

export const AvatarIdEnum = builder.enumType("AvatarId", {
  values: AVATAR_IDS,
});

builder.addScalarType("JSON", GraphQLJSON, {});

