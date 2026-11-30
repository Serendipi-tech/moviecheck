# Contratto di Fase 0

**Stato:** scritto, in attesa di revisione · 29/11/2026
**Serve a:** tutti e 6 gli agenti delle ondate 1 e 2
**Piani di riferimento:** [`frontend-rifacimento.md`](frontend-rifacimento.md) · [`visto-e-serie.md`](visto-e-serie.md)

---

## 1. A cosa serve questo documento

Fissa **props, tipi e forma delle query prima che gli agenti partano**. Senza, il
lavoro sarebbe una catena: chi scrive `MediaCard` dovrebbe inventarsi le props di
`PosterImage`, e all'unione non combacerebbero.

Fissa anche **chi possiede quale file**: ogni file che più agenti toccherebbero è stato
scritto qui una volta sola, così nessuno può sovrascrivere il lavoro di un altro.

> **Questo documento prevale sul codice segnaposto.** Dove un file esistente contraddice
> queste specifiche, valgono queste specifiche: quel file è uno scheletro messo lì solo
> per tenere la base compilabile.

---

## 2. Cosa è già stato scritto (non va rifatto)

| file | contenuto |
| ---- | --------- |
| `src/types/domain.ts` | `MediaType`, `MediaRef`, `MediaSummary`, `MediaDetail`, `CastMember`, `ListSummary`, … |
| `src/gql_crud/media/fragments.ts` | fragment `MediaSummaryFields` — **usarlo, non riscrivere i campi** |
| `src/gql_crud/{discover,favorite,list,rating,watched,user,savedFilter}/` | tutte le query e mutation |
| `src/utils/hooks/` | `useDiscover`, `useMediaDetails`, `useFavorites`, `useListMedia`, `useWatched`, `useLists`, `useRatings`, `useAuth` |
| `src/utils/generic_function.ts` | `tmdbImageUrl`, `extractYear`, `clampSeasons`, `formatRuntime` |
| `src/utils/apolloClient.ts` | cache con `keyFields` su `MediaSummary` |
| `src/i18n/locales/it.json` | **tutte** le chiavi necessarie alle 4 schermate |
| `app/(tabs)/lists/` | stack annidato: `_layout`, `index`, `[listId]` |

### Regola che ne discende

> **Nessun agente tocca questi file.** Se ti manca una chiave i18n, un tipo o una
> query: **fermati e chiedi**, non aggiungerla. Due agenti che aggiungono una chiave
> allo stesso JSON si sovrascrivono a vicenda, e chi ha consegnato per primo non può
> accorgersene.

---

## 3. Tre decisioni prese scrivendo il contratto

### 3.1 Le mutation restituiscono `MediaSummary`, non `Favorite`/`Rating`

`toggleFavorite`, `setWatched`, `setSeasonsWatched` e `upsertRating` restituiscono un
`MediaSummary`. Insieme a `keyFields: ["tmdbId", "mediaType"]` in `apolloClient.ts`,
questo fa sì che **Apollo aggiorni da solo lo stesso titolo in tutte le schermate
aperte**: metti un film fra i preferiti da Scopri e la stella cambia anche altrove,
senza refetch e senza codice.

La risposta chiede solo i campi cambiati (`tmdbId`, `mediaType`, `isFavorite`), non
l'intero oggetto.

### 3.2 Niente `mediaByIds`: due query specifiche

I piani prevedevano una query generica `mediaByIds(items)`. **Sostituita** da
`favoriteMedia` e `listMedia(listId)`.

Il motivo: il backend conosce già i preferiti dell'utente. Mandarglieli al client per
farseli rispedire indietro è un viaggio di rete inutile.

### 3.3 Gli hook stanno tutti in Fase 0

Non solo i nuovi. `useFavorites` lo usano tre schermate e `useLists` due: se fossero
stati lasciati agli agenti, due di loro avrebbero modificato lo stesso file.

---

## 3-bis. Vocabolario visivo — obbligatorio per tutti

Il contratto fissa i dati; questo fissa l'aspetto. **Nessun agente scrive una misura o
un colore grezzo.**

### Tipografia: si scrive il ruolo, non la misura

| classe | uso | px |
| ------ | --- | -- |
| `text-display` | titolo di un contenuto (dettaglio) | 28 |
| `text-screen` | titolo di schermata | 24 |
| `text-section` | titolo di sezione / accordion | 18 |
| `text-card` | titolo dentro una card | 15 |
| `text-body` | testo corrente, trame | 14 |
| `text-caption` | metadati: anno, tipo, ruolo | 12 |

> **Vietato** `text-xs`, `text-sm`, `text-lg`, `text-2xl`… Il codice esistente è già
> stato migrato: non ne resta nemmeno uno, e un `grep` lo dimostra.

