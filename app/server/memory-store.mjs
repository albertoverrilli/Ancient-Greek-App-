/** In-memory stand-in for the Redis store, for tests and the local dev server. */
export function memoryStore() {
  const data = new Map() // key -> { value, until }
  const live = (key) => {
    const e = data.get(key)
    if (e && e.until && e.until < Date.now()) data.delete(key)
    return data.get(key)
  }
  return {
    data,
    get: async (key) => live(key)?.value ?? null,
    set: async (key, value, opts = {}) => {
      if (opts.nx && live(key)) return false
      data.set(key, { value, until: opts.ex ? Date.now() + opts.ex * 1000 : 0 })
      return true
    },
    del: async (...keys) => keys.forEach((key) => data.delete(key)),
    incr: async (key, ex) => {
      const e = live(key)
      const n = Number(e?.value ?? 0) + 1
      data.set(key, { value: String(n), until: e?.until || Date.now() + ex * 1000 })
      return n
    },
    expire: async (key, ex) => {
      const e = live(key)
      if (e) e.until = Date.now() + ex * 1000
    },
    sadd: async (key, m) => {
      const e = live(key) ?? { value: new Set(), until: 0 }
      e.value.add(m)
      data.set(key, e)
    },
    srem: async (key, m) => live(key)?.value.delete(m),
    smembers: async (key) => [...(live(key)?.value ?? [])],
  }
}
