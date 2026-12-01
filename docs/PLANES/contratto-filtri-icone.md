# Contratto: icone, piattaforma/paese su ogni card, filtri, ricerca testuale, profilo

**Stato:** 2 giri di revisione indipendente, 10 bloccanti corretti · 01/12/2026
**Serve a:** i 5 agenti delle onde A e B descritte in §9
**Piani di riferimento:** [`filtri-ricerca.md`](filtri-ricerca.md) (capacità TMDB già misurate) ·
[`contratto-fase0.md`](contratto-fase0.md) (stile e precedente di questo documento)

> **Questo documento prevale sul codice segnaposto.** Dove un file esistente (es.
> `ProfileScreen.tsx`, ancora lo scheletro di Fase 0) contraddice queste specifiche,
> valgono queste specifiche.
>
> **Giro 1.** Due revisori indipendenti hanno trovato 8 bloccanti, in buona parte
> diversi fra loro (prova che hanno letto per davvero, non ricalcato lo stesso
> schema): 3 file centrali allo scopo del contratto (`MediaCard.tsx`, il collante
> GraphQL/hook lato mobile, `ProfileScreen.tsx` dipendente da un atom che nasce nello
> stesso istante in un agente fratello) non avevano **nessun proprietario** —
> esattamente il tipo di buco che fa fallire la build a metà ondata, non durante la
> revisione. Più 2 bloccanti tecnici concreti (`append` è un literal type, non
> `string`; `WatchProviderShape` usato e mai definito) e 3 minori.
>
> **Giro 2** (sulle sole parti corrette). Un 9° bloccante, non visto al primo giro da
> nessuno dei due: la correzione del bloccante su `SavedFilter` attribuiva a
> `filtri-Scopri` un comportamento UI (mostrare l'errore sotto il campo nome) che per
> esistere richiede di toccare `SavedFilterBar.tsx` — file posseduto da
> `filtri-componenti`. Corretto spostando il rendering dell'errore dentro una prop
> (`saveError`) del file giusto. Stessa classe di errore già vista nel contratto di
> Fase 0: una correzione può introdurne una nuova proprio nel punto che ha appena
> sistemato. Verifica mirata sulla sola correzione: un 10° bloccante, il ciclo di
> vita di `saveError` (quando torna a `null`) non era specificato — corretto con una
> riga esplicita. Dopo questo punto i ritorni della revisione sono diminuiti
> abbastanza da fermare il giro qui, non perché il documento sia perfetto ma perché
> il costo di un altro giro supera quello che probabilmente troverebbe.

---

## 1. Perché questi quattro temi in un solo contratto

Icone, piattaforma/paese e filtri **non sono indipendenti**: `ActiveFilterChips` ha
bisogno di un'icona per il tasto di rimozione, `SearchableMultiSelect` di un'icona di
ricerca, e la card (`MediaCard`, già esistente) deve mostrare piattaforma e paese
prima ancora che esista un pannello filtri — altrimenti l'agente icone e l'agente
filtri inventerebbero ciascuno un modo diverso di disegnare la stessa cosa. Il
rifacimento di `ProfileScreen` è l'unico pezzo davvero indipendente di questo giro: è
qui solo perché condivide l'onda A per motivi di carico, non di dipendenza.

---

## 2. Cosa è già stato scritto (non va rifatto)

Tutto quanto elencato in `contratto-fase0.md §2`, **più**, dall'ondata 1 e 2:
`MediaCard`, `MediaGrid`, `Screen`, `Button`, `TextField`, `GenreTag`, tutte le 5
schermate principali (eccetto `ProfileScreen`, scheletro). Nessun agente di questo
giro tocca questi file **se non nei punti esplicitamente elencati più sotto**.

---

## 3. Verificato dal vivo contro TMDB il 01/12/2026 (non ricordato)

Base: `/discover/movie`, `/discover/tv`, `/movie/{id}?append_to_response=watch/providers`,
`/tv/{id}?append_to_response=watch/providers`, tre titoli di prova reali.

| campo | film, lista `/discover` | film, dettaglio `/movie/{id}` | serie, lista `/discover` | serie, dettaglio `/tv/{id}` |
| ----- | ------------------------ | ------------------------------ | -------------------------- | ----------------------------- |
| paese di produzione | ❌ assente | ✅ `origin_country` (array) | ✅ `origin_country` (array) | ✅ `origin_country` (array) |
| piattaforme streaming | ❌ assente | ❌ serve `append_to_response=watch/providers` (stessa chiamata, nessuna aggiuntiva) | ❌ assente | ❌ serve `append_to_response=watch/providers` (idem) |

`watch/providers.results.IT` ha questa forma (osservata su un titolo reale con dati):

```json
{
  "link": "https://www.themoviedb.org/movie/...",
  "flatrate": [{ "provider_id": 337, "provider_name": "Disney Plus", "logo_path": "/5eZ8...png", "display_priority": 3 }],
  "rent": [ /* stessa forma */ ],
  "buy": [ /* stessa forma */ ]
}
```

Può essere **assente del tutto** (titolo non disponibile in streaming in Italia in
nessuna forma) — va trattato come lista vuota, non come errore.

### Decisione presa con l'utente

**`productionCountries` = sempre il campo `origin_country`**, mai `production_countries`
(che pure esiste nel dettaglio, più preciso ma solo lì): un'unica definizione uguale
ovunque, per non ripetere l'errore già corretto una volta nel contratto di Fase 0 (una
definizione che cambia a seconda di dove la guardi, invece che di cosa è).

