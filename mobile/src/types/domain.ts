export type MediaType = "MOVIE" | "TV";

/** Uno degli avatar precaricati nell'app: mai un upload, solo questi id fissi. */
export type AvatarId =
  | "CIAK"
  | "POPCORN"
  | "CINEPRESA"
  | "TESCHIO"
  | "CORONA"
  | "ASTRONAUTA"
  | "ROBOT"
  | "GATTO_NERO"
  | "GUFO"
  | "FANTASMA"
  | "STREGA"
  | "ALIENO"
  | "FARFALLA"
  | "SOLE"
  | "PALLONCINO";

export type User = {
  id: string;
  email: string;
  username: string;
  displayName: string | null;
  avatarId: AvatarId | null;
  /** Id TMDB: precompila il filtro piattaforma in Scopri, non lo vincola. */
  preferredWatchProviderIds: number[];
};

/** Un'altra persona (ricerca, amici, membri di una lista): mai l'email (amici-liste-condivise.md §5). */
export type PublicUser = {
  id: string;
  username: string;
  displayName: string | null;
  avatarId: AvatarId | null;
};

export type AuthPayload = {
  token: string;
  user: User;
};

/** Riferimento a un contenuto TMDB: è così che il nostro DB lo collega, senza copiarlo. */
export type MediaRef = {
  tmdbId: number;
  mediaType: MediaType;
};

/** Forma minima per l'embedding in MediaSummary — distinta da WatchProvider (catalogo filtri). */
export type WatchProviderShape = { name: string; logoPath: string | null };

/** Scheda sintetica: quanto basta a una card in griglia. Vale sia per i film sia per le serie. */
export type MediaSummary = MediaRef & {
  title: string;
  overview: string | null;
  posterPath: string | null;
  releaseYear: number | null;
  voteAverage: number | null;
  genres: string[];
  myRating: number | null;
  isFavorite: boolean;
  isWatched: boolean;
  /** null per i film; per le serie quante stagioni hai visto */
  seasonsWatched: number | null;
  /** sempre un array, mai null: nessun dato è un fatto, non un'informazione mancante */
  watchProviders: WatchProviderShape[];
  /** codici ISO 3166-1, da origin_country — mai production_countries (contratto-filtri-icone.md §3) */
  productionCountries: string[];
  /** In quante liste mie (possedute o condivise con me) compare questo titolo. */
  listCount: number;
  /** Durata film, o di un episodio per le serie. Può mancare (TMDB non sempre lo riporta). */
  runtimeMinutes: number | null;
  /** Solo serie: stagioni/episodi totali prodotti, non quanti visti dall'utente. */
  totalSeasons: number | null;
  totalEpisodes: number | null;
};

export type CastMember = {
  tmdbId: number;
  name: string;
  character: string | null;
  profilePath: string | null;
};

/** Scheda completa: tutto MediaSummary più i campi che servono solo al dettaglio. */
export type MediaDetail = MediaSummary & {
  backdropPath: string | null;
  tagline: string | null;
  trailerYoutubeKey: string | null;
  cast: CastMember[];
  /** null sulle serie quando TMDB non riporta un "Director" a livello di show. */
  director: CastMember | null;
  similar: MediaSummary[];
};

/** Titolo minimo per la filmografia nella modale persona: non un MediaSummary completo. */
export type PersonCredit = {
  tmdbId: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  releaseYear: number | null;
};

export type PersonDetail = {
  id: number;
  name: string;
  profilePath: string | null;
  credits: PersonCredit[];
};

export type Rating = {
  id: string;
  tmdbId: number;
  mediaType: MediaType;
  score: number;
  note: string | null;
};

export type ListSummary = {
  id: string;
  name: string;
  itemCount: number;
  /** Due liste di proprietari diversi possono chiamarsi uguale: l'interfaccia distingue di chi è. */
  isOwner: boolean;
  /** Solo il proprietario la può cambiare: nasconde la lista dalla pagina liste di un amico. */
  isPrivate: boolean;
  owner: PublicUser;
  members: PublicUser[];
};

/** Riga della sheet "aggiungi a una lista": basta sapere se il titolo c'è già. */
export type ListMembershipSummary = {
  id: string;
  name: string;
  itemCount: number;
  containsItem: boolean;
};

export type SavedFilter = {
  id: string;
  name: string;
  params: Record<string, unknown>;
};

export type WatchProvider = { id: number; name: string; logoPath: string | null; displayPriority: number };
export type Genre = { id: number; name: string };
export type Country = { code: string; name: string };
export type Language = { code: string; name: string };
export type Person = { id: number; name: string; profilePath: string | null; department: "ACTING" | "DIRECTING" | "OTHER" };
export type Keyword = { id: number; name: string };

/** Valore completo che FilterPanel edita: nessun campo opzionale, sempre un valore neutro. */
export type DiscoverFilters = {
  genreIds: number[];
  watchProviderIds: number[];
  yearFrom: number | null;
  yearTo: number | null;
  personIds: { id: number; role: "CAST" | "CREW" }[];
  keywordIds: number[];
  runtimeMin: number | null;
  runtimeMax: number | null;
  voteMin: number | null;
  originalLanguage: string | null;
  originCountries: string[];
  sortBy: string;
  onlyUnwatched: boolean;
};

/** `DiscoverFilters` + `mediaType`: la forma di `SavedFilter.params` (contratto-filtri-icone.md §6). */
export type DiscoverFiltersShape = DiscoverFilters & { mediaType: MediaType };
