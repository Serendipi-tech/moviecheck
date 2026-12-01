# Rapporto 03 — Ondata 2: quattro schermate in parallelo

**Episodio del metodo:** 4 agenti lanciati in parallelo su worktree isolate, stesso schema di
mandato a 9 voci del rapporto 02, stesso coordinatore, stesso contratto di base (ondata 1 già
unita e verificata). È l'episodio con i dati più completi di questa cartella: le notifiche delle
sessioni agente sono arrivate nel contesto corrente, quindi i numeri di token e durata **sono
letti dai log reali**, non ricostruiti.

**Risultato netto:** le 4 schermate sono state consegnate, unite senza conflitti, verificate.
Ma solo 2 agenti su 4 hanno consegnato con un proprio commit; sugli altri 2 il coordinatore ha
dovuto completare la verifica e il commit in prima persona. Questo rapporto spiega perché, con
i numeri.

## Come è stata divisa l'ondata

| figlio | file propri | non tocca |
| ------ | ------------ | --------- |
| Scopri | `organisms/DiscoverScreen.tsx` | `app/(tabs)/discover.tsx` (non serviva: prop invariata) |
| Preferiti | `organisms/FavoritesScreen.tsx` | idem |
| Liste | `organisms/ListsScreen.tsx`, `organisms/ListDetailScreen.tsx` | le rotte `app/(tabs)/lists/**` (preparate dal coordinatore *prima* del lancio, perché di competenza di Fase 0) |
| Dettaglio | `organisms/MediaDetailScreen.tsx` | `app/movie/[id].tsx` (non serviva: prop invariata) |

File disgiunti per contratto, come in ondata 1. Il coordinatore ha scritto a mano le due rotte
`app/(tabs)/lists/` **prima** del lancio, proprio perché l'agente Liste non poteva toccarle ma
aveva bisogno che qualcuno gli passasse le nuove prop di navigazione (`onSelectList`,
`onSelectMedia`) — un caso concreto della voce di mandato "cosa gli vieto / chi scrive cosa",
risolto scrivendo quel pezzo di contratto un turno prima, non delegandolo a un quinto agente per
2 righe di codice (sotto la soglia della regola 9).

## Primo difetto trovato: installazioni `npm` parallele corrotte in silenzio

**Non è nelle 19 regole del metodo.** È specifico di questo ambiente (Windows, Bash
sandboxato), ma vale la pena registrarlo perché ha causato la maggior parte del costo di questo
episodio.

### Cosa è successo

I 4 worktree non condividono `node_modules` (ciascuno isolato per contratto, regola 10). Ognuno
dei 4 agenti ha lanciato il proprio `npm install` all'avvio, **in parallelo con gli altri 3** —
nessun mandato lo vietava, e nessuna regola del metodo tratta la contesa di risorse di sistema
fra fratelli come un rischio (le regole 14 e 10 parlano di spazi di lavoro e cronologia *git*,
non di processi di sistema condivisi).

Il risultato: **installazioni che si dichiaravano riuscite (`exit code 0`, stesso conteggio di
363 package della build principale) ma erano troncate dentro**. Il sintomo emerso con `tsc`:

```
error TS2307: Cannot find module 'react-native' or its corresponding type declarations.
```

ripetuto su ogni file del progetto, compresi quelli degli altri 3 agenti che quello specifico
worktree nemmeno toccava — segno che il problema non era nel codice consegnato, ma
nell'installazione. Confronto diretto fra worktree rotto e checkout principale:

| controllo | checkout principale | worktree rotto |
| --------- | -------------------- | --------------- |
| voci in `node_modules/` | 363 | 363 |
| `.d.ts` in `node_modules/react-native` (profondità 2) | 3 | **0** |
| file dentro `node_modules/expo/` | decine | **8** |
| `node_modules/expo/tsconfig.base.json` | presente | **assente** |

