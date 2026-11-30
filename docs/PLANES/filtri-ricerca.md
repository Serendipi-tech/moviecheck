# Filtri di ricerca avanzata

**Stato:** capacità TMDB verificate sul campo, da implementare · 29/11/2026
**Posizione:** giro 2 — dopo [`frontend-rifacimento.md`](frontend-rifacimento.md), prima di [`amici-liste-condivise.md`](amici-liste-condivise.md)

---

## 1. Perché viene prima degli amici

Secondo `preliminare.md` la ricerca avanzata **è la ragione per cui l'app esiste**.
Finora è stata sempre rimandata, mentre si accumulavano altri giri davanti.

C'è anche un motivo pratico: il giro in corso costruisce già la mappa generi id → nome
per mostrarli sulle schede. Il pannello filtri ha bisogno **della stessa identica
lista**, quindi farlo subito dopo riusa lavoro ancora caldo.

---

## 2. Dove siamo davvero

I filtri sono già a metà strada, ma la metà invisibile.

| pezzo | stato |
| ----- | ----- |
| parametri verso TMDB (`withGenres`, `year`, `withWatchProviders`, `sortBy`, `page`) | **già scritti** in `discover.queries.ts` |
| `SavedFilter` — tabella, mutazioni GraphQL, hook `useSavedFilters` | **esiste, mai usato da nessuna UI** |
| elenchi per popolare i selettori (generi, piattaforme, paesi…) | nessuna query |
| pannello filtri | non esiste |
| attore, regista, keyword, durata, voto, lingua, paese | non previsti nel backend |

Oggi `DiscoverScreen` chiama `useDiscover({ sortBy: "popularity.desc", page: 1 })` con
i valori scritti a mano: i parametri esistono e **nessuno li usa**.

---

## 3. Cosa supporta TMDB — misurato, non ricordato

Provato contro l'API reale il 29/11/2026. `total=20001` è il **tetto** che TMDB impone
a `total_results`: da solo non distingue un filtro funzionante da uno ignorato, quindi
ogni caso ambiguo è stato riprovato con un valore estremo.

> **Prova di controllo:** un parametro inventato (`with_totale_fuffa`) restituisce
> 20001, identico al baseline. La sonda sa quindi dire anche *no* — senza questa
> verifica, l'intera tabella non varrebbe niente.

| dimensione | parametro film | film | parametro serie | serie |
| ---------- | -------------- | ---- | --------------- | ----- |
| genere | `with_genres` | ✅ | `with_genres` | ✅ **id solo in parte uguali** |
| piattaforma | `with_watch_providers` + `watch_region` | ✅ 6 403 | idem | ✅ 3 084 |
| anno | `primary_release_year` | ✅ 1 719 *(1920)* | **`first_air_date_year`** | ✅ 10 303 |
| attore | `with_cast` | ✅ 139 | — | ❌ **ignorato** |
| regista | `with_crew` | ✅ 32 | — | ❌ **ignorato** |
| keyword | `with_keywords` | ✅ 1 179 | `with_keywords` | ✅ 622 |
| durata | `with_runtime.gte/lte` | ✅ 443 | idem | ✅ 3 315 |
| voto minimo | `vote_average.gte` | ✅ 392 | idem | ✅ 875 |
| lingua originale | `with_original_language` | ✅ *(risultati tutti `ja`)* | idem | ✅ 11 230 |
| paese di origine | `with_origin_country` | ✅ 1 624 *(Islanda)* | idem | ✅ 10 182 |

### Le tre asimmetrie che cambiano il disegno

**1. Attore e regista non funzionano sulle serie.**
`with_cast`, `with_crew` e `with_people` su `/discover/tv` restituiscono *esattamente*
il baseline: TMDB li ignora. Non è un bug nostro e non si aggira.
→ **Il filtro persone deve sparire o disabilitarsi quando l'utente sceglie «Serie»**,
con una spiegazione — altrimenti sembra rotto.

**2. L'anno ha due nomi diversi.**
`primary_release_year` sulle serie viene ignorato (20001); serve
`first_air_date_year`. Il backend deve tradurre a seconda del tipo.

**3. I generi coincidono solo in parte.**

```
serie: 10759=Action & Adventure | 16=Animazione | 35=Commedia | 80=Crime | 99=Documentario
film :      28=Azione | 12=Avventura | 16=Animazione | 35=Commedia | 80=Crime
```

Alcuni id sono condivisi (16, 35, 80, 99), altri esistono da una parte sola: *Azione*
(28) e *Avventura* (12) solo per i film, *Action & Adventure* (10759) solo per le serie.
→ Passando da Film a Serie, **parte della selezione sopravvive e parte va scartata**.
Non si può né conservarla tutta né buttarla via tutta senza irritare l'utente.

