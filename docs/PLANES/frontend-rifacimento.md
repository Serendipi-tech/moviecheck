# Rifacimento frontend Moviecheck

**Stato:** bozza da revisionare · 29/11/2026
**Metodo applicato:** [`docs/metodo-agenti/METODO.md`](../metodo-agenti/METODO.md) v2.0
**Integra:** [`visto-e-serie.md`](visto-e-serie.md) · **Prepara:** [`amici-liste-condivise.md`](amici-liste-condivise.md)

---

## 1. Perché

Le fondamenta tecniche sono finite e verificate end-to-end: Expo + Expo Router +
NativeWind lato mobile, GraphQL/Pothos + Prisma lato backend, Postgres su Supabase,
TMDB reale. Signup, login, preferiti e `discoverMovies` sono stati provati contro i
servizi veri, non simulati.

Il **frontend però è fatto di segnaposto**: mostra dati, non contenuti.

| file | cosa mostra oggi |
| ---- | ---------------- |
| `molecules/MovieCard.tsx` | titolo + anno in testo. **Nessuna immagine, nessuna descrizione** |
| `organisms/FavoritesScreen.tsx` | `"Film #603"` — il tipo GraphQL `Favorite` espone solo `tmdbId`, quindi non c'è proprio il dato per fare di meglio |
| `organisms/ListsScreen.tsx` | nome e conteggio delle liste. **Non esiste alcuna schermata per vedere cosa c'è dentro una lista** |
| `organisms/MovieDetailScreen.tsx` | `"Film #id"` + due bottoni di test |
| `backend/.../discover` | `discoverMovies` non espone `overview` né i generi; nessuna query di dettaglio; **solo film, mai serie** |

**Obiettivo:** film e serie devono mostrare poster, descrizioni e tutto ciò che serve a
riconoscerli e sceglierli — e si deve poter segnare cosa si è già visto.

### Confini di questo giro

| dentro | fuori |
| ------ | ----- |
| poster e descrizioni ovunque | filtri avanzati → [`filtri-ricerca.md`](filtri-ricerca.md) *(giro 2)* |
| schermata dettaglio completa | ricerca testuale |
| schermata contenuto di una lista | amici e liste condivise → [`amici-liste-condivise.md`](amici-liste-condivise.md) *(giro 3)* |
| **supporto serie TV** → [`visto-e-serie.md`](visto-e-serie.md) | |
| **"visto" + stagioni viste** → idem | |

I filtri sono la ragion d'essere dell'app secondo `preliminare.md`, ma filtrare per poi
vedere schede vuote non serve a nulla: vengono **subito dopo** questo giro, non per
ultimi. La mappa generi id → nome costruita qui è esattamente quella che servirà al
pannello filtri.

> **Vincolo che arriva dal giro successivo.** Le liste diventeranno condivisibili fra
> amici. `ListsScreen` e `ListDetailScreen` vanno quindi scritte sapendo che una lista
> potrà avere un **proprietario diverso da te** e dei **membri** — non per
> implementarlo ora, ma per non doverle riscrivere da capo. In pratica: non dare per
> scontato nel codice che ogni lista sia tua.

---

## 2. Le sezioni dell'app

Cinque sezioni, di cui **una da creare da zero**.

```
(auth)
  login · signup                          già fatte, non si toccano

(tabs)
  Scopri      → griglia film E serie, card ricche, selettore Film/Serie
  Preferiti   → griglia dei titoli salvati        [serve dato nuovo dal backend]
  Liste       → elenco delle liste
     └ Lista  → contenuto di una lista             ← NUOVA, oggi non esiste
  Profilo     → già fatta, non si tocca

movie/[id]    → dettaglio titolo                   ← riscritta da zero
```

### Dettaglio — struttura decisa

Due livelli, perché caricare e mostrare tutto insieme rende la schermata lenta e
illeggibile:

**Sempre visibile:** backdrop, poster, titolo, generi, anno, durata *(o numero di
stagioni)*, voto TMDB, la tua valutazione, overview completo, preferito, **stato
"visto"**.

