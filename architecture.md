## Architettura

Moviecheck/

│

├─ **mobile/** ← frontend - React Native (Expo + Expo Router)
│ ├─ app/                           ← route (file-based routing)
│ │ ├─ (auth)/
│ │ │ ├─ login.tsx
│ │ │ └─ signup.tsx
│ │ ├─ (tabs)/
│ │ │ ├─ index.tsx                  (Discover / ricerca)
│ │ │ ├─ favorites.tsx
│ │ │ ├─ lists.tsx
│ │ │ └─ profile.tsx
│ │ ├─ movie/[id].tsx
│ │ └─ _layout.tsx
│ ├─ src/
│ │ ├─ components/
│ │ │ ├─ atoms
│ │ │ ├─ molecules
│ │ │ └─ organisms
│ │ │
│ │ ├─ gql_crud/
│ │ │ ├─ user/{queries.ts, mutations.ts}
│ │ │ ├─ rating/{queries.ts, mutations.ts}
│ │ │ ├─ favorite/{queries.ts, mutations.ts}
│ │ │ ├─ list/{queries.ts, mutations.ts}
│ │ │ ├─ savedFilter/{queries.ts, mutations.ts}
│ │ │ └─ discover/{queries.ts}
│ │ │
│ │ ├─ utils/
│ │ │ ├─ hooks/
│ │ │ └─ generic_function.ts
│ │ │
│ │ ├─ types/
│ │ │
│ │ └─ theme/
│ │    ├─ global.css                (direttive NativeWind/Tailwind)
│ │    └─ tailwind.config.js
│ │
│ ├─ app.json
│ ├─ babel.config.js
│ ├─ metro.config.js
│ ├─ tailwind.config.js
│ ├─ tsconfig.json
│ └─ package.json
│
├─ **backend/** ← Node + GraphQL + Prisma
│ ├─ generated/
│ │ └─ prisma/
│ │
│ ├─ GraphQL/
│ │ ├─ Models/
│ │ │ ├─ user/      {index.ts, user.queries.ts, user.mutations.ts, user.objects.ts}
│ │ │ ├─ rating/     {index.ts, rating.queries.ts, rating.mutations.ts, rating.objects.ts}
│ │ │ ├─ favorite/   {index.ts, favorite.queries.ts, favorite.mutations.ts, favorite.objects.ts}
│ │ │ ├─ list/       {index.ts, list.queries.ts, list.mutations.ts, list.objects.ts}
│ │ │ ├─ listItem/   {index.ts, listItem.mutations.ts, listItem.objects.ts}
│ │ │ ├─ savedFilter/{index.ts, savedFilter.queries.ts, savedFilter.mutations.ts, savedFilter.objects.ts}
│ │ │ ├─ discover/   {index.ts, discover.queries.ts, discover.objects.ts}
│ │ │ └─ index.ts
│ │ │
│ │ ├─ Builder.ts
│ │ ├─ enum.ts
│ │ └─ schema.ts
│ │
│ ├─ prisma/
│ │ └─ schema.prisma
│ │
│ ├─ src/
│ │ ├─ lib/
│ │ │ ├─ auth.ts        → verifica JWT (Authorization: Bearer), popola context.user
│ │ │ ├─ prisma.ts       → istanza PrismaClient
│ │ │ └─ tmdb.ts         → fetch verso TMDB + cache in-memory con TTL
│ │ └─ index.ts          → Express + Apollo Server, endpoint /health
│ │
│ ├─ .env / .env.example
│ ├─ package.json
│ ├─ prisma.config.ts
│ └─ tsconfig.json
│
├─ CLAUDE.md
├─ architecture.md
├─ preliminare.md
├─ package.json          ← root: script dev (concurrently mobile+backend)
└─ .gitignore

## Perché non c'è Electron

A differenza del progetto di riferimento (`freedihare-2R-first-app`), Moviecheck è
**mobile-only** (iOS/Android via Expo). Non esiste un target desktop: niente
`electron/`, niente packaging Electron. Il build per store avviene con **EAS Build**
(Expo Application Services), non con `electron-builder`.

## Porte e URL

| Servizio                     | Porta/URL          | Note |
|-------------------------------|--------------------|------|
| Metro bundler (Expo dev)     | `8081`             | Default Expo, solo in dev |
| Backend GraphQL (locale)     | `4000`             | `Number(process.env.PORT) \|\| 4000` (`backend/src/index.ts`) |
| Backend GraphQL (hosting)    | iniettata dal provider | Endpoint pubblico su `/graphql` |

URL GraphQL nel mobile: **dinamico** via `EXPO_PUBLIC_GRAPHQL_URL` (le env var lette dal
client Expo devono avere il prefisso `EXPO_PUBLIC_`), con fallback a
`http://localhost:4000/graphql` in `mobile/src/utils/`.

> Attenzione: su un **device fisico** (non simulatore/emulatore) `localhost` punta al
> telefono stesso, non al computer. Serve l'IP LAN del computer (es.
> `http://192.168.1.x:4000/graphql`) oppure un tunnel Expo (`npx expo start --tunnel`).

## Come comunicano — Dev

```
npm run dev (concurrently)
│
├─ avvia Expo/Metro (porta 8081) → mobile/
└─ avvia backend con tsx --watch (porta 4000) → backend/
     │
     ▼
Expo Go / simulatore / device
     │
     ▼
Richieste GraphQL → http://<host>:4000/graphql
     │
     ▼
   auth.ts (verifica JWT) → resolver → Prisma → Postgres
                                   └─→ tmdb.ts (proxy + cache) → TMDB API
```

## Flusso Auth

Non esiste "utente attivo selezionato" come nel progetto desktop di riferimento: su
mobile serve un vero login.

| Layer                | Cosa fa                                      | File di riferimento |
|-----------------------|-----------------------------------------------|----------------------|
| **Mobile**            | signup/login, salva il JWT ricevuto           | `mobile/src/utils/hooks/useAuth.ts` |
| **Storage token**     | `expo-secure-store` (mai AsyncStorage semplice) | `mobile/src/utils/hooks/useAuth.ts` |
| **Richiesta GraphQL** | invia `Authorization: Bearer <jwt>`           | Apollo Client authLink, `mobile/src/main` (entry) |
| **Backend Context**   | verifica JWT, popola `context.user`           | `backend/src/lib/auth.ts` |
| **Resolver**          | usa `context.user` per filtrare/scrivere dati | `backend/GraphQL/Models/*` |

Password hashate con `bcryptjs` prima di finire in `User.passwordHash`; mai salvate
o loggate in chiaro.

## Flusso dati TMDB + dati utente

Il client mobile **non parla mai direttamente con TMDB**: passa sempre dal backend,
che:
1. Riceve la query GraphQL (es. `discoverMovies(filters)`);
2. Chiama TMDB tramite `backend/src/lib/tmdb.ts` (la API key vive solo in
   `backend/.env`), con cache in-memory a TTL per endpoint statici (generi, lista
   provider) e per le pagine di discover più richieste;
3. Arricchisce ogni risultato con i campi specifici dell'utente autenticato
   (`myRating`, `isFavorite`, `inLists`), letti da Prisma tramite `tmdbId` +
   `mediaType`;
4. Risponde con un'unica struttura GraphQL che unisce dati TMDB e dati utente.

> Nota legale: con il piano TMDB non commerciale è **obbligatorio** mostrare
> l'attribuzione/logo TMDB in app e non monetizzare (pubblicità, acquisti in-app,
> abbonamenti) — vedi `preliminare.md`. Se in futuro si monetizza, serve il piano
> commerciale TMDB ($149/mese).

## DB

Postgres (compatibile con qualsiasi provider, es. Supabase) via Prisma. Lo schema
(`backend/prisma/schema.prisma`) modella solo i dati utente — **non** il catalogo
TMDB — collegati ai contenuti TMDB tramite `tmdbId` + `mediaType` (enum `MOVIE`/`TV`):

- `User` — account, credenziali (password hashata)
- `Rating` — voto personale su un contenuto TMDB (`userId` + `tmdbId` + `mediaType` univoci)
- `Favorite` — contenuto TMDB salvato come preferito
- `List` + `ListItem` — liste personalizzate di contenuti TMDB
- `SavedFilter` — preset di filtri di ricerca `/discover` salvati (JSON dei parametri)

> `DATABASE_URL` reale (connessione al Postgres scelto) va fornita dall'utente in
> `backend/.env`; non è versionata. `backend/.env.example` documenta le variabili
> richieste.

## Build e packaging

| Comando                    | Cosa fa                                  | Output |
|-----------------------------|-------------------------------------------|--------|
| `npm run dev`              | Avvia dev (Expo + Backend)                | — |
| `npm run build:backend`    | Compila il backend con esbuild            | `backend/dist/index.cjs` |
| `cd mobile && eas build`   | Build nativo iOS/Android (richiede account Expo/EAS) | binario per store/TestFlight |

> Il deploy backend online (Render/altro) e il deploy EAS sono fuori dallo scope delle
> fondamenta: richiedono credenziali/account dell'utente.
