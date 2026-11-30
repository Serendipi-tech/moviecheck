# Piano di implementazione — giro 1

**Stato:** da approvare · 29/11/2026
**Presuppone:** [`contratto-fase0.md`](contratto-fase0.md) · **Attua:** [`frontend-rifacimento.md`](frontend-rifacimento.md) + [`visto-e-serie.md`](visto-e-serie.md)

---

## 1. Cosa vincola il parallelismo

Il lavoro ha una profondità reale che nessuna organizzazione può annullare:

```
stili + tipi + hook        ← FATTO (contratto, Fase 0)
        ↓
      atoms                PosterImage, BackdropImage, GenreTag, WatchedMark, RatingBadge
        ↓
    molecole               MediaCard, AccordionSection, SeasonStepper, CastMemberCard, …
        ↓
     MediaGrid
        ↓
    4 schermate            Scopri · Preferiti · Liste · Dettaglio
```

Il parallelismo esiste **dentro** un livello, non fra livelli. Il contratto ha già
eliminato il livello più alto: tipi, query, hook, i18n e stili esistono, quindi nessun
agente deve inventarli né rischia di sovrascriverli.

---

## 2. Cosa ha aggiunto la Fase 0-bis (stili centralizzati)

Il contratto fissava il vocabolario **dei dati**. Mancava quello **visivo**: sei agenti
senza scala tipografica condivisa avrebbero prodotto sei scale diverse. Misurato prima
di intervenire — i componenti esistenti usavano già `p-6`, `p-4` e `p-3` per la stessa
cosa, e quattro misure di testo scelte a caso.

| aggiunto | perché |
| -------- | ------ |
| **scala tipografica semantica** `text-display/screen/section/card/body/caption` | si scrive il *ruolo* del testo, non una misura |
| `danger`, `disabled`, `textDisabled`, `placeholder`, `overlay` | mancavano: «Elimina» usava il rosso del marchio, i poster assenti non avevano sfondo, i backdrop nessun velo |
| **componente `Screen`** | `SafeAreaProvider` era montato ma **nessuna schermata usava la safe area**: su un telefono col notch il titolo finiva sotto la barra di stato |
| `Button` con stato disabilitato | la prop `disabled` veniva passata e non cambiava nulla: durante il login il bottone sembrava ancora premibile |

> Nessuno di questi tre difetti era visibile a TypeScript o alla console. Due sono
> emersi guardando il prodotto, uno leggendo cosa usavano davvero i componenti.

---

## 3. Ondata 1 — 3 agenti in parallelo

| # | agente | possiede | può lanciare `tsc`? |
| - | ------ | -------- | ------------------- |
| 1 | **backend** | `backend/GraphQL/Models/discover/**`, `backend/src/lib/tmdb.ts`, modello `Watched` + migration | sì |
| 2 | **atoms** | `components/atoms/{PosterImage,BackdropImage,GenreTag,WatchedMark}.tsx` + estensione di `RatingBadge` | sì |
| 3 | **molecole + griglia** | `components/molecules/{MediaCard,MediaPosterThumb,AccordionSection,CastMemberCard,GenreList,SeasonStepper}.tsx` + `organisms/MediaGrid.tsx` | **no** — vedi sotto |

### Il compromesso dell'agente 3, dichiarato

Le molecole usano gli atoms, che nello spazio dell'agente 3 non esistono ancora. Due
strade:

| | parallelo (scelto) | sequenziale |
| --- | --- | --- |
| ondate | 2 | 3 |
| l'agente 3 compila da solo | no, scrive contro la specifica | sì |
| rischio | props sbagliate scoperte all'unione | nessuno |

È accettabile **perché le props sono già scritte** in `contratto-fase0.md`, firma per
firma. Il mandato dell'agente 3 gli dirà esplicitamente di **non lanciare `tsc`**: un
controllo che fallirà comunque gli farebbe solo perdere passaggi.

Se all'unione le props non combaciano, è un errore mio nella specifica, non suo.

---