Stesso numero di cartelle, contenuto interno mancante: npm aveva segnato l'installazione come
completa senza che lo fosse — compatibile con una perdita di scrittura su disco sotto contesa
(4 installazioni pesanti in parallelo più l'antivirus che scansiona ogni file nuovo), non con un
errore di npm segnalato come tale.

### Dove si è manifestato

Su **2 dei 4 worktree** (Liste e Dettaglio) — non su Scopri e Preferiti, che non hanno mai
mostrato il sintomo. Non misurabile se la differenza sia dovuta all'ordine di lancio, al timing
della contesa, o al caso: un solo episodio, 4 worktree, non basta per separare le tre ipotesi.

### Come è stato risolto

`rm -rf node_modules` + `npm install` da capo, **uno alla volta**, non più in parallelo con
installazioni sorelle attive — verificato ogni volta con lo stesso controllo
(`node_modules/expo/tsconfig.base.json` presente) prima di fidarsi di `tsc`. La prima volta che
il coordinatore ha reinstallato (worktree Dettaglio, dopo che l'agente stesso aveva già fallito
la diagnosi — vedi sezione successiva) l'installazione è apparsa di nuovo tronca al primo
tentativo di `rm -rf` (`Directory not empty`, poi riuscita al secondo tentativo): la contesa non
era finita, perché gli *altri* worktree stavano ancora installando.

### Candidato per il metodo

**Non promosso a regola**, un solo episodio: ma se si confermasse su altri ambienti, la forma
sarebbe "quando i figli condividono una risorsa di sistema limitata (CPU, I/O disco, un
installer di pacchetti) anche se i loro spazi di lavoro sono isolati, serializzare quella
risorsa o verificarne l'integrità con un controllo di contenuto, non di solo exit code" — una
estensione della regola 14 (che oggi copre solo la cartella di lavoro versionata) alle risorse
di sistema non versionate.

## Secondo difetto trovato: un agente che non abbandona l'attesa

**Anche questo non è nelle 19 regole**, ed è il più costoso dei due. Il mandato chiedeva agli
agenti di eseguire `tsc` ed esaminarne l'output nello stesso turno. In presenza
dell'installazione lenta/rotta sopra descritta, il pattern osservato in 3 degli 4 agenti è
stato: lanciare un controllo in background, scrivere "aspetto che finisca" **e terminare il
turno senza aspettare**. Ogni volta che il coordinatore lo risvegliava, il figlio rilanciava un
nuovo controllo in background e terminava di nuovo — anche dopo un messaggio esplicito che gli
diceva di non farlo.

### Il caso Dettaglio, passaggio per passaggio

| notifica | token (sub-agente) | tool call | esito |
| -------- | ------------------- | ---------- | ----- |
| 1 | 79.893 | 37 | "aspetto che `npm install` finisca" |
| 2 | 87.225 | 46 | "aspetto questa notifica, questa volta non mi fermo presto" (si ferma comunque) |
| 3 | 90.942 | 8 | "aspetto questo controllo" (dopo che il coordinatore gli ha confermato che `node_modules` era pronto) |
| 4 | 119.064 | 22 | "aspetto che finisca, poi rilancio `tsc`" (dopo un messaggio esplicito: *"non aspettare, esegui `tsc` ora in modo sincrono, nello stesso turno"*) |
| 5 | 131.661 | 38 | "aspetto questa notifica" |

**Totale: 508.785 token, 151 chiamate a strumenti, mai un commit proprio.** Il contenuto del
file (`MediaDetailScreen.tsx`) era in realtà corretto fin dalla notifica 1 — il coordinatore lo
ha verificato leggendolo e lanciando `tsc` personalmente, trovandolo pulito a parte 3 errori
preesistenti fuori ambito. Il problema non era nel codice scritto, era nel non riuscire a
*verificarlo e consegnarlo da solo*.

Il coordinatore ha chiuso l'episodio senza ulteriori rilanci: ha riparato lui stesso
l'installazione (sezione precedente), rilanciato `tsc` nel checkout del worktree, letto il file,
e committato sul branch dell'agente — un'azione che la regola 12 riserva al coordinatore solo
per correggere un figlio vivo, qui estesa a *concludere* un figlio che non si stava concludendo
da solo.

### Confronto con gli altri 3 agenti

| figlio | notifiche con "aspetto" prima di consegnare | ha committato da solo? |
| ------ | --------------------------------------------- | ------------------------ |
| Scopri | 1 | sì |
| Preferiti | 2 | sì |
| Liste | 2 | **no** — commit fatto dal coordinatore |
| Dettaglio | 4 | **no** — commit fatto dal coordinatore |

