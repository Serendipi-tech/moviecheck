# "Visto" e supporto serie TV

**Stato:** modello dati deciso, da implementare · 29/11/2026
**Va fatto insieme a:** [`frontend-rifacimento.md`](frontend-rifacimento.md) — ne cambia il contratto

---

## 1. Cosa aggiunge

Tenere traccia di cosa hai già visto:

- **Film** → visto sì / no
- **Serie** → quante stagioni hai visto, **con il tetto del totale reale**: se TMDB
  dice che la serie ha 5 stagioni, non puoi averne viste 6

### Decisioni prese

| decisione | scelta |
| --------- | ------ |
| granularità serie | contatore di stagioni, limitato al totale da TMDB |
| supporto serie TV | **sì, in questo stesso giro** — altrimenti il contatore è irraggiungibile |
| voto e visto | dare un voto segna automaticamente come visto — **solo per i film** (vedi nota) |

> **Eccezione per le serie, decisa in revisione del contratto (§5.4.4):** votare una
> serie non tocca `seasonsWatched`. Il motivo non è (più) che `isWatched` resterebbe
> falso — nelle liste `isWatched` per una serie significa "riga `Watched` presente",
> quindi quella riga risulterebbe *vista* (§5.4.1). Il motivo vero: creare la riga da
> un voto mostrerebbe la card con la spunta "visto" mentre il dettaglio della stessa
> serie direbbe "0 di N stagioni" — scheda e dettaglio in contraddizione fra loro. Il
> progresso di una serie si aggiorna solo con lo stepper stagioni.

---

## 2. Il buco che questa feature fa emergere

**Oggi l'app è solo film.** Il valore `TV` esiste nell'enum `MediaType` e nel database
fin dall'inizio, ma nessuna serie può entrarci:

```ts
// backend/GraphQL/Models/discover/discover.queries.ts
const data = await tmdbGet<TmdbDiscoverResponse>("/discover/movie", { ... });
//                                                           ^^^^^ fisso
return data.results.map((movie) => ({
  mediaType: "MOVIE" as const,   // ← scritto a mano, mai "TV"
```

Il contatore di stagioni senza le serie sarebbe codice che nessuno può raggiungere.
Per questo il supporto TV entra **nello stesso giro**, non dopo.

---

## 3. Modello dati

Segue lo stesso schema di `Favorite`, già usato nel progetto: **la riga esiste = l'hai
visto**.

```prisma
model Watched {
  id             String    @id @default(cuid())
  userId         String
  user           User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  tmdbId         Int
  mediaType      MediaType
  seasonsWatched Int?      // null per i film · 0..N per le serie
  watchedAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  @@unique([userId, tmdbId, mediaType])
}
```

**Film** — la riga c'è: visto. `seasonsWatched` resta `null`.
**Serie** — la riga c'è: iniziata. `seasonsWatched` dice a che punto sei.

### Tre stati per le serie, nessuno dei quali va salvato

Si ricavano, non si memorizzano — così non possono andare fuori sincrono:

| stato | condizione |
| ----- | ---------- |
| non iniziata | nessuna riga |
| in corso | `seasonsWatched < totale` |
| completata | `seasonsWatched >= totale` |

---

## 4. Il limite sulle stagioni — la parte delicata

Il tetto sembra una semplice validazione, ma ha una proprietà scomoda:

> **Il massimo non è un dato nostro.** Vive su TMDB, e può cambiare.

Conseguenze concrete, tutte e tre da gestire:

**1. Non può essere un vincolo del database.** Postgres non conosce il numero di
stagioni di una serie. Il controllo vive nel resolver.

**2. Il backend deve chiedere il totale a TMDB per validare.** La mutazione
`setSeasonsWatched` non può fidarsi del numero che arriva dal client: deve leggere il
totale da `/tv/{id}`. La cache già presente in `src/lib/tmdb.ts` rende la cosa
accettabile, ma è una chiamata esterna dentro una scrittura — va saputo.

**3. Un valore salvato può diventare invalido col tempo.** Se segni 5 stagioni su 5 e
TMDB in seguito **corregge** il totale a 4, il tuo dato supera il massimo senza che tu
abbia fatto niente di sbagliato.

→ La regola che ne deriva:

| momento | comportamento |
| ------- | ------------- |
| **scrittura** | rifiuta un valore maggiore del totale, con un errore chiaro |
| **lettura** | mostra `min(viste, totale)` — mai "5 di 4" |

Rifiutare in scrittura invece di troncare in silenzio è la scelta onesta: l'interfaccia
offre uno stepper già limitato, quindi un valore fuori range significa che qualcosa non
torna, e nasconderlo non aiuta nessuno.

---

## 5. Due vincoli di TMDB che cambiano il disegno

### Il numero di stagioni non c'è negli elenchi

`/discover/tv` **non** restituisce `number_of_seasons`: quel campo esiste solo nel
dettaglio `/tv/{id}`. Mostrare "3 di 5" su ogni scheda di una griglia richiederebbe una
chiamata per titolo.

