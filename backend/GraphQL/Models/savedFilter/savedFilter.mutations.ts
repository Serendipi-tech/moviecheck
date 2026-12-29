import { builder } from "../../Builder";
import { prisma } from "../../../src/lib/prisma";
import type { DiscoverFiltersShape, PersonFilterShape } from "../discover/discover.types";

function isNumberArray(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((item) => typeof item === "number");
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isNullableNumber(value: unknown): value is number | null {
  return value === null || typeof value === "number";
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

function isValidPersonFilter(value: unknown): value is PersonFilterShape {
  if (typeof value !== "object" || value === null) return false;
  const person = value as Record<string, unknown>;
  return typeof person.id === "number" && (person.role === "CAST" || person.role === "CREW");
}

const DISCOVER_FILTERS_KEYS = [
  "mediaType",
  "genreIds",
  "watchProviderIds",
  "yearFrom",
  "yearTo",
  "personIds",
  "keywordIds",
  "runtimeMin",
  "runtimeMax",
  "voteMin",
  "originalLanguage",
  "originCountries",
  "sortBy",
  "onlyUnwatched",
];

/**
 * Valida `params` prima di salvarlo: TMDB/DiscoverFilters non ha uno schema generico,
 * conosce solo la propria forma (CLAUDE.md §9 — niente abstraction per un'operazione
 * che si presenta una volta). Rifiuta chiavi sconosciute o valori del tipo sbagliato.
 */
function isValidDiscoverFilters(params: unknown): params is DiscoverFiltersShape {
  if (typeof params !== "object" || params === null) return false;
  const p = params as Record<string, unknown>;
  if (Object.keys(p).some((key) => !DISCOVER_FILTERS_KEYS.includes(key))) return false;

  if (p.mediaType !== "MOVIE" && p.mediaType !== "TV") return false;
  if (!isNumberArray(p.genreIds) || !isNumberArray(p.watchProviderIds) || !isNumberArray(p.keywordIds)) return false;
  if (!isNullableNumber(p.yearFrom) || !isNullableNumber(p.yearTo)) return false;
  if (!isNullableNumber(p.runtimeMin) || !isNullableNumber(p.runtimeMax) || !isNullableNumber(p.voteMin)) return false;
  if (!isNullableString(p.originalLanguage) || !isStringArray(p.originCountries)) return false;
  if (typeof p.sortBy !== "string") return false;
  if (typeof p.onlyUnwatched !== "boolean") return false;
  if (!Array.isArray(p.personIds) || !p.personIds.every(isValidPersonFilter)) return false;

  return true;
}

builder.mutationField("saveFilter", (t) =>
  t.prismaField({
    type: "SavedFilter",
    args: {
      name: t.arg.string({ required: true }),
      params: t.arg({ type: "JSON", required: true }),
    },
    resolve: async (query, _root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      if (!isValidDiscoverFilters(args.params)) {
        throw new Error("Filtro non valido: controlla i campi prima di salvare.");
      }
      return prisma.savedFilter.upsert({
        ...query,
        where: { userId_name: { userId: ctx.user.id, name: args.name } },
        create: { userId: ctx.user.id, name: args.name, params: args.params as object },
        update: { params: args.params as object },
      });
    },
  }),
);

builder.mutationField("deleteSavedFilter", (t) =>
  t.field({
    type: "Boolean",
    args: { filterId: t.arg.id({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.user) throw new Error("Autenticazione richiesta");
      // Stesso difetto trovato dal vivo su deleteList: deleteMany non lancia su
      // zero righe, "true" a prescindere mentirebbe se il filtro non era suo.
      const { count } = await prisma.savedFilter.deleteMany({ where: { id: String(args.filterId), userId: ctx.user.id } });
      if (count === 0) throw new Error("Filtro non trovato");
      return true;
    },
  }),
);
