const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const CACHE_TTL_MS = 5 * 60 * 1000;

type CacheEntry = { expiresAt: number; data: unknown };
const cache = new Map<string, CacheEntry>();

function getApiKey(): string {
  const key = process.env.TMDB_API_KEY;
  if (!key) throw new Error("TMDB_API_KEY non configurato");
  return key;
}

// Cache in-memory semplice: evita di richiamare TMDB per gli stessi parametri entro il TTL.
// ttlMs permette TTL più lunghi per dati che cambiano raramente (paese/piattaforme, cataloghi).
export async function tmdbGet<T>(
  path: string,
  params: Record<string, string | number | undefined> = {},
  ttlMs: number = CACHE_TTL_MS,
): Promise<T> {
  const query = new URLSearchParams({ language: "it-IT" });
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) query.set(key, String(value));
  }
  const cacheKey = `${path}?${query.toString()}`;

  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data as T;
  }

  const response = await fetch(`${TMDB_BASE_URL}${path}?${query.toString()}`, {
    headers: { Authorization: `Bearer ${getApiKey()}` },
  });
  if (!response.ok) {
    throw new Error(`TMDB ${path} ha risposto ${response.status}`);
  }

  const data = (await response.json()) as T;
  cache.set(cacheKey, { expiresAt: Date.now() + ttlMs, data });
  return data;
}