→ Conseguenza sull'interfaccia, non negoziabile:

| dove | cosa mostra |
| ---- | ----------- |
| scheda nella griglia | «3 stagioni viste» — senza totale |
| schermata dettaglio | «3 di 5» + stepper limitato |

### Le serie hanno campi con nomi diversi

TMDB usa chiavi diverse per film e serie, e il backend deve tradurle in un unico
formato:

| concetto | film | serie |
| -------- | ---- | ----- |
| titolo | `title` | `name` |
| data di uscita | `release_date` | `first_air_date` |
| durata | `runtime` | *(non esiste)* → `number_of_seasons` |

---

## 6. Conseguenza sui nomi: `Movie*` → `Media*`

Da quando esistono le serie, chiamare `MovieSummary` un oggetto che contiene *Breaking
Bad* è fuorviante — e il progetto ha già l'enum `MediaType`, quindi `MediaSummary` è
anche più coerente con ciò che c'è.

| prima | dopo |
| ----- | ---- |
| `MovieSummary`, `MovieDetail` | `MediaSummary`, `MediaDetail` |
| `MovieCard`, `MovieGrid` | `MediaCard`, `MediaGrid` |
| `movieDetails`, `moviesByIds` | `mediaDetails`, `mediaByIds` |
| `discoverMovies` | `discoverMedia` |

> **Il momento per decidere è adesso.** Il contratto di Fase 0 non è ancora scritto:
> rinominare ora costa zero, dopo costa un passaggio su ogni file che li usa.

La rotta `app/movie/[id].tsx` può restare: è un URL, non un tipo.

---

## 7. Interfaccia

| dove | elemento |
| ---- | -------- |
| scheda | indicatore "visto" discreto (spunta/opacità) — non un bottone, lo spazio è già conteso da poster, titolo e preferito |
| dettaglio film | interruttore «Visto» |
| dettaglio serie | stepper `0..N` + etichetta «3 di 5 stagioni» |
| voto | impostare un voto segna visto, senza chiederlo |

---

## 8. Effetto sul contratto di Fase 0

Questa feature **non si aggiunge dopo**: cambia i tipi condivisi che stanno per essere
scritti.

```ts
export type MediaSummary = {
  // ...campi già previsti
  isWatched: boolean;            // film: riga presente · serie: riga presente (vedi nota sotto)
  seasonsWatched: number | null; // null per i film
};

export type MediaDetail = MediaSummary & {
  // ...campi già previsti
  totalSeasons: number | null;   // solo serie — viene dal dettaglio TMDB
};
```

> **Dettaglio aggiunto dopo revisione del contratto (§5.4.1), non ripetuto qui per
> intero:** `isWatched` per una serie ha due definizioni a seconda del contesto — "riga
> presente" per ogni `MediaSummary` (liste **e** `mediaDetails.similar[]`, stessa
> forma), preciso (`seasonsWatched >= totalSeasons`) solo per il `MediaDetail` di
> primo livello, perché è l'unico punto dove `totalSeasons` è già disponibile senza
> una chiamata TMDB in più. Il contratto è la fonte di verità su questo punto.

Nuove mutazioni (il contratto le ha poi fatte restituire `MediaSummary!`, non
`Watched`, per lo stesso motivo di `toggleFavorite`/`upsertRating`: §3.1):

```graphql
setWatched(tmdbId: Int!, mediaType: MediaType!, watched: Boolean!) : MediaSummary!
setSeasonsWatched(tmdbId: Int!, seasons: Int!)                     : MediaSummary!   # solo serie
```

`upsertRating` acquisisce un effetto collaterale, **solo per i film**: **crea anche la
riga `Watched`** se manca. Per le serie non tocca `Watched` (§5.4.4 del contratto — il
motivo è evitare una card "vista" con un dettaglio "0 di N", non una questione di
valore di `isWatched`). Va scritto nel codice con un commento, perché è esattamente il
tipo di comportamento implicito che sorprende chi legge il resolver sei mesi dopo.

---

## 9. Ordine di lavoro

| quando | cosa |
| ------ | ---- |
| **Fase 0** | tipi rinominati `Media*` + campi `isWatched`/`seasonsWatched`/`totalSeasons` |
| Ondata 1 — backend | modello `Watched` + migration · `/discover/tv` · mappatura campi film/serie · le due mutazioni · il tetto stagioni |
| Ondata 1 — UI | indicatore visto nella `MediaCard`, stepper come componente a sé |
| Ondata 2 | selettore Film/Serie in Scopri · controlli "visto" nel dettaglio |

### Da verificare con la rottura intenzionale

Il tetto sulle stagioni è il punto dove un controllo può passare senza sorvegliare
niente: va provato **rimuovendo la validazione** e assicurandosi che un test diventi
rosso tentando di salvare 6 stagioni su 5.