**A comparsa, in accordion chiusi:** Cast · Trailer · Titoli simili.

---

## 3. Progettazione dei componenti

> **Nota sui nomi.** Da quando esistono le serie, `MovieSummary`/`MovieCard`
> diventano fuorvianti: contengono anche *Breaking Bad*. Si usa **`Media*`**, coerente
> con l'enum `MediaType` già presente nello schema. Vedi
> [`visto-e-serie.md` §6](visto-e-serie.md).

### Atoms — nuovi

| componente | props | note |
| ---------- | ----- | ---- |
| `PosterImage` | `path: string \| null`, `size?: "w185" \| "w342" \| "w500"` | placeholder se `path` è `null` — TMDB non ha il poster per tutti i titoli |
| `BackdropImage` | `path: string \| null` | variante larga per l'header del dettaglio |
| `GenreTag` | `label: string` | pillola |
| `WatchedMark` | `watched: boolean` | indicatore discreto sulla scheda |

### Atoms — da chiarire

`RatingBadge` oggi è ambiguo: viene usato sia per il voto pubblico TMDB
(`voteAverage`, scala 0-10 con decimali) sia per la tua valutazione (`myRating`,
intero). Sono due cose diverse e vanno distinte **visivamente**, altrimenti un 7,7 di
TMDB sembra un tuo voto.

→ `RatingBadge` prende una prop `variant: "tmdb" | "mine"`.

### Molecules

| componente | props | usata in |
| ---------- | ----- | -------- |
| `MediaCard` *(rework di `MovieCard`)* | `media: MediaSummary`, `onPress`, `onToggleFavorite` | Scopri, Preferiti, Lista |
| `MediaPosterThumb` | `media: MediaSummary`, `onPress` | riga orizzontale "Titoli simili" |
| `AccordionSection` | `title: string`, `children`, `initiallyOpen?: boolean` | **generico**, non specifico ai film |
| `CastMemberCard` | `member: CastMember` | scroll orizzontale del cast |
| `GenreList` | `genres: string[]` | card e dettaglio |
| `SeasonStepper` | `watched: number`, `total: number`, `onChange` | solo dettaglio serie, limitato a `total` |

`MediaCard` nella sua forma nuova: poster, titolo, anno, badge voto, **overview
troncata a 2 righe**, stella preferito, segno "visto".

### Organisms

| componente | cambiamento |
| ---------- | ----------- |
| `MediaGrid` **(nuovo)** | griglia a 2 colonne di `MediaCard`. La usano Scopri, Preferiti e Lista: senza, la stessa `FlatList` verrebbe scritta tre volte |
| `DiscoverScreen` | da lista testuale a `MediaGrid` + selettore Film/Serie |
| `FavoritesScreen` | da testo a `MediaGrid` |
| `ListsScreen` | invariata nella sostanza, le righe diventano navigabili |
| `ListDetailScreen` **(nuova)** | contenuto di una lista + rimozione |
| `MediaDetailScreen` | riscritta: header + corpo + 3 accordion + controlli visto |

---

## 4. Cosa serve dal backend

Tutti gli interventi stanno in `GraphQL/Models/discover/` più `src/lib/tmdb.ts`, con
l'aggiunta del nuovo modello `Watched`.

**1. `discoverMedia`** *(era `discoverMovies`)* — aggiungere `overview` e i nomi dei
generi, e soprattutto **gestire anche le serie**: oggi l'endpoint `/discover/movie` è
scritto fisso e `mediaType: "MOVIE"` è messo a mano.
TMDB in `/discover` restituisce `genre_ids` (numeri), non i nomi: serve la mappa
id → nome da `/genre/movie/list` e `/genre/tv/list`, in cache a TTL lungo.

**2. `mediaDetails(tmdbId, mediaType)` — nuova.**
Una **sola** chiamata TMDB con `append_to_response=credits,videos,similar`, come
indicato in `preliminare.md`: restituisce in un colpo dettaglio, cast, video e simili.

