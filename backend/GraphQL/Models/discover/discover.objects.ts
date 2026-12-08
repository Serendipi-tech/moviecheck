import { builder } from "../../Builder";
import { MediaTypeEnum, PersonRoleEnum } from "../../enum";
import type {
  CastMemberShape,
  CatalogGenreShape,
  CatalogWatchProviderShape,
  CountryShape,
  KeywordShape,
  LanguageShape,
  MediaDetailShape,
  MediaSummaryShape,
  PersonCreditShape,
  PersonDetailShape,
  PersonShape,
  WatchProviderShape,
} from "./discover.types";

// Forma minima embeddata nella card — distinta da WatchProviderType (catalogo filtri, §4/§6).
export const MediaWatchProviderType = builder.objectRef<WatchProviderShape>("MediaWatchProvider").implement({
  fields: (t) => ({
    name: t.exposeString("name"),
    logoPath: t.exposeString("logoPath", { nullable: true }),
  }),
});

export const MediaSummaryType = builder.objectRef<MediaSummaryShape>("MediaSummary").implement({
  fields: (t) => ({
    tmdbId: t.exposeInt("tmdbId"),
    mediaType: t.expose("mediaType", { type: MediaTypeEnum }),
    title: t.exposeString("title"),
    overview: t.exposeString("overview", { nullable: true }),
    posterPath: t.exposeString("posterPath", { nullable: true }),
    releaseYear: t.exposeInt("releaseYear", { nullable: true }),
    voteAverage: t.exposeFloat("voteAverage", { nullable: true }),
    genres: t.field({ type: ["String"], resolve: (summary) => summary.genres }),
    myRating: t.exposeFloat("myRating", { nullable: true }),
    isFavorite: t.exposeBoolean("isFavorite"),
    isWatched: t.exposeBoolean("isWatched"),
    seasonsWatched: t.exposeInt("seasonsWatched", { nullable: true }),
    watchProviders: t.field({ type: [MediaWatchProviderType], resolve: (summary) => summary.watchProviders }),
    productionCountries: t.field({ type: ["String"], resolve: (summary) => summary.productionCountries }),
    listCount: t.exposeInt("listCount"),
    runtimeMinutes: t.exposeInt("runtimeMinutes", { nullable: true }),
    totalSeasons: t.exposeInt("totalSeasons", { nullable: true }),
    totalEpisodes: t.exposeInt("totalEpisodes", { nullable: true }),
  }),
});

export const CastMemberType = builder.objectRef<CastMemberShape>("CastMember").implement({
  fields: (t) => ({
    tmdbId: t.exposeInt("tmdbId"),
    name: t.exposeString("name"),
    character: t.exposeString("character", { nullable: true }),
    profilePath: t.exposeString("profilePath", { nullable: true }),
  }),
});

export const MediaDetailType = builder.objectRef<MediaDetailShape>("MediaDetail").implement({
  fields: (t) => ({
    tmdbId: t.exposeInt("tmdbId"),
    mediaType: t.expose("mediaType", { type: MediaTypeEnum }),
    title: t.exposeString("title"),
    overview: t.exposeString("overview", { nullable: true }),
    posterPath: t.exposeString("posterPath", { nullable: true }),
    releaseYear: t.exposeInt("releaseYear", { nullable: true }),
    voteAverage: t.exposeFloat("voteAverage", { nullable: true }),
    genres: t.field({ type: ["String"], resolve: (detail) => detail.genres }),
    myRating: t.exposeFloat("myRating", { nullable: true }),
    isFavorite: t.exposeBoolean("isFavorite"),
    isWatched: t.exposeBoolean("isWatched"),
    seasonsWatched: t.exposeInt("seasonsWatched", { nullable: true }),
    watchProviders: t.field({ type: [MediaWatchProviderType], resolve: (detail) => detail.watchProviders }),
    productionCountries: t.field({ type: ["String"], resolve: (detail) => detail.productionCountries }),
    listCount: t.exposeInt("listCount"),
    backdropPath: t.exposeString("backdropPath", { nullable: true }),
    runtimeMinutes: t.exposeInt("runtimeMinutes", { nullable: true }),
    totalSeasons: t.exposeInt("totalSeasons", { nullable: true }),
    totalEpisodes: t.exposeInt("totalEpisodes", { nullable: true }),
    tagline: t.exposeString("tagline", { nullable: true }),
    trailerYoutubeKey: t.exposeString("trailerYoutubeKey", { nullable: true }),
    cast: t.field({ type: [CastMemberType], resolve: (detail) => detail.cast }),
    director: t.field({ type: CastMemberType, nullable: true, resolve: (detail) => detail.director }),
    similar: t.field({ type: [MediaSummaryType], resolve: (detail) => detail.similar }),
  }),
});

