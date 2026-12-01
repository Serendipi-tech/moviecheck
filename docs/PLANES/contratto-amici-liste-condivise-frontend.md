# Contratto: schermate Amici e liste condivise

**Stato:** 1 giro di revisione indipendente, 3 bloccanti + 2 precisazioni corrette · 01/12/2026
**Serve a:** i 2 agenti dell'onda descritta in §4
**Dipende da:** [`amici-liste-condivise.md`](amici-liste-condivise.md) — modello dati,
permessi e schema GraphQL **già scritti, uniti e verificati dal vivo** (commit
`104aa08`/`24f5b21`/`40b51c5`). Questo contratto copre solo l'ultima fase di quel
piano (§7: "le ultime due fasi si prestano all'albero di agenti").

> Due revisori indipendenti hanno convergito, da angoli diversi, sullo stesso
> bloccante centrale: nessun file era assegnato per la ricerca utenti con debounce
> (`searchUsers`) — il contratto citava `usePersonSearch`/`useKeywordSearch` come
> pattern di riferimento ma non ne replicava l'hook dedicato nella tabella di
> ownership. Un revisore ha trovato anche che il contratto stesso prescriveva una
> violazione di CLAUDE.md §4 (logica di derivazione dati dentro un organism invece
> che in un hook) in `ListDetailScreen.tsx`. Corretti entrambi, più due precisazioni
> minori (azione "Aggiungi" renderizzata esplicitamente, passi concreti del
> rompi-apposta).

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
- `sendFriendRequest`/`addListMember` normalizzano lo username in minuscolo da
  soli (`.toLowerCase()`); `searchUsers` usa invece un confronto case-insensitive
  (`mode: "insensitive"`) — risultato equivalente per chi chiama, ma per
  meccanismi diversi. Il client non deve normalizzare in nessuno dei tre casi.

---

## 3. Props dei componenti nuovi

| componente | tipo | props |
| ---------- | ---- | ----- |
| `FriendRequestCard` | molecule | `{ request: { id: string; requester: PublicUser }, onAccept: () => void, onReject: () => void }` — usa `UserRow` internamente, azione = due `Button` (`t("friends.accept")`/`t("friends.reject")`) |
| `UserSearchField` | molecule | `{ query: string, onQueryChange: (q) => void, results: PublicUser[], onAdd: (user: PublicUser) => void }` — **non** righe nude come `PersonPicker`/`KeywordPicker`: ogni risultato è un `UserRow` con `action={<Button label={t("friends.add")} onPress={() => onAdd(user)} />}`, altrimenti la chiave i18n `friends.add` non avrebbe dove apparire |
| `FriendsScreen` | organism | nessuna prop — sezioni: ricerca (`UserSearchField`, `onAdd` → mutation `sendFriendRequest`), richieste ricevute (`FriendRequestCard` per ognuna), amici (`UserRow` semplice, nessuna azione) |

`FriendsScreen` usa `Screen` (atom) con `title={t("friends.title")}`, non `flush`
(contenuto verticale a liste, non una griglia).

---

## 4. Le due onde — 2 agenti in parallelo, file completamente disgiunti

| agente | possiede | non tocca |
| ------ | -------- | --------- |
| **amici** | `mobile/src/gql_crud/friendship/{queries,mutations}.ts` (nuovi), `mobile/src/utils/hooks/useFriends.ts` (myFriends + pendingFriendRequests + le due mutation, un hook solo — stesso stile di `useLists`), **`mobile/src/utils/hooks/useUserSearch.ts`** (nuovo — `searchUsers` + `useDebounce`, stesso schema di `usePersonSearch.ts`/`useKeywordSearch.ts`: nessuna query/debounce dentro `UserSearchField.tsx` o `FriendsScreen.tsx`, per CLAUDE.md §3/§5), `mobile/src/components/molecules/{FriendRequestCard,UserSearchField}.tsx`, `mobile/src/components/organisms/FriendsScreen.tsx` | `backend/`, `ListsScreen.tsx`, `ListDetailScreen.tsx`, `UserRow.tsx` |
| **liste-condivise** | `mobile/src/gql_crud/listMember/mutations.ts` (nuovo), **`mobile/src/utils/hooks/useListMembers.ts`** (nuovo — chiama `useLists()` internamente, fa `.find(l => l.id === listId)` e ritorna già `{ list, isOwner, owner, members, addMember, removeMember }`; le mutation hanno `refetchQueries: [{query: MY_LISTS}]`. La selezione della lista corrente è una trasformazione dati: deve vivere qui, non dentro `ListDetailScreen.tsx`, per CLAUDE.md §4), `mobile/src/components/organisms/{ListsScreen,ListDetailScreen}.tsx` | `backend/`, `FriendsScreen.tsx`, i file dell'agente amici, `UserRow.tsx` |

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
resto): legge `isOwner`/`members`/`owner`/`addMember`/`removeMember` da
`useListMembers(listId)` (sopra) — il componente non fa il `.find()` da solo, né
chiama `useLists()` direttamente per questo. Visibile **solo se `isOwner`**: campo
`TextField` + bottone "Invita" (`listMembers.addPlaceholder`/`add`) e, per riga
membro, un `UserRow` con azione "Rimuovi" (`listMembers.remove`).

---

## 5. Verifica richiesta

1. `npx tsc --noEmit` pulito nei file di competenza di ciascun agente.
2. **Rompi apposta, passi concreti** (non solo "forzare isOwner" in astratto —
   eseguibile con gli strumenti che l'agente ha, signup è self-service):
   a. crea due account via `signup` (es. curl diretto al backend, come ha fatto
      il coordinatore per verificare il modello);
   b. come account 1, crea una lista e invita l'account 2 come membro
      (`addListMember`);
   c. nel codice di `ListDetailScreen.tsx`/`useListMembers.ts`, forza
      temporaneamente `isOwner` a `true` indipendentemente dal valore reale;
   d. da loggato come account 2 (logout/login — una sola sessione JWT in
      `expo-secure-store`), premi "Rimuovi" su un membro: la richiesta GraphQL
      deve tornare l'errore `"Lista non trovata"` dal backend, **nonostante** il
      bottone fosse visibile — prova che il controllo vero è nel resolver, non
      nel client;
   e. ripristina `isOwner` al valore reale, verifica che il bottone torni
      nascosto per l'account 2.
3. Dopo l'unione: verificare dal vivo (già fatto lato backend, ripetere lato
   mobile) che un membro non proprietario non veda i controlli di gestione membri.
