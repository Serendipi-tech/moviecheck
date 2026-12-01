# Rapporto 02 — Ondata 1: backend, atoms, molecole in parallelo

**Episodio del metodo:** primo albero a più figli del progetto. 3 agenti lanciati in parallelo
su worktree isolate, da un contratto già fissato e già doppiamente revisionato (rapporto 01).
Questo rapporto è il **caso di confronto** per il rapporto 03: stesso tipo di albero, stesso
mandato a 9 voci, ambiente diverso (qui senza gli attriti poi trovati in ondata 2).

## Come è stata divisa l'ondata

| figlio | ambito (file propri) | non tocca |
| ------ | --------------------- | --------- |
| backend | `backend/GraphQL/Models/discover/**`, modello `Watched`, `src/lib/tmdb.ts` | tutto `mobile/` |
| atoms | `PosterImage`, `BackdropImage`, `GenreTag`, `WatchedMark`, `RatingBadge` (con variant) | `backend/`, molecole, schermate |
| molecole | `MediaCard`, `AccordionSection`, `SeasonStepper`, `CastMemberCard`, `GenreList`, organism `MediaGrid` | `backend/`, atoms, schermate |

File **completamente disgiunti per contratto**, non per convenzione: è la precondizione che la
regola 14 ("vieta i comandi che azzerano") e l'assenza di conflitti in unione richiedono per
valere senza eccezioni.

## Cronologia misurata (da timestamp dei commit)

| quando | cosa | commit |
| ------ | ---- | ------ |
| 13:18 | Coordinatore scrive gli ultimi pezzi di contratto condivisi (molecole + `MediaGrid`) | `c5c977c` |
| ~13:18–13:20 | Lancio dei 3 agenti (stima: subito dopo l'ultimo commit di preparazione) | — |
| 13:55 | Consegna backend | `d1f93c6` |
| 13:55 | Consegna atoms | `2042b29` |
| 14:03 | Unione agente molecole | `148fde0` |
| 14:03 | Unione agente atoms | `04dd9b2` |
| — | Unione agente backend | `edfa450` |

**Tempo di parete dal lancio alla consegna dei 3 figli: ~35-40 minuti.** Nessun figlio ha
richiesto un secondo lancio, nessun fallimento per limite di sessione, nessuna reinstallazione
rotta — condizioni che nel rapporto 03, sullo stesso tipo di mandato, non si sono ripetute.

**Non misurato:** il consumo in token dei 3 agenti. La sessione che li ha lanciati è stata
riassunta prima che le notifiche coi dati di consumo (`subagent_tokens`, `tool_uses`,
`duration_ms`) finissero in questo contesto — a differenza del rapporto 03, dove quei numeri
sono stati letti dalle notifiche reali e sono quindi misurati, non ricostruiti a memoria.

## Unione: zero conflitti, un solo intervento del coordinatore

I 3 branch sono stati uniti uno alla volta (`git merge --no-ff`), con `tsc --noEmit` rilanciato
dopo ciascuno — l'ordine di sicurezza che `METODO.md` descrive in "Unire il lavoro dei figli".
**Zero conflitti**, conseguenza diretta dei file disgiunti per contratto, non del caso.

Un solo intervento di competenza del coordinatore (non dei figli, correttamente: toccava la
cartella generata, fuori ambito di ciascun mandato): dopo l'unione del branch backend, che aveva
modificato `schema.prisma`, il client Prisma generato (`generated/prisma/`, in `.gitignore`) non
era stato rigenerato nel checkout principale — gli altri branch non lo toccavano, quindi nessuno
dei 3 mandati lo prevedeva. Risolto con `npx prisma generate`, non delegato: era un'operazione
di 10 secondi sullo stato appena unito, non un compito per un quarto agente.

## Rompi apposta (regola 18): applicato, esito positivo

Dopo l'unione, il coordinatore ha rotto deliberatamente una prop (`variant` su `RatingBadge`,
resa un valore non previsto dal tipo) per controllare che `tsc` — il cancello su cui l'intera
ondata si appoggiava — distinguesse davvero un difetto reale da un falso verde. `tsc` ha
segnalato l'errore; la prop è stata ripristinata. Stesso test ripetuto nel rapporto 03 su un
file diverso, stesso esito.

A questo si è aggiunta una verifica mirata non derivabile da `tsc`: una prova live contro TMDB
reale del confine stagioni-viste (`seasonsWatched` non può superare il totale stagioni reale),
perché quel vincolo vive nella logica del backend, non nel sistema di tipi — `tsc` non avrebbe
potuto vederlo comunque.

## Cosa conferma questo episodio

- **Regola 10** (versione di partenza esatta + controlli sulla base): applicata ai 3 mandati,
  nessun figlio è partito dalla base sbagliata.
- **Regola 14** (file disgiunti, vietati i comandi distruttivi): l'assenza di conflitti
  all'unione non è un caso fortunato, è la conseguenza diretta di questa regola applicata nel
  contratto.
- **Regola 18** (rompi apposta): un'applicazione, un difetto deliberato trovato — consistente con
  l'alto rendimento che `METODO.md` già attribuisce alla regola, non lo smentisce né lo rafforza
  da solo (un solo caso).

## Perché questo rapporto esiste separato dal 03

Il valore di questo episodio non è in sé — è nel fare da **controllo**: stesso tipo di albero
(agenti paralleli su worktree isolate, stesso schema di mandato a 9 voci), nessuno degli attriti
ambientali poi osservati nel rapporto 03. Senza questo rapporto, i difetti trovati nel 03
sarebbero attribuibili al metodo; messo a confronto con questo, si vede che il metodo ha
funzionato identico — a cambiare è stato l'ambiente (installazioni parallele su Windows, un
limite di sessione scattato a metà lavoro).