**`watchProviders` = solo l'elenco `flatrate`** (incluso nell'abbonamento, non noleggio
né acquisto): è il significato con cui un utente legge "è su Netflix". `rent`/`buy`
fuori scope di questo giro — se servissero, si aggiungono come campo separato, non
mischiati nello stesso elenco.

**Nessuna scorciatoia "mostra solo se l'utente ha già filtrato quella piattaforma":**
con più piattaforme selezionate nel filtro, sapere che un titolo soddisfa l'OR non
dice quale delle due lo soddisfa — l'informazione sulla card deve essere sempre reale.
Il costo (una chiamata TMDB per titolo mostrato, se non già disponibile da una
chiamata di dettaglio già fatta) è accettato, ammortizzato da una cache lunga (§5).

---

## 4. `MediaSummary` — i due campi nuovi

```ts
// mobile/src/types/domain.ts — MediaSummary guadagna:
watchProviders: WatchProviderShape[];
productionCountries: string[]; // codici ISO 3166-1, es. ["US", "IT"]

// Forma minima per l'embedding in MediaSummary — DISTINTA da WatchProvider (§6/§7),
// che ha id+displayPriority ed è pensata per il catalogo filtri, non per la card.
export type WatchProviderShape = { name: string; logoPath: string | null };
```

**Prova diretta che un film ha entrambi i campi insieme** (dettaglio reale,
`/movie/1726?append_to_response=watch/providers`, 01/12/2026): la risposta contiene
**sia** `origin_country: ["US"]` **sia** `production_countries: [{"iso_3166_1":"US",...}]`
nello stesso oggetto — non è un'inferenza, è la chiave presente nella risposta
osservata. Non c'è quindi rischio che Percorso A (sotto) produca `productionCountries: []`
per i film a causa di un campo assente: il campo scelto (`origin_country`) è
confermato presente lì dove Percorso A lo legge.

Stesso aggiornamento sul fragment `MediaSummaryFields` (`gql_crud/media/fragments.ts`)
e sulla `MediaSummaryShape` lato backend (`discover.types.ts`). **Nessun campo
opzionale**: se TMDB non ha il dato, il valore è un array vuoto, mai `null` — un
titolo senza piattaforme disponibili è un fatto, non un'informazione mancante.

### Come li popola il backend — due percorsi diversi, zero chiamate sprecate

**Percorso A — si parte da un oggetto dettaglio già scaricato** (`fetchMovieDetail`,
`fetchTvDetail`, quindi: `mediaDetails`, `buildMediaSummary`, `buildMediaSummaries`):
aggiungere **sempre** `watch/providers` alla stringa `append_to_response` passata a
`tmdbGet` (oggi `"credits,videos,similar"` o assente). `origin_country` e la nuova
chiave `"watch/providers"` sono già nella risposta che si stava già scaricando —
**zero chiamate aggiuntive**, ma **un cambiamento di tipo necessario**: la firma reale
oggi (`media.service.ts`) è `append?: "credits,videos,similar"` — un **literal type**,
non `string`. Va allargata a `append?: string` *prima* di poter concatenare
`"watch/providers"` o passare `"credits,videos,similar,watch/providers"`: con il tipo
attuale nessuno dei due valori passa il type-check. Di competenza dell'agente
`backend-filtri` (§9), è l'unica riga di questa sezione che tocca una firma esistente.

