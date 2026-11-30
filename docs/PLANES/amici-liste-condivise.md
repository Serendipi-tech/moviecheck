# Amici e liste condivise

**Stato:** modello dati deciso, implementazione rimandata · 29/11/2026
**Dipende da:** [`frontend-rifacimento.md`](frontend-rifacimento.md) (va fatto prima)

---

## 1. Cosa aggiunge

Due capacità nuove, collegate:

- **Amici** — trovi una persona, le mandi una richiesta, lei accetta. L'amicizia è
  reciproca.
- **Liste condivise** — inviti i tuoi amici in una tua lista; loro possono
  aggiungere e togliere film.

Caso d'uso tipico: *«film da vedere insieme»*, costruita a quattro mani.

### Decisioni prese

| decisione | scelta | alternativa scartata |
| --------- | ------ | -------------------- |
| amicizia | richiesta + accettazione, reciproca | follow unidirezionale |
| ricerca persone | **username pubblico** | email esatta, codice invito |
| permessi sulla lista | i membri aggiungono e tolgono; solo il proprietario rinomina, elimina e gestisce i membri | sola lettura; ruolo scelto per invito |

### Confini espliciti

Si condividono **solo le liste**. Valutazioni, preferiti e filtri salvati restano
privati e invisibili agli amici. Se un giorno servirà renderli visibili, sarà una
decisione separata — non si eredita dalla condivisione delle liste.

---

## 2. Perché la ricerca è per username e non per email

Cercare per email funzionerebbe subito e senza campi nuovi, ma permetterebbe a chiunque
di scrivere un indirizzo qualsiasi e scoprire **se quella persona ha un account qui**.
È enumerazione di account: un'informazione che l'utente non ha mai acconsentito a
rendere pubblica.

Con uno username pubblico l'email resta un dato privato, usato solo per l'accesso.

> **Conseguenza da non dimenticare:** lo username va scelto alla registrazione, quindi
> il form di signup acquista un campo e una validazione (univocità, caratteri ammessi).

---

## 3. Modello dati

### Campo nuovo su `User`

```prisma
model User {
  id           String   @id @default(cuid())
  email        String   @unique    // privata: solo per l'accesso
  username     String   @unique    // NUOVO — pubblica: è così che ti trovano
  passwordHash String
  displayName  String?
  // ...
}
```

> **Questo campo conviene aggiungerlo subito, prima del resto.** La tabella `User` è
> oggi vuota: una colonna unica e obbligatoria si aggiunge gratis. Dopo che esistono
> utenti reali, serve inventare uno username per ciascuno prima di poter applicare il
> vincolo di unicità.

### Amicizia

```prisma
enum FriendshipStatus {
  PENDING
  ACCEPTED
}

model Friendship {
  id          String           @id @default(cuid())
  requesterId String                              // chi ha chiesto
  requester   User             @relation("requester", fields: [requesterId], references: [id], onDelete: Cascade)
  addresseeId String                              // chi deve rispondere
  addressee   User             @relation("addressee", fields: [addresseeId], references: [id], onDelete: Cascade)
  status      FriendshipStatus @default(PENDING)
  createdAt   DateTime         @default(now())
  respondedAt DateTime?

  @@unique([requesterId, addresseeId])
}
```

**Una riga sola per amicizia**, non due: serve sapere *chi ha chiesto a chi* per poter
mostrare «Marco ti ha inviato una richiesta».

Un rifiuto **cancella la riga** invece di salvarla come `DECLINED`: conservare i
rifiuti significa tenere traccia di un "no" che nessuno dei due ha interesse a
rileggere, e impedirebbe di riprovare in futuro.

**Due casi che il vincolo di unicità NON copre**, e vanno gestiti nel resolver:

1. **Richiesta incrociata** — A chiede a B mentre B stava chiedendo ad A. Il vincolo
   `[requesterId, addresseeId]` non lo impedisce, perché le due righe hanno colonne
   invertite. → se esiste già la richiesta inversa in `PENDING`, la seconda richiesta
   **la accetta** invece di crearne una nuova. È anche l'esito che l'utente si aspetta.
2. **Richiesta a sé stessi** — `requesterId == addresseeId`. Va rifiutata esplicitamente.

**Leggere i propri amici tocca entrambe le colonne:**

```ts
// Un'amicizia accettata può avermi come richiedente O come destinatario
where: {
  status: "ACCEPTED",
  OR: [{ requesterId: me }, { addresseeId: me }],
}
```

### Membri di una lista

```prisma
model ListMember {
  id       String   @id @default(cuid())
  listId   String
  list     List     @relation(fields: [listId], references: [id], onDelete: Cascade)
  userId   String
  user     User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  joinedAt DateTime @default(now())

  @@unique([listId, userId])
}
```

Nessun campo "ruolo": essere membro **è** il permesso di scrittura, perché la scelta
presa è che tutti i membri possano aggiungere e togliere. Il proprietario resta
`List.userId`.

### Chi ha aggiunto cosa

```prisma
model ListItem {
  // ... campi esistenti
  addedById String?
  addedBy   User?   @relation(fields: [addedById], references: [id], onDelete: SetNull)
}
```