---

## 4. Da dove arrivano gli elenchi per i selettori

Tutti verificati, con le dimensioni reali:

| elenco | endpoint | quanti |
| ------ | -------- | ------ |
| generi film | `/genre/movie/list` | 19 |
| generi serie | `/genre/tv/list` | 16 |
| piattaforme in Italia | `/watch/providers/movie?watch_region=IT` | **121** |
| persone | `/search/person?query=` | ricerca live |
| keyword | `/search/keyword?query=` | ricerca live |
| paesi | `/configuration/countries` | **251** |
| lingue | `/configuration/languages` | **187** |

### Conseguenza: niente menu a tendina

121 piattaforme, 251 paesi, 187 lingue non stanno in un selettore a elenco. Serve un
componente con **campo di ricerca** e le voci più comuni in cima.

Per le piattaforme TMDB fornisce `display_priority`, che dà un ordinamento sensato:
Netflix, Prime Video, Disney+ e Apple TV escono per primi.

### Persone e keyword richiedono una ricerca mentre scrivi

Non sono liste scaricabili: si cercano. Servono due query nuove con autocomplete e
ritardo sulla digitazione.

La ricerca persone restituisce `known_for_department`, che distingue chi recita
(`Acting`) da chi dirige (`Directing`) — utile per mostrarlo nel suggerimento, e per
decidere se la persona scelta va in `with_cast` o in `with_crew`.

---

## 5. Cosa serve costruire

### Backend — query nuove

```graphql
genres(mediaType: MediaType!)        : [Genre!]!          # cache lunga
watchProviders(mediaType: MediaType!): [WatchProvider!]!  # cache lunga, ordinati
countries                            : [Country!]!        # cache lunghissima
languages                            : [Language!]!       # cache lunghissima
searchPeople(query: String!)         : [Person!]!         # live
searchKeywords(query: String!)       : [Keyword!]!        # live
```

### Backend — `discoverMedia` estesa

Dai 5 parametri attuali a circa 13. La traduzione film/serie (anno, persone non
supportate) vive **nel resolver**, non nel client: il mobile manda un filtro unico e il
backend sa cosa farci.

```ts
type DiscoverFilters = {
  mediaType: MediaType;
  genreIds?: number[];
  watchProviderIds?: number[];
  yearFrom?: number; yearTo?: number;
  personIds?: { id: number; role: "CAST" | "CREW" }[];   // ignorato sulle serie
  keywordIds?: number[];
  runtimeMin?: number; runtimeMax?: number;
  voteMin?: number;
  originalLanguage?: string;
  originCountry?: string;
  sortBy?: string;
  page?: number;
};
```

### Finalmente usare `SavedFilter`

La tabella c'è dal primo giorno e `params` è `Json`, quindi un filtro complesso ci sta
già. Due cose da aggiungere: **validare** il JSON in ingresso (oggi accetta qualunque
cosa) e una UI per salvare, richiamare ed eliminare i preset.

### Componenti

| componente | tipo | note |
| ---------- | ---- | ---- |
| `FilterPanel` | organism | pannello a comparsa con tutte le sezioni |
| `ActiveFilterChips` | molecule | filtri attivi, ognuno rimovibile con un tocco |
| `SearchableMultiSelect` | molecule | **generico** — piattaforme, paesi, lingue, generi |
| `RangeField` | molecule | durata e voto minimo |
| `PersonPicker` / `KeywordPicker` | molecule | ricerca live con suggerimenti |
| `SavedFilterBar` | organism | preset salvati, in cima a Scopri |

---

## 6. Due vincoli da ricordare

**TMDB cappa a 500 pagine / 20 000 risultati.** La paginazione infinita va fermata lì,
altrimenti produce pagine vuote senza spiegazione.

**`watch_region` è fisso a `"IT"`** nel codice attuale (`discover.queries.ts:29`). È
una decisione implicita mai dichiarata: va bene per ora, ma se un giorno servisse un
altro paese il punto da cambiare è quello.

---

## 7. Verifica

Oltre ai controlli soliti, due specifici di questo giro:

1. **Rottura intenzionale sulla traduzione film/serie:** forzare
   `primary_release_year` anche per le serie e verificare che un test diventi rosso.
   È il punto dove un errore produce risultati plausibili ma sbagliati — il tipo di
   difetto che nessuno nota.
2. **Un filtro per ogni dimensione, provato contro TMDB reale**, confrontando il numero
   di risultati con e senza — come fatto per costruire la tabella qui sopra. Un filtro
   che non restringe nulla è indistinguibile da un filtro non applicato.
