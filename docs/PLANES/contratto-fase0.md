# Contratto di Fase 0

**Stato:** 2 giri di revisione indipendente, 4 bloccanti corretti · 30/11/2026
**Serve a:** tutti e 7 gli agenti delle ondate 1 e 2
**Piani di riferimento:** [`frontend-rifacimento.md`](frontend-rifacimento.md) · [`visto-e-serie.md`](visto-e-serie.md)

> **Giro 1.** Due agenti in sola lettura hanno trovato 3 bloccanti, diversi fra loro:
> una contraddizione sulla proprietà dei file delle liste, l'assenza di un elenco
> esplicito dei file backend da modificare (che nascondeva un problema più grosso: il
> tipo GraphQL si chiama ancora `MovieSummary`, non `MediaSummary`), e un caso in cui
> "votare implica visto" si contraddice con le serie TV.
>
> **Giro 2** (sulle sole parti corrette). Un quarto bloccante, non visto al primo giro
> da nessuno dei due: la regola su come calcolare `isWatched` per le serie
> contraddiceva quella su cosa può costare una query a lista. Corretto separando due
> definizioni per contesto (lista vs dettaglio) — ha richiesto di riallineare anche la
> spiegazione di un'altra regola che vi si appoggiava, per non lasciare una
> correzione che ne rompe un'altra.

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
// Per una serie "in corso" (es. 2 di 5 stagioni) questa spunta è comunque accesa:
// nelle liste `isWatched` significa "riga presente", non "completata" (§5.4.1).
// Non è "finita", è "ci stai dentro" — il dettaglio mostra il progresso preciso.

