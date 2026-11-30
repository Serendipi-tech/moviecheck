# CLAUDE.md — Regole di Ingegneria Frontend/Backend
## Moviecheck

> Queste regole sono assolute. Vanno seguite in ogni implementazione, refactor e
> revisione di codice, senza eccezioni.

---

## 0. Cos'è Moviecheck

App **React Native (Expo)** per la ricerca avanzata di film e serie TV su dati TMDB
(piattaforma, genere, cast, keyword...), con account utente per salvare **valutazioni**,
**preferiti**, **liste** e **filtri di ricerca salvati**. I dati utente sono collegati
ai contenuti TMDB **per riferimento** (`tmdbId` + `mediaType`): il catalogo TMDB non
viene mai duplicato nel nostro DB.

Backend e DB usano lo stesso metodo di `freedihare-2R-first-app`: **GraphQL + Prisma**.
Il frontend è invece **React Native (Expo)**, non una SPA web.

---

## 1. Principi di Architettura

Il codice è:
- **Modulare** — ogni unità ha una responsabilità chiara e singola
- **Tipizzato** — TypeScript strict ovunque, niente `any`
- **Scalabile** — nuove feature non richiedono di ristrutturare codice esistente
- **Orientato al riuso** — si costruisce per riusare, non per duplicare
- **UI/logica separate** — i componenti visuali non contengono mai logica di business
- **Backend-driven verso TMDB** — il client mobile non chiama mai direttamente le API
  TMDB né detiene la API key: passa sempre dal backend GraphQL (vedi `architecture.md`)

---

## 2. Struttura del Progetto

```
Moviecheck/
├─ mobile/                         ← frontend - Expo (React Native + Expo Router)
│  ├─ app/                         → route Expo Router (SOLO composizione, zero logica)
│  │  ├─ (auth)/
│  │  ├─ (tabs)/
│  │  ├─ movie/[id].tsx
│  │  └─ _layout.tsx
│  ├─ src/
│  │  ├─ components/
│  │  │  ├─ atoms/        → elementi UI base (Button, Input, Label…)
│  │  │  ├─ molecules/    → combinazioni di atomi (Field, MovieCardHeader…)
│  │  │  └─ organisms/    → sezioni UI complesse (MovieList, FilterPanel…)
│  │  ├─ gql_crud/
│  │  │  └─ .../models/
│  │  │     ├─ queries.ts
│  │  │     └─ mutations.ts
│  │  ├─ utils/
│  │  │  ├─ hooks/        → hook custom (logica di stato/dati)
│  │  │  └─ generic_function.ts
│  │  ├─ types/           → tipi e interfacce condivisi
│  │  ├─ theme/           → `palette.js` (unica fonte colori) + `colors.ts` + `global.css`
│  │  └─ i18n/            → `index.ts` (init i18next) + `locales/<lingua>.json`
│  ├─ app.json, babel.config.js, metro.config.js, tailwind.config.js, tsconfig.json
│
├─ backend/                        ← Node + GraphQL + Prisma
│  ├─ generated/prisma/
│  ├─ GraphQL/
│  │  ├─ Models/
│  │  │  ├─ .../model/
│  │  │  │  ├─ index.ts
│  │  │  │  ├─ model.mutations.ts
│  │  │  │  ├─ model.objects.ts
│  │  │  │  └─ model.queries.ts
│  │  │  └─ index.ts
│  │  ├─ Builder.ts
│  │  ├─ enum.ts
│  │  └─ schema.ts
│  ├─ prisma/schema.prisma
│  ├─ src/
│  │  ├─ lib/
│  │  │  ├─ auth.ts       → verifica JWT, popola context.user
│  │  │  ├─ prisma.ts
│  │  │  └─ tmdb.ts       → client/cache verso TMDB (API key solo qui)
│  │  └─ index.ts
│  ├─ .env, package.json, prisma.config.ts, tsconfig.json
│
├─ CLAUDE.md
├─ architecture.md
├─ preliminare.md
└─ package.json                    ← root: script dev (concurrently mobile+backend)
```

