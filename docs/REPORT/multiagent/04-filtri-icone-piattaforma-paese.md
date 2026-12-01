# Rapporto 04 — Filtri, icone, piattaforma/paese: due onde + tre bug trovati dall'utente dopo il merge

**Episodio del metodo:** contratto con 2 giri di revisione indipendente (10 bloccanti),
onda A da 3 agenti, onda B da 2 agenti — stesso schema dei rapporti 02/03. La parte
nuova di questo episodio non è nelle onde: è in quello che è successo **dopo**, quando
l'app è stata usata per davvero e sono emersi 3 difetti che nessun controllo di questo
metodo era in posizione di trovare.

## Il contratto: un secondo bloccante trovato *dentro la correzione del primo*

Il giro di revisione ha trovato 9 bloccanti (vedi `contratto-filtri-icone.md`, header).
Il più istruttivo è il 10°, trovato da un revisore in un terzo passaggio mirato alla
sola correzione del 9°: la correzione del bloccante su `SavedFilter` aveva attribuito
a un agente (`filtri-Scopri`) il rendering di un messaggio d'errore che viveva in un
file di un agente diverso (`filtri-componenti`, proprietario di `SavedFilterBar.tsx`).
**La correzione stessa introduceva la violazione che doveva eliminare.** Terza
occorrenza di questo esatto meccanismo nel progetto (le prime due: contratto di Fase 0
e il giro 2 di questo stesso contratto) — non più un caso isolato, un pattern.

## Onda A — il worktree nasce dal commit *pushato*, non dall'HEAD locale

**Candidato nuovo per il metodo**, misurato su 3 agenti indipendenti con lo stesso
esito. Il coordinatore ha scritto e committato il contratto in locale (`af07801`) ma
**non l'ha pushato** prima di lanciare i 3 agenti dell'onda A. Risultato: tutti e 3 i
worktree sono nati dal commit precedente (`7c181a5`, un commit indietro) — non dalla
copia di lavoro locale del coordinatore.

| agente | si è fermato? | diagnosi |
| ------ | -------------- | -------- |
| icone-fondamenta | sì | "il commit di partenza non corrisponde" |
| backend-filtri | sì | "il commit di partenza non corrisponde" |
| profilo | sì | "il commit di partenza non corrisponde" |

**Tre agenti su tre, indipendenti, hanno fatto esattamente la cosa giusta**: hanno
verificato il controllo richiesto dal mandato (regola 10 del metodo), trovato il
mismatch, e si sono fermati senza indovinare né forzare un fast-forward da soli.
Nessuno ha proseguito su una base sbagliata. Risolto pushando il commit e
riprendendo tutti e tre con lo stesso messaggio.

**Forma possibile della regola, se si confermasse su altri ambienti**: *"il commit di
partenza dichiarato nel mandato deve esistere nel luogo da cui il worktree
dell'agente viene creato — se quel luogo è `origin`, pusha prima di lanciare, non
dopo."* È un corollario della regola 10 esistente, non una regola nuova: la regola 10
dice già "dai al figlio la versione esatta di partenza e due controlli per
accorgersene se è sbagliata" — qui il controllo ha funzionato perfettamente, era la
*premessa* (la versione esiste dove il figlio nasce) a non essere stata verificata dal
coordinatore.

### Un effetto collaterale: un agente senza worktree proprio ha lavorato nel checkout principale

Il caso più delicato dei tre: l'agente `profilo`, nel ripartire dopo il fix, non ha
trovato il proprio worktree isolato (verosimilmente ripulito nel mezzo da un processo
di manutenzione) e **ha lavorato direttamente nel checkout principale**, creando lì un
nuovo branch (`worktree-agent-profilo`) e lasciando il checkout del coordinatore
**spostato su quel branch** al termine del suo turno. Il coordinatore l'ha trovato
così al controllo successivo (nessun danno: zero modifiche non committate, nessun
lavoro perso) e l'ha riportato su `main` prima di proseguire.

**Perché è un rischio, anche se qui non ha fatto danni**: è esattamente la situazione
che la regola 14 esiste per evitare — uno spazio di lavoro condiviso fra più agenti.
Qui il condiviso non era il codice, era *il checkout del coordinatore stesso*, che
in quella finestra di tempo un altro processo (il coordinatore) stava anche
ispezionando (`git worktree list`, letture di file) per verificare gli altri due
agenti. Non misurabile se una collisione reale si sarebbe potuta verificare; il
rischio è concreto, l'esito fortunato.

## Onda B — stessa onda, zero rilanci

Confronto diretto con l'onda A dello stesso episodio: **`filtri-componenti` e
`filtri-Scopri` hanno consegnato in un solo turno ciascuno**, nessun fermo per
commit sbagliato (il coordinatore aveva pushato questa volta), nessun ciclo di attesa
in background. Token misurati: 141.906 (filtri-componenti, 76 tool call) e 143.899
(filtri-Scopri, 89 tool call) — contro gli oltre 500.000 su un solo agente
nell'ondata 2 (rapporto 03) quando il pattern di attesa si è innescato. La differenza
non è nella qualità degli agenti: è che qui non c'era nulla su cui aspettare.