// src/components/atoms/RatingBadge.tsx  — ESISTE, va esteso
type RatingBadgeProps = {
  score: number | null;
  variant: "tmdb" | "mine";   // NUOVA, obbligatoria
};
// "tmdb" = voto pubblico, un decimale (7,7). "mine" = tua valutazione, intero (8).
// Devono essere distinguibili a colpo d'occhio: oggi sono identici e si confondono.
```

> **Quale variant usa `MediaCard`** (ambiguità segnalata in revisione): se
> `media.myRating` non è `null`, mostra `variant="mine"` con quel valore. Altrimenti
> `variant="tmdb"` con `media.voteAverage`. Mai due badge insieme: lo spazio della card
> è conteso.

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

### 5.0 Il punto più critico, trovato in revisione: va rinominato un tipo GraphQL esistente

Il codice attuale definisce già un tipo GraphQL, ma si chiama **`MovieSummary`**
(`backend/GraphQL/Models/discover/discover.objects.ts:5`,
`builder.objectRef<MovieSummaryShape>("MovieSummary")`). Il fragment già scritto lato
mobile (`src/gql_crud/media/fragments.ts`) dichiara `fragment MediaSummaryFields on
MediaSummary` — **un tipo che sul server non esiste**. Senza questo rename, le
**quattro** query che usano quel fragment falliscono tutte in validazione, non solo
`discoverMedia`.

**Da rinominare, ovunque in `backend/GraphQL/Models/discover/`:**
`MovieSummaryType` → `MediaSummaryType`, `MovieSummaryShape` → `MediaSummaryShape`,
e la stringa `"MovieSummary"` passata a `objectRef` → `"MediaSummary"`.

### 5.1 File da MODIFICARE (esistono già — non ridichiarare i campi mutation)

| file | cosa cambia |
| ---- | ----------- |
| `discover.types.ts` | rinomina sopra + aggiungi a `MediaSummaryShape`: `overview: string \| null`, `genres: string[]`, `isWatched: boolean`, `seasonsWatched: number \| null` |
| `discover.objects.ts` | rinomina sopra + esponi i 4 campi nuovi |
| `discover.queries.ts` | `discoverMovies` → `discoverMedia`; accetta `mediaType`; sceglie `/discover/movie` o `/discover/tv`; mappa `title`/`name` e `release_date`/`first_air_date` secondo la tabella sotto; aggiunge `overview`, nomi generi, `isWatched`/`seasonsWatched` |
| `favorite/favorite.mutations.ts` | `toggleFavorite` **esiste già** (riga 5): cambia `type: "Favorite"` in `type: MediaSummaryType` (o equivalente) e il `resolve` per restituire un `MediaSummaryShape` completo, non il solo record `Favorite`. **Non dichiararlo una seconda volta** con `builder.mutationField("toggleFavorite", …)`: Pothos lo rifiuterebbe come campo duplicato |
| `favorite/favorite.queries.ts` | **esiste già** come `myFavorites` (riga 4), `type: ["Favorite"]`: **rinomina il campo in `favoriteMedia`** (il mobile lo chiama già così) e cambia il tipo di ritorno in `[MediaSummaryType]` |
| `rating/rating.mutations.ts` | `upsertRating` **esiste già** (riga 5): stessa modifica — restituisce `MediaSummaryShape`, non il record `Rating` |

Dato che una mutation come `toggleFavorite` conosce già `tmdbId`+`mediaType` ma non il
titolo/poster (quelli vivono solo su TMDB), serve una chiamata TMDB anche da queste
mutation per popolare i campi testuali. **Consigliato** un helper condiviso in questa
cartella (es. `buildMediaSummary(tmdbId, mediaType, userId)`) richiamato da
`discoverMedia`, `favoriteMedia`, `listMedia`, `toggleFavorite`, `setWatched`,
`setSeasonsWatched`, `upsertRating` **e `mediaDetails`** — evita di duplicare la stessa
logica 8 volte. La scelta del nome/forma esatta dell'helper è tua: nessun altro agente
tocca questa cartella.

> **`mediaDetails` non va escluso dall'arricchimento per-utente — bloccante trovato in
> revisione.** Senza, sia il titolo principale sia ogni elemento di `similar[]`
> tornerebbero con `isFavorite: false`, `myRating: null`, `isWatched: false` di
> default. Poiché `MediaSummary` ha `keyFields: ["tmdbId","mediaType"]` lato Apollo
> (§7, punto 5), un `similar[]` che contiene un titolo già nei preferiti **spegnerebbe
> silenziosamente quella stella in tutte le schermate aperte**, senza che l'utente
> abbia toccato nulla — lo stesso meccanismo che rende utile la §3.1 diventa un danno
> se il dato sorgente è incompleto. Il batch su `Favorite`/`Rating`/`Watched` va fatto
> per il titolo principale **e** per ciascuno dei `tmdbId` in `similar[]`, nella stessa
> chiamata batch, non con N query separate.

### 5.2 File da CREARE

```graphql
# davvero nuove (non esistono in nessuna forma):
mediaDetails(tmdbId: Int!, mediaType: MediaType!): MediaDetail
listMedia(listId: ID!): [MediaSummary!]!
setWatched(tmdbId: Int!, mediaType: MediaType!, watched: Boolean!): MediaSummary!
setSeasonsWatched(tmdbId: Int!, seasons: Int!): MediaSummary!
```

`favoriteMedia` **non** è in questo elenco: è una rinomina di `myFavorites`, vedi 5.1.

| file | contenuto |
| ---- | --------- |
| `GraphQL/Models/watched/watched.mutations.ts` | `setWatched`, `setSeasonsWatched` — vedi regole in 5.4 |
| `GraphQL/Models/watched/index.ts` | `import "./watched.mutations";` |
| `GraphQL/Models/index.ts` | aggiungi `import "./watched";` (file esistente, riga 6 circa — oggi importa `user,rating,favorite,list,listItem,savedFilter,discover`) |
| `GraphQL/Models/list/list.queries.ts` *(esteso)* | `listMedia(listId)` — verifica che l'utente sia il proprietario (il modello di accesso condiviso arriva nel giro 3, per ora resta `userId` semplice) |
| `GraphQL/Models/discover/discover.queries.ts` *(esteso)* | `mediaDetails` |
| `prisma/schema.prisma` | modello `Watched` sotto, poi `npx prisma migrate dev` |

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

### 5.3 Mappatura TMDB — misurata il 29/11/2026, non ricordata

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

### 5.4 Regole non negoziabili

1. **`isWatched` ha due definizioni diverse a seconda di dove viene calcolato — non
   un'unica formula.** Trovata in revisione una contraddizione: questa regola diceva
   "calcolato da `seasonsWatched >= totalSeasons`" mentre la regola 5 vieta di leggere
   `totalSeasons` proprio nelle query a lista che devono restituire `isWatched`
   (`discoverMedia`, `favoriteMedia`, `listMedia`). Le due cose non possono stare
   insieme: risolto separando i due contesti.

   - **Ogni oggetto `MediaSummary`, ovunque compaia**: `isWatched` per una serie
     significa **"esiste una riga `Watched`"** — stesso test già usato per
     `isFavorite`, nessuna chiamata TMDB aggiuntiva. È un'approssimazione voluta:
     include anche le serie "in corso", non solo quelle completate. Per i film non
     cambia nulla (riga presente = visto, era già così).
   - **Solo l'oggetto `MediaDetail` di primo livello** (il titolo che si sta aprendo,
     non i suoi `similar[]`): qui `totalSeasons` è già nella stessa risposta TMDB
     (nessun costo aggiuntivo), quindi `isWatched` resta preciso per una serie:
     `seasonsWatched >= totalSeasons`.

   > **Il confine è per TIPO, non per nome di query** — trovato in revisione: la
   > versione precedente diceva "nelle query a lista" vs "in `mediaDetails`", ma
   > `mediaDetails.similar[]` restituisce oggetti `MediaSummary`, cioè la stessa forma
   > usata da `discoverMedia`. Letta alla lettera, quella versione avrebbe fatto
   > calcolare il test preciso anche per i ~20 titoli simili — cioè `totalSeasons` per
   > ciascuno, la stessa chiamata-per-titolo che questa regola esiste per vietare, solo
   > spostata dentro `mediaDetails` invece che dentro `discoverMedia`. **Il test
   > economico vale per ogni `MediaSummary` senza eccezioni; solo il `MediaDetail` di
   > primo livello usa quello preciso.**

   In nessuno dei due casi `isWatched` è **salvato**: cambia solo da dove legge il
   dato con cui si calcola, mai la regola di fondo (mai un valore che TMDB può rendere
   disincronizzato).

2. **`setSeasonsWatched` rifiuta** un valore superiore alle stagioni reali, leggendo il
   totale da TMDB (`getTvSeasonCount` o simile, cache-abile in `tmdb.ts` come
   `tmdbGet`). **Se TMDB non risponde o il totale non è determinabile, la mutation
   rifiuta con un errore esplicito** ("impossibile verificare il numero di stagioni,
   riprova") — non accetta mai il valore alla cieca. Trovato in revisione: il
   contratto precedente non diceva cosa fare in questo caso.

3. **`setWatched` si comporta diversamente per film e serie**, e va specificato perché
   il contratto precedente non lo diceva (trovato in revisione):
   - `watched: false` → **elimina** la riga `Watched` (stesso pattern già usato per
     `Favorite`: la riga esiste = vero).
   - `watched: true` su un **film** → crea la riga con `seasonsWatched: null`.
   - `watched: true` su una **serie** → crea/aggiorna la riga con
     `seasonsWatched` pari al totale reale (letto da TMDB): equivale a "segna tutte le
     stagioni come viste". **Stesso fallback della regola 2**: se il totale non è
     determinabile, rifiuta con lo stesso errore esplicito — non un comportamento a
     parte da reinventare qui.

4. **`upsertRating` crea anche la riga `Watched`, ma SOLO per i film.** Per le serie,
   votare **non** crea né tocca la riga `Watched`: il progresso si aggiorna solo con
   `setSeasonsWatched`.

   > **Motivo, riallineato dopo la correzione della regola 1** (la spiegazione
   > precedente — "altrimenti `isWatched` resterebbe falso" — non vale più, perché ora
   > nelle liste `isWatched` è "riga presente", quindi quella riga risulterebbe
   > *vista*, non il contrario). Il vero motivo è un altro: creare la riga da un voto
   > mostrerebbe la card con la spunta "visto" mentre il dettaglio della stessa serie
   > direbbe "0 di N stagioni" — scheda e dettaglio in contraddizione fra loro,
   > indipendentemente da quale formula calcola `isWatched`. Va commentato nel resolver:
   > è un'asimmetria che sorprende chi legge senza il commento.

5. **`totalSeasons` non entra in `MediaSummary`**: TMDB non lo include negli elenchi,
   servirebbe una chiamata per ogni card.

6. **`setSeasonsWatched(tmdbId, seasons)` non riceve `mediaType` di proposito**: ha senso
   solo per le serie (un film non ha stagioni), quindi il resolver assume sempre `TV`.
   Non è un'omissione — va solo tenuto a mente, perché il mobile non lo passa mai
   (`src/gql_crud/watched/mutations.ts`, già scritto, coerente con questo).

---

## 6. Proprietà dei file — ondata 2

| agente | possiede | non tocca |
| ------ | -------- | --------- |
| Scopri | `organisms/DiscoverScreen.tsx`, `app/(tabs)/discover.tsx` | tutto il resto |
| Preferiti | `organisms/FavoritesScreen.tsx`, `app/(tabs)/favorites.tsx` | tutto il resto |
| Liste | `organisms/ListsScreen.tsx`, `organisms/ListDetailScreen.tsx` | tutto il resto |
| Dettaglio | `organisms/MediaDetailScreen.tsx`, `app/movie/[id].tsx` | tutto il resto |

> **Corretto in revisione — contraddizione trovata.** La versione precedente
> assegnava all'agente Liste anche `app/(tabs)/lists/index.tsx` e `[listId].tsx`, ma la
> §2 li dichiara già scritti e intoccabili. Quei due file sono wrapper sottili che
> compongono `ListsScreen`/`ListDetailScreen` passando le props giuste: **l'agente
> Liste non li tocca**, lavora solo sugli organism.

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

### Controlli sulla base, da fare prima di iniziare

Come prescritto dal metodo (regola 10), ogni agente verifica di essere partito dalla
versione giusta — e **si ferma se non la trova**. I primi due esistevano già ma
bastavano solo a verificare il rename `Movie*→Media*`, non lo stato reale della base:
in revisione sono stati aggiunti il terzo e il quarto.

1. `git log --oneline -1` mostra un commit uguale o successivo a quello consegnato nel
   tuo mandato specifico (te lo scrivo io al lancio — non "l'ultimo", non "il tuo")
2. `mobile/src/gql_crud/media/fragments.ts` esiste e contiene `isWatched`
3. `mobile/src/types/domain.ts` esporta `MediaSummary` (non `MovieSummary`)
4. `cd mobile && npx tsc --noEmit` non produce errori
5. **Solo per l'agente backend**: `mobile/src/utils/apolloClient.ts` contiene
   `keyFields: ["tmdbId", "mediaType"]` su `MediaSummary` — è il meccanismo su cui si
   fonda l'intera promessa della §3.1 (mettere un preferito si aggiorna da solo
   ovunque); se manca, l'intero giro perde il suo scopo principale e vale la pena
   fermarsi a dirlo prima di scrivere una riga di resolver.
