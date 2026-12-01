# Contratto: schermate Amici e liste condivise

**Stato:** da sottoporre a revisione indipendente prima del lancio · 01/12/2026
**Serve a:** i 2 agenti dell'onda descritta in §4
**Dipende da:** [`amici-liste-condivise.md`](amici-liste-condivise.md) — modello dati,
permessi e schema GraphQL **già scritti, uniti e verificati dal vivo** (commit
`104aa08`/`24f5b21`/`40b51c5`). Questo contratto copre solo l'ultima fase di quel
piano (§7: "le ultime due fasi si prestano all'albero di agenti").

> Rispetto ai contratti precedenti di questo progetto, questo è più leggero: il
> backend non è una stima, è già in esecuzione e testato dal vivo (due utenti di
> prova, richiesta incrociata, accesso condiviso, tentativo illegittimo rifiutato
> e corretto). Qui si fissano solo le props e la divisione dei file lato mobile.

---

## 1. Cosa è già pronto (non va rifatto)

| cosa | dove |
| ---- | ---- |
| Schema GraphQL: `myFriends`, `pendingFriendRequests`, `searchUsers`, `sendFriendRequest`, `respondToFriendRequest`, `addListMember`, `removeListMember` | `backend/GraphQL/Models/{friendship,listMember}/` |
| `PublicUser` (id, username, displayName — mai l'email) | backend + `mobile/src/types/domain.ts` |
| `User.username` pubblico, signup aggiornato | backend + `SignupForm.tsx` + `useAuth.ts` |
| `ListSummary` esteso con `isOwner`, `owner: PublicUser`, `members: PublicUser[]` | `mobile/src/types/domain.ts` + `MY_LISTS` in `mobile/src/gql_crud/list/queries.ts` |
| Tab "Amici" (5ª, icona `people`/`people-outline`), rotta `app/(tabs)/friends.tsx` → `FriendsScreen` (non ancora scritto, rosso atteso) | `app/(tabs)/_layout.tsx`, `app/(tabs)/friends.tsx` |
| `UserRow` — avatar a iniziale, username, nome, slot azione variabile | `mobile/src/components/molecules/UserRow.tsx` |
| Namespace i18n `friends.*` e `listMembers.*` | `mobile/src/i18n/locales/it.json` |

**Nessun agente tocca questi file.** Se manca una chiave i18n o un campo, fermati e
chiedi — non aggiungerlo tu.

---

## 2. Forma esatta delle operazioni GraphQL (verificate dal vivo)

```graphql
myFriends: [PublicUser!]!
pendingFriendRequests: [Friendship!]!   # Friendship { id status requester { id username displayName } }
searchUsers(query: String!): [PublicUser!]!

sendFriendRequest(username: String!): Friendship!     # { id status }
respondToFriendRequest(friendshipId: ID!, accept: Boolean!): Boolean!

addListMember(listId: ID!, username: String!): List!      # restituisce la lista con members aggiornato
removeListMember(listId: ID!, userId: ID!): List!          # idem
```

Comportamenti già verificati, da non ridecidere:
- `sendFriendRequest` verso chi ti ha già scritto **accetta invece di duplicare**.
- `respondToFriendRequest(accept: false)` **cancella la riga** (un rifiuto non si
  conserva, l'altro può riprovare).
- `addListMember`/`removeListMember` lanciano `"Lista non trovata"` se chi chiama
  non è il proprietario — **non** un booleano silenzioso.
- `searchUsers`/`sendFriendRequest` si aspettano lo username in minuscolo: il
  backend normalizza da solo, il client non deve farlo (ma può, è idempotente).

---

## 3. Props dei componenti nuovi

| componente | tipo | props |
| ---------- | ---- | ----- |
| `FriendRequestCard` | molecule | `{ request: { id: string; requester: PublicUser }, onAccept: () => void, onReject: () => void }` — usa `UserRow` internamente, azione = due `Button` (`t("friends.accept")`/`t("friends.reject")`) |
| `UserSearchField` | molecule | `{ query: string, onQueryChange: (q) => void, results: PublicUser[], onSelect: (user: PublicUser) => void }` — stesso pattern di `PersonPicker`/`KeywordPicker` (debounce con `useDebounce`, già esistente in `utils/hooks/`) |
| `FriendsScreen` | organism | nessuna prop — sezioni: ricerca (`UserSearchField`, azione "Aggiungi" su ogni risultato → `sendFriendRequest`), richieste ricevute (`FriendRequestCard` per ognuna), amici (`UserRow` semplice, nessuna azione) |

`FriendsScreen` usa `Screen` (atom) con `title={t("friends.title")}`, non `flush`
(contenuto verticale a liste, non una griglia).

---

## 4. Le due onde — 2 agenti in parallelo, file completamente disgiunti

| agente | possiede | non tocca |
| ------ | -------- | --------- |
| **amici** | `mobile/src/gql_crud/friendship/{queries,mutations}.ts` (nuovi), `mobile/src/utils/hooks/useFriends.ts` (myFriends + pendingFriendRequests + le due mutation, un hook solo — stesso stile di `useLists`), `mobile/src/components/molecules/{FriendRequestCard,UserSearchField}.tsx`, `mobile/src/components/organisms/FriendsScreen.tsx` | `backend/`, `ListsScreen.tsx`, `ListDetailScreen.tsx`, `UserRow.tsx` |
| **liste-condivise** | `mobile/src/gql_crud/listMember/mutations.ts` (nuovo), `mobile/src/utils/hooks/useListMembers.ts` (addListMember/removeListMember, `refetchQueries: [{query: MY_LISTS}]`), `mobile/src/components/organisms/{ListsScreen,ListDetailScreen}.tsx` | `backend/`, `FriendsScreen.tsx`, i file dell'agente amici, `UserRow.tsx` |

Entrambi consumano `UserRow` (già scritto) senza modificarlo. Nessuna dipendenza fra
i due agenti: `liste-condivise` non ha bisogno che `amici` esista per mostrare
proprietario/membri di una lista (i dati arrivano già da `MY_LISTS`, estesa).

### Cosa cambia in `ListsScreen.tsx`

Mostrare, per ogni riga: se `!item.isOwner`, un'etichetta
`t("listMembers.sharedBy", { username: item.owner.username })` al posto
dell'azione "Elimina" (che resta visibile solo su `isOwner === true` — eliminare una
lista di un altro non è nel modello, il backend la rifiuterebbe comunque).

### Cosa cambia in `ListDetailScreen.tsx`

Nuova sezione membri, sotto la griglia o sopra (a scelta dell'agente, coerente col
resto): usa `useLists().lists.find(l => l.id === listId)` per leggere `isOwner`/
`members`/`owner` della lista corrente — **non serve una nuova query**, `useLists()`
è già chiamato in questo file per `removeItemFromList`. Visibile **solo se
`isOwner`**: campo `TextField` + bottone "Invita" (`listMembers.addPlaceholder`/`add`)
e, per riga membro, un `UserRow` con azione "Rimuovi" (`listMembers.remove`).

---

## 5. Verifica richiesta

1. `npx tsc --noEmit` pulito nei file di competenza di ciascun agente.
2. **Rompi apposta**: sulla sezione membri, forzare `isOwner` a `true` per un
   membro non proprietario e verificare che il backend rifiuti comunque la
   mutation (il controllo vero è lì, non nel client — il client nasconde solo il
   bottone, non è l'unica barriera).
3. Dopo l'unione: verificare dal vivo (già fatto lato backend, ripetere lato
   mobile) che un membro non proprietario non veda i controlli di gestione membri.
