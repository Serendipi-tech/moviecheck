# IDEA
Sto pensando di fare un'app per la ricerca avanzata di film e serie per piattaforma, genere, attori, ecc. Prendendo i dati da the movie db. Quali info danno le api? Quali generi, lingue o altro di utile? E quali e quando le api prevedono costi?

## Risposta Gemini
Le API di The Movie Database (TMDB) offrono praticamente tutto ciò che ti serve per creare un motore di ricerca avanzato, grazie soprattutto agli endpoint /discover e all'integrazione dei dati di JustWatch per le piattaforme streaming.

1. Quali informazioni e filtri offrono le API?

Il cuore della tua app sarà l'endpoint /discover/movie e /discover/tv, che permette di combinare decine di filtri in un'unica chiamata:
• Piattaforme di streaming (Watch Providers). Puoi filtrare per catalogo (es. Netflix, Prime Video, Disney+, NOW, RaiPlay, ecc.) usando il parametro with_watch_providers abbinato alla nazione (watch_region=IT). Puoi anche filtrare per tipologia di monetizzazione (with_watch_monetization_types): abbonamento (flatrate), noleggio (rent), acquisto (buy), gratuito con pubblicità (ads) o gratis (free).
• Cast, Registi e Crew. Puoi cercare contenuti in cui compaiono specifici attori (with_cast), membri della troupe come registi o sceneggiatori (with_crew), o combinare entrambi (with_people).
• Generi e Keyword. Puoi includere o escludere specifici generi (with_genres / without_genres) e parole chiave specifiche della trama (with_keywords, es. "viaggio nel tempo", "distopia", "tratto da una storia vera").
• Date, Durata e Valutazioni. Filtri per anno o intervallo di date di uscita, durata minima/massima in minuti, voto medio degli utenti (vote_average), numero minimo di voti (vote_count) e popolarità.
• Schede di dettaglio. Per ogni singolo film, serie o persona puoi ottenere trame localizzate, poster e sfondi in alta risoluzione, trailer (link YouTube/Vimeo), stagioni ed episodi, case di produzione, classificazioni per età (es. VM14) e titoli simili o consigliati.

2. Generi, lingue e altri dati utili

• Generi. Esiste un endpoint dedicato (/genre/movie/list e /genre/tv/list) che ti restituisce l'elenco ufficiale aggiornato con i relativi ID. Include tutti i classici (Azione, Commedia, Drammatico, Horror, Fantascienza, Documentario, Animazione, ecc., più combinazioni specifiche per le serie TV come Sci-Fi & Fantasy o War & Politics).
• Lingue. Il database supporta 39 lingue per i metadati e le traduzioni (incluso l'italiano tramite language=it-IT). Inoltre, puoi filtrare i risultati in base alla lingua originale dell'opera (with_original_language, ad esempio per cercare solo anime giapponesi ja o serie coreane ko).
• Dati extra per l'esperienza utente. Puoi sfruttare gli endpoint /trending (tendenze del giorno o della settimana), /search/multi (ricerca testuale rapida che restituisce insieme film, serie e attori) e il parametro append_to_response, che ti permette di scaricare in una sola chiamata sia i dettagli del film che il cast, i trailer e le piattaforme streaming, risparmiando tempo e richieste di rete.

3. Quando prevedono costi e quanto costano?

La politica di TMDB API distingue nettamente tra uso gratuito e uso commerciale:

Tipologia di utilizzo	Costo	Requisiti e limiti
Uso Non Commerciale (Developer)	Gratuito	L'app non deve generare alcun ricavo (niente pubblicità, acquisti in-app, abbonamenti o app a pagamento). È obbligatorio citare TMDB e mostrare il loro logo come fonte dei dati.
Piano Commerciale Standard	$149 / mese	Obbligatorio non appena inizi a monetizzare in qualsiasi modo (anche solo con banner pubblicitari o un piccolo abbonamento). Copre progetti con meno di 1 milione di dollari di ricavi annui e meno di 2 milioni di utenti.
Enterprise / Grandi volumi	Su preventivo	Per aziende o app che superano le soglie del piano commerciale standard o necessitano di accordi su misura (es. Plex, Letterboxd, Trakt).

Nota tecnica sui limiti (Rate Limits): TMDB non impone più un limite rigido al numero totale di chiamate giornaliere, ma applica un limite di velocità (rate limit) che si aggira intorno alle 40–50 richieste al secondo per singolo indirizzo IP. Per ottimizzare le prestazioni ed evitare blocchi, è buona norma mettere in cache i dati statici (come la lista dei generi o le schede dei film) sul tuo server o sul dispositivo dell'utente.
Se vuoi approfondire, posso mostrarti:
• Un esempio pratico di chiamata API combinata (es. film su Netflix Italia con un determinato attore e genere)
• Come gestire la cache dei dati per velocizzare l'app
• Alternative gratuite o più economiche (come TVMaze o OMDb) se intendi monetizzare fin da subito
Dimmi pure su cosa preferisci concentrarti.

### Skill
non esiste una skill ufficiale sviluppata direttamente dal team di TMDB o da Anthropic per Claude Code, ma la community ha creato sia skill pronte all'uso sia server MCP (Model Context Protocol) molto validi che puoi installare in pochi secondi.
A seconda di cosa devi fare con Claude Code, hai due strade principali:

1. Installare una Skill della community (per far scrivere codice a Claude)

Se vuoi che Claude Code conosca bene gli endpoint, i parametri di filtro e le best practice di TMDB mentre sviluppa la tua app, puoi usare la skill della community su Skills Directory:
bash
npx -y skills add openclaw/skills --skill tmdb --agent claude-code
Usa il codice con cautela.
Questo comando crea automaticamente il file SKILL.md nella cartella .claude/skills del tuo progetto, istruendo Claude su come strutturare le chiamate per film, serie TV, cast e disponibilità streaming.

2. Collegare un Server MCP (per far interrogare l'API a Claude)

Se vuoi che Claude Code possa interrogare direttamente il database di TMDB dal terminale (utile per testare i payload reali, verificare gli ID dei provider italiani o controllare come arrivano i dati), conviene collegare un server MCP. Uno dei più completi è cyanheads/tmdb-mcp-server:
bash
claude mcp add tmdb-mcp-server -e TMDB_API_KEY=il_tuo_read_access_token -- npx -y @cyanheads/tmdb-mcp-server
Usa il codice con cautela.
(Nota: richiede il "Read Access Token" v4 gratuito che trovi nelle impostazioni API del tuo account TMDB).