**3. `mediaByIds(items)` — nuova.**
Oggi `Favorite` e `ListItem` salvano solo `tmdbId` + `mediaType`: corretto come scelta
di DB (non duplichiamo il catalogo TMDB), ma significa che **Preferiti e Liste non
hanno alcun dato da mostrare**. Questa query prende una lista di riferimenti e
restituisce gli stessi `MediaSummary` di `discoverMedia`.

**4. `Watched` + `setWatched` / `setSeasonsWatched`** → dettagli e insidie in
[`visto-e-serie.md`](visto-e-serie.md).

### Tipi condivisi — la parte da revisionare

```ts
export type MediaSummary = {
  tmdbId: number;
  mediaType: MediaType;
  title: string;                   // da `title` (film) o `name` (serie)
  overview: string | null;
  posterPath: string | null;       // solo il path: l'URL lo compone il mobile
  releaseYear: number | null;      // da `release_date` o `first_air_date`
  voteAverage: number | null;      // voto pubblico TMDB
  genres: string[];                // nomi, non id — i filtri sono fuori scope
  myRating: number | null;         // la TUA valutazione
  isFavorite: boolean;
  isWatched: boolean;              // film: visto · serie: completata
  seasonsWatched: number | null;   // null per i film
};

export type CastMember = {
  tmdbId: number;
  name: string;
  character: string | null;
  profilePath: string | null;
};

export type MediaDetail = MediaSummary & {
  backdropPath: string | null;
  runtimeMinutes: number | null;      // solo film
  totalSeasons: number | null;        // solo serie — non esiste negli elenchi TMDB
  tagline: string | null;
  trailerYoutubeKey: string | null;   // primo video YouTube di tipo "Trailer"
  cast: CastMember[];
  similar: MediaSummary[];
};
```

```graphql
discoverMedia(mediaType: MediaType!, ...)        : [MediaSummary!]!
mediaDetails(tmdbId: Int!, mediaType: MediaType!): MediaDetail
mediaByIds(items: [MediaRef!]!)                  : [MediaSummary!]!
setWatched(tmdbId: Int!, mediaType: MediaType!, watched: Boolean!): Watched
setSeasonsWatched(tmdbId: Int!, seasons: Int!)   : Watched
```

> **Perché il backend restituisce `posterPath` e non l'URL completo:** l'URL dipende
> dalla dimensione che serve allo schermo, che è una decisione del client. Il mobile lo
> compone con un helper `tmdbImageUrl(path, size)`.

> **Perché `totalSeasons` sta solo in `MediaDetail`:** TMDB non include
> `number_of_seasons` negli elenchi `/discover/tv`. Metterlo in `MediaSummary`
> significherebbe una chiamata per ogni scheda della griglia.

---

## 5. Come viene fatto il lavoro: albero a ondate

### Il problema della divisione per strati

La divisione istintiva — *un agente gli atomi, uno le molecole, uno le rotte* — **è la
catena, non la sua soluzione**: `MediaCard` non può esistere prima di `PosterImage`, le
pagine non prima di `MediaCard`. Lanciati in parallelo, l'agente delle molecole
inventerebbe le props degli atomi, e all'unione non combacerebbero.

Il metodo dà la via d'uscita nella sezione *«il metodo fuori dall'ambiente in cui è
nato»*: **il contratto scritto su file**. Fissati props e tipi prima del lancio, la
dipendenza sparisce e il parallelismo diventa reale.

Quindi: **ondate verticali**, non strati orizzontali.

### Fase 0 — il contratto (lo scrive il coordinatore, lo revisiona l'utente)

Oltre a spezzare la catena, questa fase **elimina tutte le collisioni su file
condivisi** — l'ultimo dei quattro casi in cui il metodo sconsiglia l'albero.