**Percorso B — si parte solo dai risultati di una lista** (`mapMovieBase`/`mapTvBase`,
quindi: `discoverMedia` e `similar[]` dentro `buildMediaDetail`, che usa gli stessi
risultati-lista per i titoli simili): questi oggetti non hanno né paese né
piattaforme. Serve una nuova funzione in `media.service.ts`:

```ts
export async function fetchTmdbAvailability(
  refs: { tmdbId: number; mediaType: MediaType }[],
): Promise<Map<string, { productionCountries: string[]; watchProviders: WatchProviderShape[] }>>
```

che lancia **in parallelo** (`Promise.all`, come già fa `fetchUserEnrichment` per i
dati utente) una chiamata `/movie/{id}` o `/tv/{id}` con
`append_to_response: "watch/providers"` per ciascun riferimento, e ne estrae
`origin_country` + `watch/providers.results.IT.flatrate`. Stessa forma a mappa di
`fetchUserEnrichment`, stesso punto di merge (`toMediaSummary`).

**Non unificare i due percorsi in uno solo**: nel percorso A richiamare la stessa
funzione sprecherebbe la chiamata già fatta. La duplicazione è di 5 righe, il costo di
unificarli sarebbe una chiamata doppia per ogni titolo del percorso A.

### Cache: oggi 5 minuti fissi, qui serve diversa

`tmdbGet<T>(path, params)` in `src/lib/tmdb.ts` ha un solo TTL (`CACHE_TTL_MS = 5 * 60 * 1000`)
per tutto. Paese e piattaforme di un titolo non cambiano in 5 minuti; richiederli di
nuovo ogni volta vorrebbe dire pagare il costo del Percorso B ad ogni pagina
caricata, anche per titoli già visti un minuto prima.

**Modifica, di competenza dell'agente backend-filtri (§9):**

```ts
export async function tmdbGet<T>(
  path: string,
  params: Record<string, string | number | undefined> = {},
  ttlMs: number = CACHE_TTL_MS, // invariato per chi non lo passa
): Promise<T>
```

Usare `ttlMs = 24 * 60 * 60 * 1000` (24h) per: `fetchTmdbAvailability`, `genres`,
`watchProviders` (catalogo, §6), `countries`, `languages`. Lasciare il default per
`discoverMedia`, `searchPeople`, `searchKeywords`, `searchMulti` (dati che *devono*
poter cambiare in fretta: popolarità, nuove uscite, nuovi risultati di ricerca).

---

## 5. Icone

**Libreria: `@expo/vector-icons`, set Ionicons.** Non è nel progetto oggi — va
installato (`npx expo install @expo/vector-icons`, non `npm install`: è un pacchetto
nativo, Expo ne gestisce la versione compatibile). Scelto perché viaggia già dentro
ogni progetto Expo (nessun link nativo aggiuntivo) e ha coppie outline/filled per
ogni concetto che serve qui.

### Nuovo atom: `Icon`

```ts
// mobile/src/components/atoms/Icon.tsx
type IconProps = {
  name: keyof typeof Ionicons.glyphMap; // niente stringa libera: un nome sbagliato va rosso in tsc, non a runtime
  size?: number;    // default 20
  color?: string;   // default colors.text — SEMPRE un token da theme/colors.ts, mai hex inline
};
```

### Mappa concetto → nome Ionicons (fissata qui, non inventata per schermata)

| concetto | nome icona | dove |
| -------- | ---------- | ---- |
| tab Scopri | `compass-outline` / `compass` | tab bar |
| tab Preferiti | `heart-outline` / `heart` | tab bar |
| tab Liste | `bookmark-outline` / `bookmark` | tab bar |
| tab Profilo | `person-outline` / `person` | tab bar |
| indietro | `chevron-back` | sostituisce il testo `common.back` ovunque appaia come icona (non come label di `Button`) |
| preferito (su card/dettaglio) | `heart` / `heart-outline` | **sostituisce** i caratteri `★`/`☆` oggi hardcoded in `MediaCard.tsx` — applicata dal coordinatore, §9bis |
| apri filtri | `options-outline` | bottone sopra `MediaGrid` in Scopri |
| ricerca | `search-outline` | `SearchBar` (§8) |
| rimuovi filtro/chip | `close-circle` | `ActiveFilterChips` |

**Riservate ma NON applicate in questo giro** — il nome è fissato qui per evitare che
un giro futuro ne scelga un altro, ma il file che dovrebbe usarle appartiene a
un'ondata passata e nessun agente di questo contratto lo possiede. Aprirlo solo per
un'icona sarebbe fuori scope (nessuno di questi tre schermi fa parte di §1):