**Posizionamento del codice — obbligatorio:**

| Tipo di codice          | Posizione                      |
|--------------------------|--------------------------------|
| UI pura                 | `mobile/src/components/`       |
| Route Expo Router       | `mobile/app/` (solo composizione, chiama hook) |
| Hook custom             | `mobile/src/utils/hooks/`      |
| Funzioni generiche      | `mobile/src/utils/generic_function.ts` |
| Query GraphQL           | `mobile/src/gql_crud/.../queries.ts` |
| Mutation GraphQL        | `mobile/src/gql_crud/.../mutations.ts` |
| Tipi / interfacce       | `mobile/src/types/`            |
| Token / design tokens   | `mobile/src/theme/palette.js` (+ `colors.ts`) |
| Stringhe UI / traduzioni | `mobile/src/i18n/locales/<lingua>.json` |

---

## 3. Regole dei Componenti React Native

Un componente UI:
- **Deve** essere riusabile
- **Deve** ricevere dati solo tramite props tipizzate
- **Può** avere varianti UI dello stesso componente (`danger`, `primary`, `ghost`…)
- **Non deve** contenere logica di business
- **Non deve** chiamare GraphQL (nessuna query, nessuna mutation)
- **Non deve** eseguire fetch o trasformazioni dati complesse
- **Non deve** essere annidato a matrioska (es. `Card > TitleCard > TitleContent`)

Le **route Expo Router** (file in `mobile/app/`) sono trattate come componenti sottili:
compongono `organisms`/hook già pronti, non contengono logica propria oltre al routing
(parametri, redirect).

```typescript
type RatingBadgeProps = {
  score: number;
  onPress?: () => void;
};

export function RatingBadge({ score, onPress }: RatingBadgeProps) {
  return (
    <Pressable onPress={onPress} className="flex-row items-center gap-1 rounded-full bg-surface px-2 py-1">
      <Text className="text-sm font-medium text-text">{score.toFixed(1)}</Text>
    </Pressable>
  );
}
```

---

## 4. Regole su Hook e Logica

**Tutta la logica vive in `mobile/src/utils/`**, inclusi:
- Hook custom
- Helper
- Funzioni di trasformazione dati
- Gestione stato complessa (es. token JWT in `expo-secure-store`)

Un componente UI chiama solo l'hook — non implementa mai ciò che l'hook fa.

```typescript
// utils/hooks/useToggleFavorite.ts
export function useToggleFavorite() {
  const [mutate, state] = useMutation(TOGGLE_FAVORITE);

  const toggleFavorite = async (tmdbId: number, mediaType: MediaType) => {
    return mutate({ variables: { tmdbId, mediaType } });
  };

  return { toggleFavorite, ...state };
}
// Il componente UI chiama solo toggleFavorite() — nient'altro.
```

---

## 5. Regole GraphQL

- Tutte le operazioni GraphQL vivono **solo** in `mobile/src/gql_crud/`
- Suddivise per modello (una cartella per modello: `user`, `rating`, `favorite`,
  `list`, `savedFilter`, `discover`)
- Query e mutation in file separati
- **Mai** scrivere `gql` inline dentro un componente o una route
- Il backend è l'**unico** punto che parla con TMDB (vedi `src/lib/tmdb.ts`); il
  mobile non detiene mai la API key TMDB

---

## 6. Limiti di Dimensione del Codice

| Elemento    | Limite          |
|-------------|-----------------|
| Funzione    | ~40–80 righe    |
| Hook        | ~150 righe      |
| Componente  | ~200–300 righe  |

**Se un limite viene superato → splittare il codice.**

---

## 7. Regole di Styling