// ---------------------------------------------------------------------------
// Cataloghi filtro (§6) — Genre, WatchProvider, Country, Language, Person, Keyword.
// ---------------------------------------------------------------------------

export const GenreType = builder.objectRef<CatalogGenreShape>("Genre").implement({
  fields: (t) => ({
    id: t.exposeInt("id"),
    name: t.exposeString("name"),
  }),
});

export const WatchProviderType = builder.objectRef<CatalogWatchProviderShape>("WatchProvider").implement({
  fields: (t) => ({
    id: t.exposeInt("id"),
    name: t.exposeString("name"),
    logoPath: t.exposeString("logoPath", { nullable: true }),
    displayPriority: t.exposeInt("displayPriority"),
  }),
});

export const CountryType = builder.objectRef<CountryShape>("Country").implement({
  fields: (t) => ({
    code: t.exposeString("code"),
    name: t.exposeString("name"),
  }),
});

export const LanguageType = builder.objectRef<LanguageShape>("Language").implement({
  fields: (t) => ({
    code: t.exposeString("code"),
    name: t.exposeString("name"),
  }),
});

const PersonDepartmentEnum = builder.enumType("PersonDepartment", {
  values: ["ACTING", "DIRECTING", "OTHER"] as const,
});

export const PersonType = builder.objectRef<PersonShape>("Person").implement({
  fields: (t) => ({
    id: t.exposeInt("id"),
    name: t.exposeString("name"),
    profilePath: t.exposeString("profilePath", { nullable: true }),
    department: t.expose("department", { type: PersonDepartmentEnum }),
  }),
});

export const KeywordType = builder.objectRef<KeywordShape>("Keyword").implement({
  fields: (t) => ({
    id: t.exposeInt("id"),
    name: t.exposeString("name"),
  }),
});

// Filmografia nella modale persona (§ dettaglio): titolo minimo, non un MediaSummary completo.
export const PersonCreditType = builder.objectRef<PersonCreditShape>("PersonCredit").implement({
  fields: (t) => ({
    tmdbId: t.exposeInt("tmdbId"),
    mediaType: t.expose("mediaType", { type: MediaTypeEnum }),
    title: t.exposeString("title"),
    posterPath: t.exposeString("posterPath", { nullable: true }),
    releaseYear: t.exposeInt("releaseYear", { nullable: true }),
  }),
});

export const PersonDetailType = builder.objectRef<PersonDetailShape>("PersonDetail").implement({
  fields: (t) => ({
    id: t.exposeInt("id"),
    name: t.exposeString("name"),
    profilePath: t.exposeString("profilePath", { nullable: true }),
    credits: t.field({ type: [PersonCreditType], resolve: (person) => person.credits }),
  }),
});

// Argomento di discoverMedia per il filtro persone: { id, role } — ruolo deduce with_cast/with_crew (§6).
export const PersonFilterInput = builder.inputType("PersonFilterInput", {
  fields: (t) => ({
    id: t.int({ required: true }),
    role: t.field({ type: PersonRoleEnum, required: true }),
  }),
});
