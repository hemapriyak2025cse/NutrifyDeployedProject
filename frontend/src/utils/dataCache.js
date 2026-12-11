const cacheStore = new Map()
const inflightStore = new Map()

export const getCached = (key, ttlMs = 120_000) => {
  const entry = cacheStore.get(key)
  if (!entry) return null
  if (Date.now() - entry.timestamp > ttlMs) {
    return { data: entry.data, stale: true }
  }
  return { data: entry.data, stale: false }
}

export const setCached = (key, data) => {
  cacheStore.set(key, { data, timestamp: Date.now() })
  return data
}

export const invalidateCache = (prefix) => {
  if (!prefix) {
    cacheStore.clear()
    inflightStore.clear()
    return
  }
  for (const key of cacheStore.keys()) {
    if (key.startsWith(prefix)) {
      cacheStore.delete(key)
    }
  }
}

export const fetchWithCache = async (key, fetcher, ttlMs = 120_000) => {
  const cached = getCached(key, ttlMs)
  if (cached && !cached.stale) {
    return cached.data
  }

  if (cached && cached.stale) {
    // Return stale data immediately and revalidate in background
    if (!inflightStore.has(key)) {
      const bg = fetcher()
        .then((res) => setCached(key, res))
        .catch(() => {})
        .finally(() => inflightStore.delete(key))
      inflightStore.set(key, bg)
    }
    return cached.data
  }

  if (inflightStore.has(key)) {
    return inflightStore.get(key)
  }

  const promise = fetcher()
    .then((res) => setCached(key, res))
    .finally(() => inflightStore.delete(key))

  inflightStore.set(key, promise)
  return promise
}
