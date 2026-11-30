import { GraphQLJSON } from "graphql-scalars";
import { builder } from "./Builder";

export const MediaTypeEnum = builder.enumType("MediaType", {
  values: ["MOVIE", "TV"] as const,
});

builder.addScalarType("JSON", GraphQLJSON, {});