### Colori: solo da `theme/palette.js`

Oltre a quelli noti (`background`, `surface`, `surfaceAlt`, `border`, `text`, `muted`,
`primary`), ora esistono:

| token | quando |
| ----- | ------ |
| `danger` | azioni distruttive — **non** usare `primary`, che è il marchio |
| `disabled`, `textDisabled` | controlli non attivi |
| `placeholder` | sfondo di un poster che TMDB non ha |
| `overlay` | velo sopra un backdrop, perché il testo resti leggibile |

### Il componente `Screen` avvolge ogni schermata

```ts
type ScreenProps = {
  children: ReactNode;
  title?: string;                 // reso con text-screen, uguale ovunque
  flush?: boolean;                // toglie il margine laterale (griglie a tutta larghezza)
  edges?: readonly Edge[];        // default ["top"]; il dettaglio usa ["top","bottom"]
};
```

Risolve tre cose in un posto solo: **safe area** (prima non applicata da nessuna parte:
col notch il titolo finiva sotto la barra di stato), sfondo, e margine laterale — che
variava fra `p-3`, `p-4` e `p-6`.

> Le schermate **non** scelgono più il proprio padding né il proprio sfondo.

---

## 4. Specifiche dei componenti — ondata 1, agente «atoms» e agente «molecole»

### Atoms

```ts
// src/components/atoms/PosterImage.tsx
type PosterImageProps = {
  path: string | null;
  size?: PosterSize;          // default "w342"; tipo da generic_function.ts
  className?: string;
};
// Proporzioni TMDB 2:3. Se path è null mostra un riquadro neutro con l'iniziale
// del titolo o un'icona — MAI uno spazio vuoto che fa collassare la griglia.

// src/components/atoms/BackdropImage.tsx
type BackdropImageProps = {
  path: string | null;
  size?: BackdropSize;        // default "w780"
};
// Proporzioni 16:9.

// src/components/atoms/GenreTag.tsx
type GenreTagProps = { label: string };

// src/components/atoms/WatchedMark.tsx
type WatchedMarkProps = { watched: boolean };
// Indicatore discreto (spunta), non un bottone: sulla card lo spazio è già conteso.

// src/components/atoms/RatingBadge.tsx  — ESISTE, va esteso
type RatingBadgeProps = {
  score: number | null;
  variant: "tmdb" | "mine";   // NUOVA, obbligatoria
};
// "tmdb" = voto pubblico, un decimale (7,7). "mine" = tua valutazione, intero (8).
// Devono essere distinguibili a colpo d'occhio: oggi sono identici e si confondono.
```

### Molecules

```ts
// src/components/molecules/MediaCard.tsx  — ESISTE in forma minima, da rifare
type MediaCardProps = {
  media: MediaSummary;
  onPress: () => void;
  onToggleFavorite: () => void;
};
// Poster · titolo · anno · tipo · RatingBadge · overview troncata a 2 righe ·
// stella preferito · WatchedMark. Pensata per una griglia a 2 colonne.

// src/components/molecules/MediaPosterThumb.tsx
type MediaPosterThumbProps = { media: MediaSummary; onPress: () => void };
// Solo poster + titolo, per lo scroll orizzontale dei titoli simili.

// src/components/molecules/AccordionSection.tsx
type AccordionSectionProps = {
  title: string;
  children: React.ReactNode;
  initiallyOpen?: boolean;    // default false
};
// GENERICO: niente di specifico ai film. Intestazione premibile + chevron.

// src/components/molecules/CastMemberCard.tsx
type CastMemberCardProps = { member: CastMember };
// Foto tonda (ProfileSize "w185") + nome + personaggio.

// src/components/molecules/GenreList.tsx
type GenreListProps = { genres: string[] };

// src/components/molecules/SeasonStepper.tsx
type SeasonStepperProps = {
  watched: number;
  total: number;
  onChange: (seasons: number) => void;
};
// Limitato a 0..total: i bottoni si disabilitano ai bordi.
// Usare clampSeasons() per il valore mostrato — TMDB può correggere
// il totale al ribasso e produrre "5 di 4".
```

### Organism condiviso

```ts
// src/components/organisms/MediaGrid.tsx
type MediaGridProps = {
  items: MediaSummary[];
  loading: boolean;
  emptyLabel: string;
  onSelectMedia: (tmdbId: number, mediaType: MediaType) => void;
  onToggleFavorite: (tmdbId: number, mediaType: MediaType) => void;
};
// FlatList numColumns={2}. La usano Scopri, Preferiti e Lista:
// è l'unico modo per non scrivere tre volte la stessa griglia.
```