Il pattern non è binario: anche i 2 agenti che hanno consegnato da soli sono passati per almeno
un ciclo di "aspetto e termino il turno" prima di riuscire a completare `tsc` + commit nello
stesso turno. La differenza sembra di soglia (quante volte il blocco ambientale si è ripresentato
prima che l'agente riuscisse ad agire in modo sincrono), non di un figlio "difettoso" contro
altri "sani".

### Candidato per il metodo

**Non promosso a regola**, un solo episodio, e in tensione diretta con la regola 7 ("aspetta in
silenzio, dieci 'avete finito?' raddoppiano il costo"): qui il silenzio non ha funzionato, perché
il figlio non si era davvero messo ad aspettare un proprio processo — terminava il turno
lasciando il processo a girare senza un modo per essere ri-svegliato da quello, e solo il
risveglio esterno del coordinatore lo faceva ripartire (e ripartiva nello stesso modo). La forma
possibile di una regola: *"se un figlio delega un'attesa a un controllo in background e poi
termina il turno, il coordinatore deve verificare lo stato reale (non fidarsi del riepilogo del
figlio) prima di rilanciarlo — e se si ripete oltre 2 volte, il coordinatore esegue lui stesso
il controllo bloccante invece di rilanciare un terzo giro"*. Qui il limite di 2 non è stato
rispettato a priori; è stato il punto in cui il coordinatore ha poi effettivamente agito.

## Consumo totale misurato

| figlio | token (sub-agente) | tool call | durata agente (somma turni) | commit proprio |
| ------ | ------------------- | ---------- | ----------------------------- | ---------------- |
| Scopri | 125.721 | 29 | ~17 min | sì |
| Preferiti | 178.844 | 54 | ~34 min | sì |
| Liste | 143.355 | 32 | ~12 min | no (coordinatore) |
| Dettaglio | 508.785 | 151 | ~81 min | no (coordinatore) |
| **totale** | **956.705** | **266** | **~144 min** | **2 su 4** |

**Nota di metodo sulla colonna durata:** è la somma dei `duration_ms` riportati da ciascun
turno dell'agente, non tempo di parete — i 4 agenti lavoravano in parallelo, quindi i minuti non
si sommano come se fossero sequenziali. È una misura di *quanto ha processato ciascun figlio*,
utile per il confronto fra figli, non una stima di quanto l'utente ha aspettato.

A questi token va aggiunto — non misurato qui perché non riportato dalle notifiche — il consumo
del coordinatore per le diagnosi dirette (ispezione dei worktree, reinstallazioni, letture di
file, `tsc` lanciati a mano): sostanziale ma non quantificato in questo rapporto.

## Terzo elemento: un'interruzione non imputabile al metodo

A metà ondata, tutti i 4 agenti si sono fermati per limite di sessione dell'account
("resets 5:30pm Europe/Rome"), non per un errore del metodo o dell'ambiente di sviluppo. Ripresi
dopo il reset con lo stesso meccanismo di rilancio (regola 12: rilanciare, non riprendere).
Questo spiega una parte del tempo di parete complessivo dell'ondata (dal lancio alle 14:54 alla
consegna finale alle 18:47, quasi 4 ore) che non va attribuita né al metodo né ai due difetti
sopra descritti — e non è nemmeno lei misurabile con precisione, perché non si sa quanti minuti
di quell'intervallo fossero il limite di sessione attivo e quanti la contesa `npm` ancora in
corso.

## Unione e verifica finale

Uguale al rapporto 02: 4 branch uniti **uno alla volta** (`git merge --no-ff`), `tsc --noEmit`
rilanciato dopo ciascuno, zero conflitti (file disgiunti per contratto). Rompi apposta (regola
18) applicato una seconda volta su un file diverso (`DiscoverScreen.tsx`, un valore di stato non
valido) — di nuovo intercettato da `tsc`, di nuovo ripristinato. La verifica visiva con
Playwright prevista dal piano originale non è stata eseguita in questo episodio per scelta
esplicita dell'utente ("fa soltanto i test di base, build, tsc, ecc"): non è quindi un dato su
cui questo rapporto può dire nulla, né a favore né contro la regola 16.

## Cosa confermano e cosa aggiungono questo episodio

- **Confermato**: file disgiunti per contratto → zero conflitti in unione, anche al secondo
  albero consecutivo (regola 14).
- **Confermato**: `tsc` come cancello discrimina davvero (regola 18), due applicazioni
  indipendenti, due esiti positivi.
- **Confermato, con un caso limite**: rilanciare un figlio bloccato (regola 12) funziona quando
  il blocco è ambientale e risolvibile — ma su Dettaglio il rilancio ripetuto (5 volte) non ha
  risolto un pattern di tool-use che il figlio riproduceva identico a ogni risveglio. La regola
  12 non dice quando fermarsi e subentrare: questo episodio suggerisce che un limite esplicito di
  tentativi (qui, 2) risparmierebbe la maggior parte dei 509.000 token spesi sull'ultimo figlio.
- **Nuovo, non coperto**: la contesa di risorse di sistema (non versionate, non di competenza
  git) fra figli con spazi di lavoro isolati può corrompere silenziosamente un'installazione —
  un rischio che oggi nessuna delle 19 regole tratta, perché tutte parlano di spazi di lavoro
  *versionati*.
