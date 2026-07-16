export interface CacheEntry<T = unknown> { value: T; expiresAt: number }

const memoryCache = new Map<string, CacheEntry>()
const PREFIX = 'pmo:http-cache:'

function valid<T>(entry?: CacheEntry<T> | null): entry is CacheEntry<T> {
  return Boolean(entry && entry.expiresAt > Date.now())
}

export function getCache<T>(key: string, persistent = false): T | undefined {
  const memory = memoryCache.get(key) as CacheEntry<T> | undefined
  if (valid(memory)) return memory.value
  memoryCache.delete(key)
  if (!persistent || typeof window === 'undefined') return undefined
  try {
    const stored = JSON.parse(localStorage.getItem(PREFIX + key) || 'null') as CacheEntry<T> | null
    if (valid(stored)) { memoryCache.set(key, stored); return stored.value }
    localStorage.removeItem(PREFIX + key)
  } catch { /* 缓存损坏或隐私模式下，跳过缓存即可 */ }
  return undefined
}

export function setCache<T>(key: string, value: T, ttl: number, persistent = false) {
  const entry: CacheEntry<T> = { value, expiresAt: Date.now() + ttl }
  memoryCache.set(key, entry)
  if (persistent && typeof window !== 'undefined') {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(entry)) } catch { /* 容量不足时保留内存缓存 */ }
  }
}

export function removeCache(key: string) {
  memoryCache.delete(key)
  if (typeof window !== 'undefined') localStorage.removeItem(PREFIX + key)
}

export function clearCache() {
  memoryCache.clear()
  if (typeof window !== 'undefined') Object.keys(localStorage).filter((key) => key.startsWith(PREFIX)).forEach((key) => localStorage.removeItem(key))
}