---

## 5. Specifiche backend — ondata 1, agente «backend»

### Query

```graphql
discoverMedia(
  mediaType: MediaType!
  withGenres: [Int!]
  year: Int
  withWatchProviders: [Int!]
  sortBy: String
  page: Int
): [MediaSummary!]!

mediaDetails(tmdbId: Int!, mediaType: MediaType!): MediaDetail
favoriteMedia: [MediaSummary!]!
listMedia(listId: ID!): [MediaSummary!]!
```

### Mutation

```graphql
toggleFavorite(tmdbId: Int!, mediaType: MediaType!): MediaSummary!
setWatched(tmdbId: Int!, mediaType: MediaType!, watched: Boolean!): MediaSummary!
setSeasonsWatched(tmdbId: Int!, seasons: Int!): MediaSummary!
upsertRating(tmdbId: Int!, mediaType: MediaType!, score: Int!, note: String): MediaSummary!
```

### Modello Prisma da aggiungere

```prisma
model Watched {
  id             String    @id @default(cuid())
  userId         String
  user           User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  tmdbId         Int
  mediaType      MediaType
  seasonsWatched Int?
  watchedAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  @@unique([userId, tmdbId, mediaType])
}
```

### Mappatura TMDB — misurata il 29/11/2026, non ricordata

| concetto | film | serie |
| -------- | ---- | ----- |
| endpoint | `/discover/movie` | `/discover/tv` |
| titolo | `title` | `name` |
| data | `release_date` | `first_air_date` |
| filtro anno | `primary_release_year` | **`first_air_date_year`** |
| durata | `runtime` | — |
| stagioni | — | `number_of_seasons` *(solo nel dettaglio)* |
| generi | `/genre/movie/list` (19) | `/genre/tv/list` (16, **id diversi in parte**) |

Il dettaglio usa **una sola** chiamata con `append_to_response=credits,videos,similar`.

### Regole non negoziabili

1. **`isWatched` per le serie è calcolato**, non salvato: `seasonsWatched >= totalSeasons`.
   Salvarlo lo farebbe andare fuori sincrono quando TMDB aggiunge una stagione.
2. **`setSeasonsWatched` rifiuta** un valore superiore alle stagioni reali, leggendo il
   totale da TMDB (la cache di `tmdb.ts` evita quasi sempre la chiamata).
3. **`upsertRating` crea anche la riga `Watched`** se manca — votare implica aver visto.
   Va commentato nel resolver: è un effetto collaterale che sorprende chi legge.
4. **`totalSeasons` non entra in `MediaSummary`**: TMDB non lo include negli elenchi,
   servirebbe una chiamata per ogni card.

---

## 6. Proprietà dei file — ondata 2

| agente | possiede | non tocca |
| ------ | -------- | --------- |
| Scopri | `organisms/DiscoverScreen.tsx`, `app/(tabs)/discover.tsx` | tutto il resto |
| Preferiti | `organisms/FavoritesScreen.tsx`, `app/(tabs)/favorites.tsx` | tutto il resto |
| Liste | `organisms/ListsScreen.tsx`, `organisms/ListDetailScreen.tsx`, `app/(tabs)/lists/index.tsx`, `app/(tabs)/lists/[listId].tsx` | tutto il resto |
| Dettaglio | `organisms/MediaDetailScreen.tsx`, `app/movie/[id].tsx` | tutto il resto |

**Agente Liste — vincolo dal giro successivo:** le liste diventeranno condivisibili fra
amici. Non dare per scontato nel codice che ogni lista sia tua: niente etichette fisse
«Le mie liste» sulle singole righe, e struttura che regga l'aggiunta di un proprietario.

---

## 7. Stato della base consegnata agli agenti

| | |
| --- | --- |
| `tsc --noEmit` mobile | **verde** |
| app avviabile | **sì** |
| query nuove funzionanti | **no** — il backend le implementa nell'ondata 1 |

> Fino a quando l'agente backend non consegna, le schermate che interrogano
> `discoverMedia` o `favoriteMedia` ricevono un errore dal server. **È previsto.**
> L'agente «fondamenta UI» costruisce componenti e non dipende da dati reali; la
> verifica visiva avviene dopo l'unione delle due consegne.

### Due controlli sulla base, da fare prima di iniziare

Come prescritto dal metodo (regola 10), ogni agente verifica di essere partito dalla
versione giusta — e **si ferma se non la trova**:

1. `mobile/src/gql_crud/media/fragments.ts` esiste e contiene `isWatched`
2. `mobile/src/types/domain.ts` esporta `MediaSummary` (non `MovieSummary`)
