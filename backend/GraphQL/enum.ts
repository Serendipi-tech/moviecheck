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

builder.addScalarType("JSON", GraphQLJSON, {});