Nullable per due motivi concreti: le righe già esistenti non hanno un valore, e se un
utente viene cancellato il film deve restare nella lista degli altri.

---

## 4. Il cambiamento vero: l'autorizzazione

**Questa è la parte delicata del lavoro, non lo schema.**

Oggi ogni resolver delle liste scrive "mio" come uguaglianza:

| file | controllo attuale |
| ---- | ----------------- |
| `list.queries.ts` | `findMany({ where: { userId: ctx.user.id } })` |
| `list.mutations.ts` | `deleteMany({ where: { id, userId: ctx.user.id } })` |
| `listItem.mutations.ts` | `findOwnedList()` → `findFirst({ where: { id: listId, userId } })` |

Con le liste condivise **"mio" si sdoppia in due concetti diversi**, e confonderli
significa far modificare o leggere a qualcuno una lista che non è sua:

| concetto | chi | serve per |
| -------- | --- | --------- |
| **accesso** | proprietario **o** membro | vedere la lista, aggiungere, togliere |
| **proprietà** | solo il proprietario | rinominare, eliminare, invitare, rimuovere membri |

Un unico helper condiviso, così la condizione esiste in un posto solo:

```ts
// backend/src/lib/listAccess.ts
// Accesso in lettura/scrittura sui contenuti: proprietario oppure membro
export function listAccessWhere(userId: string) {
  return { OR: [{ userId }, { members: { some: { userId } } }] };
}
```

- `myLists`, `addItemToList`, `removeItemFromList` → `listAccessWhere()`
- `deleteList`, `renameList`, gestione membri → `{ id, userId: me }`, invariato

> **Qui va applicata la rottura intenzionale in fase di verifica:** togliere il
> controllo di proprietà da `deleteList` e assicurarsi che un test diventi rosso. Un
> permesso che nessun test sorveglia è esattamente il tipo di buco che resta verde.

### Un dettaglio che si dimentica facilmente

`List` ha `@@unique([userId, name])`. Resta corretto — è lo spazio dei nomi del
proprietario — ma significa che **`myLists` può restituire due liste con lo stesso
nome**: la tua "Horror" e la "Horror" che Marco ha condiviso con te. L'interfaccia deve
mostrare di chi è la lista, non solo come si chiama.

---

## 5. Un rischio di privacy nel livello GraphQL

Oggi il tipo `User` espone `id`, `email`, `displayName`. Quel tipo è pensato per
rappresentare **te stesso** (`me`).

Con gli amici compaiono query che restituiscono **altre persone**: risultati di
ricerca, richieste ricevute, membri di una lista. Se riusiamo lo stesso tipo `User`,
**l'email di tutti diventa interrogabile** da chiunque — in GraphQL basta chiedere il
campo.

→ Due tipi distinti, non uno:

| tipo | campi | usato per |
| ---- | ----- | --------- |
| `User` | id, email, username, displayName | solo `me` |
| `PublicUser` | id, username, displayName | ricerca, amici, membri, `addedBy` |

Nessun campo privato sul tipo pubblico: così l'errore non è possibile, invece che
sconsigliato.

---

## 6. Schermate e componenti nuovi

| schermata | contenuto |
| --------- | --------- |
| **Amici** (nuovo tab, o dentro Profilo) | elenco amici · richieste ricevute da accettare · ricerca per username |
| **Membri della lista** | chi partecipa · invita un amico · rimuovi membro *(solo proprietario)* |

| componente | tipo | note |
| ---------- | ---- | ---- |
| `UserRow` | molecule | avatar iniziale + username + displayName, con azione variabile (aggiungi / accetta / rimuovi) |
| `FriendRequestCard` | molecule | richiesta ricevuta, con i due bottoni accetta/rifiuta |
| `UserSearchField` | molecule | campo di ricerca username con risultati |

**Effetto sulle schermate del giro precedente:** `ListsScreen` dovrà distinguere le
liste proprie da quelle condivise con te, e `ListDetailScreen` acquisirà l'accesso ai
membri. Vanno scritte ora già sapendo che questo arriverà — non per implementarlo, ma
per non doverle riscrivere da capo.

---

## 7. Ordine di lavoro proposto

| quando | cosa |
| ------ | ---- |
| **subito, da solo** | campo `username` + sua gestione nel signup — finché `User` è vuota |
| dopo il giro frontend | `Friendship`, `ListMember`, `ListItem.addedBy` + migration |
| poi | `listAccess.ts` e riscrittura dei permessi *(la parte delicata)* |
| poi | `PublicUser` e query amici |
| infine | schermate Amici e Membri |

Le ultime due fasi si prestano all'albero di agenti; le prime tre no — sono in catena e
toccano gli stessi file.

---

## 8. Aperto per quando si arriva qui

**Nascondere una lista agli amici.** Nel modello sopra le liste sono private per
difetto: nessun amico vede nulla finché non lo inviti esplicitamente in *quella*
lista — quindi oggi non serve un campo "nascondi". Avrebbe senso solo se il modello
reale diventasse l'opposto (i tuoi amici vedono di default l'elenco delle tue liste,
es. dal tuo profilo, e tu ne nascondi alcune) — il che introdurrebbe anche una
schermata non ancora pensata: "le liste di un amico". Lasciato aperto, da valutare
quando si arriva a questo giro.