| file | perché qui e non dentro un agente |
| ---- | --------------------------------- |
| `mobile/src/types/domain.ts` | lo leggono tutti e sei |
| `mobile/src/gql_crud/**` | **è** il contratto fra backend e schermate |
| `mobile/src/i18n/locales/it.json` | tutte e quattro le schermate aggiungerebbero chiavi qui |
| `mobile/src/utils/generic_function.ts` | `tmdbImageUrl()` serve a tre schermate |
| `mobile/app/(tabs)/_layout.tsx` | cambia per annidare la rotta della lista |
| props di atoms e molecules | scritte nel mandato, non nel codice |

### Ondata 1 — 2 agenti, file disgiunti

| agente | possiede | non tocca |
| ------ | -------- | --------- |
| **backend** | `GraphQL/Models/discover/**`, nuovo modello `Watched`, `src/lib/tmdb.ts` | tutto `mobile/` |
| **fondamenta UI** | atoms, molecules, `MediaGrid` | tutto `backend/`, tutte le schermate |

→ **unione e verifica a cura del coordinatore**, uno alla volta.

### Ondata 2 — 4 agenti, una schermata ciascuno

Ognuno possiede il proprio organism **e** la propria rotta, e consuma componenti che a
quel punto esistono davvero.

| agente | file propri |
| ------ | ----------- |
| Scopri | `DiscoverScreen.tsx` + `app/(tabs)/discover.tsx` |
| Preferiti | `FavoritesScreen.tsx` + `app/(tabs)/favorites.tsx` |
| Liste | `ListsScreen.tsx`, `ListDetailScreen.tsx` *(nuovo)* + rotte `lists/` |
| Dettaglio | `MediaDetailScreen.tsx` + `app/movie/[id].tsx` |

### Modelli

**Sonnet per tutti e sei.** Il criterio del metodo è *il più economico che fa il lavoro
bene*: qui il mandato è chiuso e il contratto già scritto, che è esattamente il caso
favorevole. Promozione a Opus **al primo fallimento**, non al secondo.

> Il modello si dichiara **sempre** al lancio: se lo si omette, il figlio nasce col
> modello del padre.

### Cosa contiene ogni mandato

Le nove voci previste dal metodo, in particolare: commit di partenza **esatto**, due
controlli sulla base con «fermati se non li trovi», elenco di cosa **non** toccare,
divieto dei comandi che azzerano la cartella di lavoro, e l'istruzione di fermarsi e
chiedere invece di decidere da solo.

---

## 6. Verifica

Fatta dal coordinatore, non dai figli (due livelli che verificano la stessa cosa sono
lavoro doppio).

1. **`tsc --noEmit`** su backend e mobile dopo **ogni** unione, non solo alla fine: due
   lavori corretti separatamente possono essere incompatibili insieme.
2. **Rottura intenzionale** del consegnato — togliere un campo, invertire una
   condizione, **rimuovere il tetto sulle stagioni** — per vedere se i controlli
   diventano rossi. È il cancello col rendimento più alto misurato: un buco ogni nove
   rotture.
3. **Guardare il prodotto**: screenshot reali via Playwright. Su questo stesso progetto
   ha già trovato due difetti veri che la compilazione non vedeva — `expo-secure-store`
   con implementazione vuota sul web, e lo sfondo chiaro nelle schermate di login.
4. **Query provate contro TMDB reale** via curl, come già fatto per `discoverMovies` —
   e stavolta **anche su una serie**, non solo su un film.

---

## 7. Precondizioni prima del lancio

| chi | cosa |
| --- | ---- |
| **utente** | `git init` + primo commit dello stato attuale |
| **utente** | revisione del contratto di Fase 0 |
| coordinatore | scrittura del contratto |

> **Perché git è bloccante.** Senza repository non esistono worktree isolati, e i sei
> agenti scriverebbero tutti nella stessa cartella. È la condizione esatta in cui il
> metodo ha registrato il suo danno peggiore: un figlio ha azzerato la cartella di
> lavoro travolgendo **dieci file non salvati dei fratelli**, irrecuperabili — e il
> fratello che aveva già consegnato non poteva accorgersene.