- Styling con **NativeWind** (Tailwind su React Native), utility-first
- **Tema scuro di default** (unico tema attualmente supportato): `app.json` ha
  `userInterfaceStyle: "dark"`, `StatusBar` è forzata su `style="light"` in
  `app/_layout.tsx`. Non introdurre un secondo tema/light-mode finché non richiesto
  esplicitamente
- Colori e token di design provengono **solo** da `mobile/src/theme/palette.js`
  (richiesto sia da `tailwind.config.js` per le className, sia da `colors.ts` per i
  props React Native che non accettano className, es. `tabBarActiveTintColor`,
  `placeholderTextColor`, `ActivityIndicator color`) — nessun colore hex inline altrove
- Evitare stringhe di classi eccessivamente lunghe — estrarre componenti riusabili
- Nessuno `StyleSheet.create` con colori hardcoded: se serve uno stile non esprimibile
  in utility class, il valore numerico/colore deve comunque venire da `theme/`

---

## 7bis. Regole di Internazionalizzazione (i18n)

- Libreria: **i18next + react-i18next**. Inizializzazione in `mobile/src/i18n/index.ts`,
  importata una sola volta (side-effect) in `app/_layout.tsx`
- **Nessuna stringa UI hardcoded** nei componenti/route: ogni testo visibile passa da
  `useTranslation()` e una chiave in `mobile/src/i18n/locales/<lingua>.json`
- Oggi esiste solo `it.json`. Aggiungere una lingua significa solo creare il nuovo file
  locale e registrarlo in `resources` dentro `i18n/index.ts` — non toccare i componenti
- Chiavi organizzate per schermata/dominio (`auth.login.title`, `favorites.empty`, …),
  non per componente

---

## 8. Commenti nel Codice

I commenti devono:
- Essere scritti **in italiano**
- Spiegare **cosa** e **perché**, solo quando la logica non è ovvia
- Essere concisi

```typescript
// TMDB restituisce generi diversi per film e serie: va passato mediaType   ✔
// chiamo la funzione                                                       ✗
```

---

## 9. Best Practice Obbligatorie

Sempre:
- **TypeScript strict** — niente `any`, niente tipi implicit
- **Nomi descrittivi** per variabili, funzioni e tipi
- Evitare **duplicazione di logica**
- Preferire **funzioni pure**
- Usare **early return** per ridurre il nesting
- **UI e logica separate**
- **Token JWT** salvato solo in `expo-secure-store`, mai in `AsyncStorage` semplice
- **API key TMDB** solo lato backend (`backend/.env`), mai nel bundle mobile

---

## 10. Vietato

| Pattern vietato                                         |
|----------------------------------------------------------|
| Logica di business dentro componenti UI o route Expo Router |
| Mutation GraphQL chiamate da componenti                 |
| Chiamate dirette a TMDB dal client mobile               |
| Funzioni gigantesche (oltre il limite)                  |
| Componenti monolitici (oltre il limite)                 |
| Tipi implicit / `any`                                   |
| Stili hardcoded non definiti in `theme/`                 |
| Stringhe UI hardcoded fuori da `i18n/locales/`           |
| Componenti annidati a matrioska                          |
| Logica duplicata tra file                                |
| Token JWT in storage non sicuro                          |

---

## 11. Protocollo di Risposta (Workflow di Claude)

Alla ricezione di un task, Claude deve seguire questa sequenza:

1. **Leggere** i file esistenti rilevanti prima di scrivere codice
2. **Identificare** la posizione corretta per ogni pezzo di codice (vedi §2)
3. **Verificare** che nessuna regola dei §3–9 venga violata prima di scrivere
4. **Scrivere** il cambiamento minimo e focalizzato — nessuna aggiunta non richiesta
5. **Splittare** ciò che supera i limiti di dimensione del §6
6. **Mai** aggiungere commenti che spiegano l'ovvio; solo in italiano quando la logica
   non è banale

Da non fare:
- Refactoring di codice non parte del task
- Aggiungere feature non esplicitamente richieste
- Aggiungere error handling per scenari impossibili
- Creare abstraction per operazioni one-off