## 4. Ondata 2 — 4 agenti in parallelo

Partono dopo che ho unito e verificato l'ondata 1: a quel punto componenti e query
esistono davvero, e **tutti e quattro possono compilare**.

| agente | possiede |
| ------ | -------- |
| Scopri | `organisms/DiscoverScreen.tsx` · `app/(tabs)/discover.tsx` |
| Preferiti | `organisms/FavoritesScreen.tsx` · `app/(tabs)/favorites.tsx` |
| Liste | `organisms/ListsScreen.tsx` · `organisms/ListDetailScreen.tsx` · `app/(tabs)/lists/{index,[listId]}.tsx` |
| Dettaglio | `organisms/MediaDetailScreen.tsx` · `app/movie/[id].tsx` |

---

## 5. Modelli

**Sonnet per tutti e sette.** Il criterio è *il più economico che fa il lavoro bene*: qui
il mandato è chiuso e il contratto già scritto, il caso più favorevole che esista.

**Promozione a Opus al primo fallimento, non al secondo** — un fallimento non è
sfortuna, è la prova che la stima di difficoltà era sbagliata. E si **sostituisce**
l'agente, non si cambia il modello a quello vivo.

> Il modello va dichiarato a ogni lancio: se lo si omette, il figlio nasce col modello
> del padre.

---

## 6. Cosa contiene ogni mandato

Le nove voci previste dal metodo. Quelle che non vanno dimenticate:

1. **il compito delimitato** — e l'elenco esplicito di cosa **non** toccare
2. **il commit di partenza esatto** (non «l'ultimo», non «il mio»)
3. **due controlli sulla base**, con «fermati se non li trovi»:
   `src/gql_crud/media/fragments.ts` contiene `isWatched` · `src/types/domain.ts`
   esporta `MediaSummary`
4. **consegna durevole**: committa nel tuo worktree, e **dichiara** se non l'hai fatto
5. **divieto**: nessun comando che azzeri o riporti indietro la cartella di lavoro,
   nemmeno per provare la build
6. **quali verifiche sono sue** e quali no (le faccio io: niente lavoro doppio)
7. **cosa fare se qualcosa non torna**: fermarsi e chiedere, mai decidere da solo
8. **niente agenti propri**
9. nessuna stringa UI fuori da `i18n`, nessun colore fuori da `theme/palette.js`

---

## 7. Cosa faccio io fra un'ondata e l'altra

Non i figli: due livelli che verificano la stessa cosa sono lavoro doppio.

1. **Unisco uno alla volta**, non tutti insieme: se si rompe qualcosa so chi è stato.
2. **`tsc --noEmit` dopo ogni unione**, non solo alla fine. Due lavori corretti
   separatamente possono essere incompatibili insieme — ed è proprio ciò che le
   verifiche dei singoli non possono vedere.
3. **Rompo apposta il consegnato** e guardo se i controlli diventano rossi. Punti
   scelti: il tetto sulle stagioni, la traduzione `primary_release_year` ↔
   `first_air_date_year`, il filtro per utente in `favoriteMedia`.
4. **Guardo il prodotto** con screenshot reali. Su questo progetto ha già trovato tre
   difetti che la compilazione non vedeva.
5. **Provo le query contro TMDB reale**, su un film **e su una serie**.

---

## 8. Previsioni dichiarate prima di lanciare

Scritte adesso per poterle smentire dopo — una previsione sbagliata scoperta è il
risultato migliore che questa pratica dia.

1. L'agente backend sarà il più lento: ha migration, due endpoint TMDB e la mappatura
   film/serie.
2. Il primo difetto all'unione sarà nelle props fra `MediaCard` e `PosterImage`
   (l'agente 3 scrive alla cieca).
3. La verifica visiva troverà almeno un difetto che `tsc` non vede.
4. Nessun agente verrà promosso a Opus.

---

## 9. Precondizione

Resta una sola: **la tua approvazione del contratto**. Git è inizializzato, il
repository remoto è collegato, la base è verde e avviabile.