**Lo stesso buco trovato due volte, indipendentemente**: entrambi gli agenti hanno
segnalato, senza coordinarsi, che `ActiveFilterChips`/`useActiveFilterChips`
esistevano ma nessuno dei due mandati li assegnava esplicitamente a un integratore —
`filtri-Scopri` l'ha scritto come "dubbio aperto" nel riepilogo finale invece di
indovinare dove andassero. Due segnalazioni indipendenti dello stesso buco sono una
conferma più solida di una sola: il buco era reale (nel contratto, non nella
comprensione di un singolo agente), e nessuno dei due ha tappato il buco scrivendo
nel file dell'altro.

## Dopo il merge: tre difetti che il metodo non era in posizione di trovare

Il giro ha pushato, poi l'utente ha **usato l'app per davvero** e ha trovato tre
difetti, nessuno dei quali un giro di revisione, un `tsc --noEmit` o un rompi-apposta
avrebbero potuto vedere — non per negligenza, per **tipo di difetto**.

| difetto | perché nessun controllo di questo giro lo vedeva |
| ------- | -------------------------------------------------- |
| fragment GraphQL spalmato su un tipo incompatibile (`mediaDetails` rotto a runtime) | `tsc` valida TypeScript, non valida una stringa di query GraphQL contro lo schema — questo progetto non ha codegen. L'unico modo per vederlo è eseguire la query contro il server vero |
| filtri multi-valore con AND (virgola) invece di OR (pipe) | richiede di conoscere la convenzione di un parametro TMDB specifico — un dato di dominio, non un errore di tipo. Latente **da Fase 0** (i parametri a 5 valori usavano già la virgola), mai osservabile perché nessuna UI aveva ancora permesso di selezionare 2+ valori nella stessa dimensione — osservabile solo ora che questo stesso giro ha costruito quella UI |
| pannello filtri renderizzato nel flusso normale invece che come overlay | non è un errore di tipo né di dato: è una scelta di layout. Solo guardare lo schermo (regola 16) lo mostra |

Il terzo punto è la controprova più diretta che questo progetto abbia prodotto sulla
regola 16. La verifica visiva (Playwright) era stata esplicitamente **saltata** su
richiesta dell'utente sia nell'ondata 2 (rapporto 03) sia in questo giro, per
risparmiare tempo. Il difetto che quella verifica è nata per trovare non è
scomparso saltandola: si è solo spostato da "trovato dal coordinatore prima del
push" a "trovato dall'utente dopo, in produzione". Non è un giudizio sulla scelta
di saltarla — risparmiare quel costo può essere la decisione giusta — è la misura di
**dove va a finire** il costo quando si salta: non si annulla, si trasferisce a valle,
a un momento in cui costa anche la fiducia dell'utente sulla consegna, non solo il
tempo di una correzione.

## Consumo totale misurato di questo episodio

| onda | token (sub-agenti) | tool call | agenti fermati per base sbagliata | agenti auto-consegnati |
| ---- | ------------------- | ---------- | ------------------------------------ | ------------------------ |
| A (icone, backend-filtri, profilo) | 596.347 | 196 | 3 su 3 | 3 su 3 (dopo il fix del push) |
| B (filtri-componenti, filtri-Scopri) | 285.805 | 165 | 0 su 2 | 2 su 2, un solo turno ciascuno |
| **totale onde** | **882.152** | **361** | — | **5 su 5** |

Nota di metodo: a differenza del rapporto 03, qui **tutti e 5** gli agenti hanno
consegnato un proprio commit — nessuna scrittura di codice presa in carico dal
coordinatore. Il lavoro-ponte del coordinatore in questo episodio (`MediaCard.tsx`,
l'integrazione di `ActiveFilterChips`, i tre bug trovati dall'utente) non sostituiva
agenti bloccati: erano buchi di ownership nel contratto o difetti fuori dalla portata
di qualunque mandato, non fallimenti di esecuzione.

## Cosa confermano e cosa aggiungono questo episodio

- **Confermato, terza volta**: una correzione può introdurre il difetto che doveva
  eliminare, nello stesso punto corretto — la regola "una riscrittura va riletta" ha
  ora 3 casi reali nello stesso progetto, tutti diversi (Fase 0, giro 2 di questo
  contratto, la correzione di `SavedFilterBar`).
- **Confermato**: la regola 10 (versione di partenza esatta + controlli) funziona
  anche quando il problema non è nel mandato ma nella premessa — 3 agenti su 3 si
  sono fermati correttamente, zero lavoro sprecato su una base sbagliata.
- **Nuovo, non ancora promosso a regola**: il worktree di un agente nasce dal commit
  **pushato**, non dall'HEAD locale del coordinatore — un corollario operativo della
  regola 10, specifico di come questo ambiente crea i worktree, misurato su un solo
  episodio (3 agenti, stesso giorno).
- **Nuovo, segnalato non misurato**: un agente senza il proprio worktree isolato può
  finire a operare nel checkout del coordinatore, spostandone il branch — un caso,
  nessun danno, ma la stessa classe di rischio che la regola 14 tratta per il codice
  applicata qui al checkout stesso.
- **Rafforzato con un esempio concreto**: il costo di saltare la regola 16 (guardare
  il prodotto) non si annulla, si sposta a valle — da trovato prima del push a
  trovato dall'utente dopo.