| concetto | nome icona | dove (futuro) |
| -------- | ---------- | -------------- |
| visto (film) | `checkmark-circle` / `checkmark-circle-outline` | `MediaDetailScreen`, bottone "segna come visto" |
| elimina lista / rimuovi da lista | `trash-outline` | `ListsScreen`, modalità rimozione di `ListDetailScreen` |
| crea lista | `add-circle-outline` | `ListsScreen` |

**Vietato introdurre un'icona non in una di queste due tabelle senza aggiornarle
prima**: è esattamente il tipo di decisione — una mappa condivisa, non una per
schermata — che rende non ambigua la scelta fra 5 agenti diversi.

### Tocca anche `Button.tsx` (atom condiviso, di competenza dell'agente icone)

```ts
type ButtonProps = PressableProps & {
  label: string;
  variant?: "primary" | "ghost" | "danger";
  icon?: keyof typeof Ionicons.glyphMap; // opzionale, renderizzata a sinistra della label
};
```

Non un componente nuovo: un'aggiunta minima a un atom che esiste già, per evitare che
"bottone con icona" diventi un secondo componente parallelo a `Button`.

**`ProfileScreen` (agente `profilo`, stessa onda) NON usa questa prop in questo giro**,
nemmeno per il bottone di logout: `icon?` e il pacchetto `@expo/vector-icons` nascono
nello stesso istante in cui `profilo` gira in parallelo, quindi userli romperebbe la
build fino al merge dell'altro agente (bloccante trovato in revisione). Il logout resta
un `Button` solo-testo in questo giro; aggiungergli l'icona dopo che l'onda A è unita è
un cambiamento di una riga, non vale il costo di sequenziare le due onde per questo.

---

## 6. Backend — nuove query

Tutte in `backend/GraphQL/Models/discover/` (stesso modello, non una cartella per
query — sono tutte capacità di scoperta/filtro, coerenti con dove vive già
`discoverMedia`).

```graphql
genres(mediaType: MediaType!)         : [Genre!]!            # cache 24h
watchProviders(mediaType: MediaType!) : [WatchProvider!]!     # cache 24h, ordinati per display_priority
countries                             : [Country!]!           # cache 24h
languages                             : [Language!]!          # cache 24h
searchPeople(query: String!)          : [Person!]!            # cache default (5 min)
searchKeywords(query: String!)        : [Keyword!]!           # cache default
searchMulti(query: String!)           : [MediaSummary!]!      # cache default — vedi §8
```

```ts
type Genre = { id: number; name: string };
type WatchProvider = { id: number; name: string; logoPath: string | null; displayPriority: number };
type Country = { code: string; name: string };       // da /configuration/countries
type Language = { code: string; name: string };       // da /configuration/languages
type Person = { id: number; name: string; profilePath: string | null; department: "ACTING" | "DIRECTING" | "OTHER" };
type Keyword = { id: number; name: string };
```

`Person.department` mappa `known_for_department`: `"Acting"` → `ACTING`,
`"Directing"` → `DIRECTING`, qualunque altro valore → `OTHER`. Serve al frontend per
decidere se la persona scelta va in `personIds[].role = "CAST"` o `"CREW"`
(§7) — la UI non lo chiede mai all'utente, lo deduce da questo campo.

### `discoverMedia` — da 5 a 13 parametri

```ts
args: {
  mediaType: MediaType!
  genreIds?: [Int!]
  watchProviderIds?: [Int!]
  yearFrom?: Int
  yearTo?: Int
  personIds?: [PersonFilterInput!]   # { id: Int!, role: CAST | CREW }
  keywordIds?: [Int!]
  runtimeMin?: Int
  runtimeMax?: Int
  voteMin?: Float
  originalLanguage?: String
  originCountry?: String
  sortBy?: String
  page?: Int
}
```

La traduzione film/serie vive **nel resolver**, non nel client (`filtri-ricerca.md §3`,
già misurato):

- `yearFrom`/`yearTo` → `primary_release_date.gte/.lte` per i film,
  `first_air_date.gte/.lte` per le serie (non più un solo `year`: un intervallo è ciò
  che il pannello filtri userà davvero).
