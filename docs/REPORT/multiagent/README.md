# Rapporti sull'uso del metodo multiagente

Questa cartella contiene i rapporti prodotti applicando
[`docs/metodo-agenti/METODO.md`](../../metodo-agenti/METODO.md) (versione 2.0) al progetto
Moviecheck. **Il contenuto è sul metodo, non sul prodotto**: cosa è stato deciso, quali regole
sono state applicate, cosa ha funzionato, cosa no, quanto è costato in token e tempo.

Per i contenuti applicativi (contratti, schermate, backend) vedere `docs/PLANES/`. Qui si entra
solo per capire *come* è stato prodotto quel lavoro, non *cosa* contiene.

## Indice

| rapporto | episodio del metodo | cosa dà al metodo |
| -------- | -------------------- | ------------------ |
| [`01-contratto-fase0.md`](01-contratto-fase0.md) | Scrittura del contratto + doppia revisione indipendente (regole 15, 17) | Conferma regola 17 con un caso a 6 bloccanti; mostra un difetto di correzione che rientra nella correzione stessa — l'esatto rischio che la regola 17 esiste per intercettare |
| [`02-ondata1-fondamenta.md`](02-ondata1-fondamenta.md) | 3 agenti in parallelo (backend, atoms, molecole), file disgiunti (regole 10, 14, 18) | Caso pulito: zero conflitti, un solo intervento del coordinatore, rompi-apposta applicato con esito positivo. È il caso **base di confronto** per il rapporto 03 |
| [`03-ondata2-schermate.md`](03-ondata2-schermate.md) | 4 agenti in parallelo (schermate), stesso mandato del rapporto 02 | **Trova due difetti non coperti dalle 19 regole**: installazioni `npm` parallele che si corrompono in silenzio su Windows, e un pattern di attesa che un agente non abbandona nemmeno su istruzione esplicita — costato ~509.000 token su un solo figlio senza consegna propria |

## Come leggerli

Ogni rapporto riporta solo i numeri che ha potuto misurare — dai log reali delle sessioni
agente dove disponibili (rapporto 03), da timestamp dei commit dove i log non c'erano più
(rapporti 01 e 02). Dove un numero non è misurabile, il rapporto lo dice esplicitamente invece
di stimarlo: la stessa disciplina che il metodo chiede a sé stesso in `PROVE.md`.

## Stato rispetto al metodo

Nessuno di questi tre episodi ha ancora prodotto una proposta di modifica a `METODO.md`: i due
difetti nuovi trovati nel rapporto 03 sono segnalati come **candidati**, non ancora promossi a
regola, perché misurati su un solo episodio (il metodo stesso richiede più casi prima di fissare
un numero — vedi la tabella "quali regole ti riguardano" in `METODO.md`).
