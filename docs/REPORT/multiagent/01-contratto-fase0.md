# Rapporto 01 — Contratto di Fase 0 e doppia revisione indipendente

**Episodio del metodo:** scrittura di un piano condiviso (regola 15, "il piano è codice") e sua
verifica da parte di due revisori in sola lettura prima che partisse qualunque agente che scrive
codice (regola 17).

**Cosa NON c'è in questo rapporto:** il contenuto del contratto (tipi GraphQL, schema Prisma,
props dei componenti) — quello vive in `docs/PLANES/contratto-fase0.md`. Qui si guarda solo il
*processo* che l'ha prodotto.

## Perché serviva un contratto

Il lavoro successivo (ondata 1: backend + atoms + molecole in parallelo; ondata 2: 4 schermate in
parallelo) richiedeva che agenti diversi, senza comunicare fra loro, scrivessero codice che
combacia alla cucitura. Senza un contratto scritto e fissato *prima*, ogni agente avrebbe dovuto
inventare le interfacce che gli altri si aspettavano — la stessa catena di dipendenza che il
metodo (sezione "l'albero conviene davvero?") segnala come caso in cui l'albero NON conviene,
a meno di rompere la catena con un documento.

## Chi ha scritto cosa

Il contratto (`docs/PLANES/contratto-fase0.md`) è stato scritto dal coordinatore, non da un
agente delegato: a questo stadio il problema non era ancora abbastanza diviso per delegarlo (si
applica la soglia della regola 9 — sotto i 5-6 passaggi, non delegare).

La **revisione** invece è stata delegata a due agenti in sola lettura, lanciati in parallelo,
**nessuno dei due un fork del coordinatore** — scelta deliberata: un fork avrebbe ereditato gli
stessi punti ciechi di chi ha scritto il contratto, vanificando il motivo per cui si revisiona.

## Cronologia misurata (da timestamp dei commit)

| quando | cosa | commit |
| ------ | ---- | ------ |
| 09:51 | Prima stesura del contratto (tipi, query, hook condivisi) | `01ecc56` |
| 11:10 | Revisione 2: 3 bloccanti corretti | `f436a5d` |
| 12:38 | 4° bloccante: `isWatched` contraddiceva il costo per-card | `faa97bb` |
| 12:42 | 5° bloccante: il confine di `isWatched` era per query, non per tipo | `45510c0` |
| 12:45 | 6° bloccante: `mediaDetails` escluso dall'arricchimento utente | `65a9d42` |

**6 bloccanti corretti in ~3 ore**, prima che un solo agente scrivesse codice applicativo. Il
costo in token dei due revisori non è stato misurato (sessione precedente la compattazione che
ha preservato solo un riassunto, non i log); quello che resta misurabile con certezza è il
numero di bloccanti e la loro cronologia, dai commit.

## Cosa ha confermato della regola 17

> "Il piano passa da due revisori, prima di lanciare — e anche la sua riscrittura. 5 bloccanti
> e un difetto già in produzione, prima che partisse un figlio."

Qui il conteggio è **6**, non 5 — un data point in più nella stessa fascia di rendimento che
`METODO.md` già attribuisce a questa regola (rendimento altissimo, sezione "se puoi applicarne
solo alcune, parti da queste").

## Il difetto che si è ripetuto dentro la correzione

Il caso più interessante di questo episodio non è un bloccante trovato dai revisori, ma uno
**auto-trovato dal coordinatore dopo una correzione**: il 4° bloccante (`faa97bb`) correggeva la
definizione di `isWatched`, ma la correzione lasciava intatta la frase che *giustificava* la
regola 4 del contratto — frase scritta per la definizione vecchia, diventata sbagliata rispetto
alla definizione nuova. Non un errore nuovo: un errore residuo, nato dal non aver riletto tutto
ciò che la prima definizione toccava, non solo la riga che la definiva.

Questo è esattamente il meccanismo per cui `METODO.md` chiede, alla voce "L'ho riscritto dopo la
revisione? → Allora va riletto": **una riscrittura può introdurre un difetto nuovo proprio nella
correzione**. Qui è successo una volta, trovato e corretto *prima* di rimandare il contratto ai
revisori (quindi non contato come 7° bloccante "esterno" — ma vale la pena registrarlo, perché è
la controprova diretta del perché quella riga del metodo esiste).

## Cosa non si può concludere da questo episodio

- Non è misurato il costo in token dei due revisori, né quanto più sarebbe costato NON
  revisionare (cioè il costo dei bloccanti scoperti più tardi, durante ondata 1 o 2). Il rapporto
  03 mostra cosa succede quando un difetto ambientale analogo *non* viene scoperto prima del
  lancio — ma è un episodio diverso, non lo stesso tipo di difetto.
- Un solo contratto, un solo progetto: il numero "6 bloccanti" non si può generalizzare a quanti
  ne troverà il prossimo contratto. Quello che si generalizza è la *forma* del rischio (un difetto
  di definizione si propaga a tutte le regole che ne dipendono), non la quantità.