- `personIds` → `with_cast`/`with_crew` **solo per i film**. Se `mediaType: TV` e
  `personIds` non è vuoto, il resolver lo **ignora silenziosamente** (TMDB lo ignora
  comunque lato suo — qui lo si dichiara, non lo si lascia scoprire da un filtro che
  non restringe nulla) e il frontend non deve nemmeno mostrare il selettore persone
  quando `mediaType === "TV"` (già nella tabella §7 dei componenti).
- Tutti gli altri parametri hanno lo stesso nome `with_*`/`vote_average.gte` ecc. su
  entrambi gli endpoint (verificato in `filtri-ricerca.md`).

**Tetto TMDB:** se `page > 500`, il resolver risponde con lista vuota invece di
richiamare TMDB (che risponderebbe comunque vuoto, ma senza pagare la chiamata).

### `SavedFilter` — validare `params` prima di salvarlo

Oggi `saveFilter` accetta qualunque JSON (`args.params as object`, nessun controllo).
Aggiungere, prima dell'`upsert`, una funzione pura:

```ts
function isValidDiscoverFilters(params: unknown): params is DiscoverFiltersShape
```

che controlla tipo e nome di ogni chiave conosciuta e **rifiuta** (lancia, non
silenzia) se `params` contiene chiavi non previste o valori del tipo sbagliato. Non
un validatore di schema generico: una funzione pura di ~20 righe che conosce solo la
forma di `DiscoverFiltersShape` qui sotto — coerente con "niente abstraction per
un'operazione che si presenta una volta" (CLAUDE.md §9).

**`DiscoverFiltersShape` (backend) — definita qui, non lasciata implicita:**

```ts
type DiscoverFiltersShape = DiscoverFilters & { mediaType: "MOVIE" | "TV" };
```

cioè `DiscoverFilters` (§7, il valore che `FilterPanel` edita) **più** `mediaType`:
un preset salvato deve ricordare se era per film o per serie, altrimenti riapplicarlo
non saprebbe quale endpoint richiamare. `isValidDiscoverFilters` rifiuta se
`mediaType` manca o non è uno dei due valori validi, oltre a controllare gli altri
campi.

**Comportamento frontend se la mutation rifiuta — attribuito al file giusto, non a chi
chiama la funzione.** `SavedFilterBar.tsx` (dove vive il campo nome, quindi dove deve
apparire l'errore) è posseduto da `filtri-componenti` (§9), non da `filtri-Scopri`:
la prop che lo rende possibile va quindi nella tabella props di `SavedFilterBar` (§7),
di competenza di chi scrive quel file.

```ts
// SavedFilterBar — prop aggiunta
saveError: string | null;
```

`filtri-componenti` rende `t("common.error")` (chiave già esistente in `it.json`, non
ne serve una nuova) in un `Text` sotto il campo nome quando `saveError` non è `null`,
senza chiudere il pannello. `filtri-Scopri` (che implementa `onSaveCurrent` dentro
`DiscoverScreen.tsx`) si limita a propagare il messaggio ricevuto dalla mutation
rifiutata dentro quella prop — non deve toccare `SavedFilterBar.tsx` per farlo.
Nessun retry automatico: l'utente corregge e ripreme.

**Ciclo di vita di `saveError`, esplicito invece di implicito:** `onSaveCurrent`
imposta `saveError` a `null` **all'inizio** di ogni tentativo, prima di sapere se
andrà a buon fine, e lo imposta al messaggio solo se la mutation rifiuta. Senza
questa riga un salvataggio riuscito dopo un fallimento lascerebbe l'errore vecchio
visibile sotto il campo nome — nessun codice lo cancellerebbe mai, perché la
propagazione "mostra l'errore quando c'è" non implica da sola "pulisci quando non
c'è più".

---

## 7. Frontend — componenti nuovi per i filtri

| componente | tipo | props essenziali | icona usata |
| ---------- | ---- | ------------------ | ------------ |
| `FilterPanel` | organism | `{ mediaType, value: DiscoverFilters, onChange, onClose }` | — |
| `ActiveFilterChips` | molecule | `{ chips: { key: string; label: string }[], onRemove: (key) => void }` | `close-circle` |
| *(hook)* `useActiveFilterChips` | — | `(filters: DiscoverFilters, lookups: {genres, watchProviders, countries}) => {key,label}[]` | — |
| `SearchableMultiSelect` | molecule | `{ options: { id: string|number; label: string }[], selected: (string|number)[], onChange, placeholder }` — **generico**, usato per piattaforme/paesi/lingue/generi | `search-outline` nel campo |
| `RangeField` | molecule | `{ label, min, max, value: [number, number], onChange }` — durata e voto minimo | — |
| `PersonPicker` / `KeywordPicker` | molecule | `{ query, onQueryChange, results, onSelect }`, ricerca con `useDebounce` (nuovo hook, 400ms) | `search-outline` |
| `SavedFilterBar` | organism | `{ filters: SavedFilter[], onApply, onDelete, onSaveCurrent, saveError: string \| null }` — `saveError` renderizzato internamente, §6 | `trash-outline` per eliminare |

`PersonPicker` **non va mostrato quando `mediaType === "TV"`**: è la conseguenza
diretta del vincolo TMDB in §6, non una scelta di stile.

**Trasformare `DiscoverFilters` in etichette leggibili è logica, non UI**: unire
`genreIds: [28, 12]` con la lista generi per ottenere `"Azione"`/`"Avventura"` non è
un dettaglio di presentazione, è una trasformazione dati (CLAUDE.md §3: i componenti
non fanno trasformazioni dati complesse). Vive nell'hook `useActiveFilterChips`
sopra, non dentro `ActiveFilterChips.tsx`: il componente riceve `chips` già pronte.

**`FilterPanel` orchestra ~12 dimensioni di filtro**: se supera ~250 righe (limite
CLAUDE.md §6: 200-300 per un componente), va scomposto per sezione — un sotto-molecule
per gruppo affine (es. `FilterPanelMediaSection` per anno+durata+voto,
`FilterPanelPeopleSection` per attore/regista/keyword) invece di un unico file piatto.
Decisione lasciata all'agente `filtri-componenti`, che vede la dimensione reale
mentre scrive; il vincolo è il limite stesso, non una scomposizione pre-decisa qui.

### Tipi condivisi nuovi in `domain.ts`

```ts
export type WatchProvider = { id: number; name: string; logoPath: string | null; displayPriority: number };
export type Genre = { id: number; name: string };
export type Country = { code: string; name: string };
export type Language = { code: string; name: string };
export type Person = { id: number; name: string; profilePath: string | null; department: "ACTING" | "DIRECTING" | "OTHER" };
export type Keyword = { id: number; name: string };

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
  originCountry: string | null;
  sortBy: string;
};
```

Nessun campo opzionale con `?`: tutti presenti, con valore neutro (`[]`, `null`,
`"popularity.desc"`) — il `FilterPanel` ha sempre un oggetto completo da mostrare,
mai da controllare campo per campo se esiste.

### Nuovo hook: `useDebounce`

```ts
// mobile/src/utils/hooks/useDebounce.ts
export function useDebounce<T>(value: T, delayMs: number): T
```

Usato da `PersonPicker`, `KeywordPicker` e dalla `SearchBar` (§8) — stesso bisogno,
un solo hook, non tre copie.

### Il collante GraphQL/hook lato mobile — bloccante di revisione, assegnato qui

Nessuna delle 7 query nuove di §6 ha un file `gql_crud`/hook lato mobile, e
`discoverMedia` esteso **rinomina** le variabili esistenti (`withGenres`→`genreIds`,
`year`→`yearFrom`/`yearTo`, `withWatchProviders`→`watchProviderIds`): appena
`backend-filtri` consegna, `mobile/src/gql_crud/discover/queries.ts` e
`mobile/src/utils/hooks/useDiscover.ts` **di oggi** diventano invalidi, e senza
un'assegnazione esplicita nessuno dei 5 agenti avrebbe il permesso di correggerli
(§2). Divisione, per onda B:

| chi | possiede in più |
| --- | ---------------- |
| **filtri-componenti** | `gql_crud/discover/{genres,watchProviders,countries,languages,searchPeople,searchKeywords}.queries.ts` (nuovi file, uno o pochi raggruppati) + hook corrispondenti (`useGenres`, `useWatchProviders`, `useCountries`, `useLanguages`, `usePersonSearch`, `useKeywordSearch`) — i lookup che i suoi componenti (`FilterPanel`, `PersonPicker`, `KeywordPicker`) consumano |
| **filtri-Scopri** | riscrive `gql_crud/discover/queries.ts` (`DISCOVER_MEDIA` sui 13 parametri nuovi) + `useDiscover.ts` (accetta `{ mediaType: MediaType } & DiscoverFilters`, non più `DiscoverParams`) + nuova `SEARCH_MULTI` query/`useSearchMulti` + `gql_crud/savedFilter/*`/`useSavedFilters.ts` (tipizzati su `DiscoverFiltersShape`) |

Il coordinatore, nel suo lavoro di §9bis, **rimuove** `DiscoverParams` da `domain.ts`
(sostituito da `DiscoverFilters`): nessuno dei due tipi deve restare come alias di
comodo, per CLAUDE.md §9 ("niente backwards-compatibility shim").

---

## 8. Ricerca testuale libera (`/search/multi`)

Richiesta in `preliminare.md`, mai pianificata finché non l'ha segnalata l'utente in
questo giro. Scope **deliberatamente ridotto**: solo film e serie, **non** persone
— `/search/multi` restituisce anche attori/registi con un `media_type: "person"`, che
non ha la forma di `MediaSummary`. Il resolver scarta i risultati `person` prima di
mappare gli altri con le stesse `mapMovieBase`/`mapTvBase` già esistenti.

```graphql
searchMulti(query: String!): [MediaSummary!]!
```

Risultati arricchiti con lo stesso Percorso B di §4 (sono risultati-lista, non
dettaglio). Se `query` è vuota o solo spazi, il resolver risponde `[]` senza chiamare
TMDB.

### `SearchBar` — nuova molecule, `DiscoverScreen` la usa

```ts
// mobile/src/components/molecules/SearchBar.tsx
type SearchBarProps = { value: string; onChangeText: (text: string) => void; placeholder: string };
```

`TextField` esistente + icona `search-outline` a sinistra. `DiscoverScreen` (di
competenza dell'agente filtri-Scopri, §9) decide quale fonte alimenta `MediaGrid`:
query non vuota → `useSearchMulti(query)`; query vuota → `useDiscover(filters)` come
oggi. **Un solo `MediaGrid`, due fonti dati, mai mostrate insieme**: evita di
duplicare la griglia o inventare un terzo stato "ricerca E filtri".

---

## 9. Le due onde

### Onda A — 3 agenti in parallelo, file completamente disgiunti

| agente | possiede | non tocca |
| ------ | -------- | --------- |
| **icone-fondamenta** | installa `@expo/vector-icons` (`npx expo install`, primo passo del mandato), `atoms/Icon.tsx` (nuovo), `atoms/Button.tsx` (aggiunta `icon?`), `app/(tabs)/_layout.tsx` (icone sulle tab) | tutto `backend/`, ogni altro componente — **`MediaCard.tsx` è del coordinatore (§9bis), non suo** |
| **backend-filtri** | `src/lib/tmdb.ts` (parametro `ttlMs`), `GraphQL/Models/discover/**` (nuove query §6, `discoverMedia` estesa, `fetchTmdbAvailability`, Percorso A su `fetchMovieDetail`/`fetchTvDetail`), `GraphQL/Models/savedFilter/savedFilter.mutations.ts` (validazione), `GraphQL/enum.ts` (solo aggiunta: enum del ruolo persona CAST/CREW per `PersonFilterInput`, §6 — unico agente che tocca questo file, nessuna contesa) | tutto `mobile/` |
| **profilo** | `organisms/ProfileScreen.tsx`, `app/(tabs)/profile.tsx` se serve | tutto il resto |

Il coordinatore, **prima del lancio**, scrive a mano (come già in ondata 2 per le
rotte Liste): l'estensione di `MediaSummary`/`MediaSummaryFields`/`MediaSummaryShape`
(§4), i tipi nuovi di `domain.ts` (§7, e la rimozione di `DiscoverParams`),
`useDebounce` (§7) — sono contratto condiviso, non lavoro di un singolo agente.

### §9bis — Il coordinatore, dopo che l'onda A è unita e prima di lanciare l'onda B

**`molecules/MediaCard.tsx` non appartiene a nessun agente** — è il file dove si
*vede* lo scopo centrale di questo contratto (icona preferito, badge
piattaforma/paese), ma è condiviso da più schermate già esistenti (Scopri, Preferiti,
Liste) e non disgiunto da nessun singolo agente di onda B. Il coordinatore lo modifica
qui, come ponte fra le due onde — a quel punto `Icon` (onda A: icone-fondamenta) e i
nuovi campi di `MediaSummary` (onda A: backend-filtri) sono già uniti e reali, quindi
non è lavoro bloccato su un fratello:

- sostituire `{media.isFavorite ? "★" : "☆"}` con `<Icon name={media.isFavorite ? "heart" : "heart-outline"} .../>`
- aggiungere una riga badge: piattaforme (`media.watchProviders`, logo via
  `tmdbImageUrl(logoPath, "w45")`) e paese (`media.productionCountries`, solo testo —
  nessuna bandiera in questo giro, per non aprire un quarto fronte di asset)

Richiede anche un piccolo tipo nuovo in `generic_function.ts` (stesso file condiviso,
stessa modifica del coordinatore): `export type LogoSize = "w45" | "w92";` aggiunto
all'unione di `tmdbImageUrl`. Non riusare `ProfileSize` (ha lo stesso valore `"w45"`
ma è semanticamente per foto cast, non per loghi piattaforma — tipi diversi anche a
parità di valore, per lo stesso motivo per cui §4 distingue `WatchProviderShape` da
`WatchProvider`).

### Onda B — 2 agenti in parallelo, dopo che l'onda A è unita

| agente | possiede | non tocca |
| ------ | -------- | --------- |
| **filtri-componenti** | `molecules/{SearchableMultiSelect,RangeField,PersonPicker,KeywordPicker,SearchBar}.tsx`, `organisms/{FilterPanel,SavedFilterBar}.tsx`, `molecules/ActiveFilterChips.tsx`, `utils/hooks/useActiveFilterChips.ts` | `DiscoverScreen.tsx`, `backend/` |
| **filtri-Scopri** | `organisms/DiscoverScreen.tsx` (integra `FilterPanel`, `SavedFilterBar`, `SearchBar`, passa a `MediaGrid` la fonte giusta) | i componenti che consuma (di competenza dell'altro agente — se una prop non torna, **si ferma e chiede**, non la inventa) |

**Perché 2 onde e non 1 più larga:** `filtri-Scopri` ha bisogno delle props esatte di
`FilterPanel`/`SearchBar`/`SavedFilterBar` per scrivere la sua integrazione — sono
fissate qui (§7, §8) quindi in teoria potrebbe partire insieme, ma il rischio reale
(visto nel rapporto 03) è un agente che aspetta l'altro senza un modo pulito per
sincronizzarsi. Separare in due onde consecutive costa un'attesa breve e prevedibile,
non un ciclo di "aspetto la notifica" ripetuto.

---

## 10. i18n — nuovo namespace, nessuna chiave sparsa

Tutte sotto `filters.*` (pannello, chip, range, picker) e `search.*` (placeholder
barra di ricerca, "nessun risultato"). Aggiunte **una sola volta**, dal coordinatore,
prima del lancio — stesso motivo per cui `it.json` è nell'elenco "non va rifatto"
del contratto di Fase 0: due agenti che aggiungono chiavi allo stesso file si
sovrascrivono.

---

## 11. Verifica richiesta oltre ai controlli soliti

1. **Rottura intenzionale** sulla traduzione film/serie di `yearFrom`/`yearTo`:
   forzare `primary_release_date` anche sulle serie, verificare che il risultato
   sia visibilmente sbagliato (non solo che TS sia rosso — qui il difetto è nei dati,
   non nei tipi).
2. **Un titolo senza piattaforme in Italia**, verificato dal vivo, deve mostrare
   lista vuota sulla card, non un errore né un campo assente.
3. **`personIds` su una serie**: verificare che il filtro venga ignorato senza
   generare un errore e che la UI non mostri `PersonPicker` quando `mediaType: TV`.
4. **`SavedFilter` con una chiave sconosciuta nel JSON, o senza `mediaType`**: la
   mutation deve rifiutare, non salvare silenziosamente.
5. **Due controlli distinti, in due momenti distinti — un rosso solo prova che il
   problema esiste, non che è stato risolto:**
   - **Rosso atteso**, subito dopo l'unione di `backend-filtri` (prima che onda B
     parta): `tsc --noEmit` sul mobile deve rompersi su
     `gql_crud/discover/queries.ts`/`useDiscover.ts` per la rinomina dei parametri di
     `discoverMedia` — se è verde qui, il collante vecchio non è stato davvero
     invalidato dal nuovo schema, e il test non starebbe verificando nulla.
   - **Verde atteso**, dopo che `filtri-Scopri` ha unito la sua riscrittura: lo stesso
     `tsc --noEmit` deve tornare pulito — questa, non la prima, è la controprova che
     l'assegnazione del collante GraphQL ("Il collante GraphQL/hook lato mobile",
     dentro §7) è stata davvero completata, non dimenticata una seconda volta.
6. **`MediaCard.tsx` con un titolo che ha `watchProviders: []`**: deve restare
   leggibile (nessuna riga vuota, nessun badge fantasma), non solo non andare in
   errore.
