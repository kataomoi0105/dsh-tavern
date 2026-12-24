import { stat } from 'node:fs/promises'
import { mobileScaled } from './mobile-runtime.js'

// A summary is a few fields (about 0.2 KB with its fingerprint; 4000 cards x 2 caches measured 1.5 MB heap).
// The limit must exceed the library size: a scan walks every card in order, so a smaller cache misses on all of them.
const DEFAULT_SUMMARY_LIMIT = mobileScaled(4096, 2048)

// Keep only detached catalog summaries, never a mutable card workspace.
// Each cached value is revalidated against the backing file's stat fingerprint.
export function createCardSummaryCache({ absolute, read, limit = DEFAULT_SUMMARY_LIMIT }) {
  const entries = new Map()
  const pending = new Map()
  async function fingerprint(path) {
    let value
    try { value = await stat(absolute(path), { bigint: true }) }
    catch (error) { if (error.code === 'ENOENT') return null; throw error }
    return [value.dev, value.ino, value.size, value.mtimeNs, value.ctimeNs].join(':')
  }
  return {
    async read(path) {
      const before = await fingerprint(path)
      const cached = entries.get(path)
      if (before !== null && cached?.revision === before) {
        entries.delete(path)
        entries.set(path, cached)
        return { ...cached.summary }
      }
      if (before !== null) {
        const inflight = pending.get(path)
        if (inflight && inflight.revision === before) return { ...(await inflight.promise) }
      }
      const work = (async () => {
        try {
          const summary = await read(path)
          // Migration or an external edit during reading must not cache stale data.
          if (before !== null && before === await fingerprint(path)) {
            entries.delete(path)
            entries.set(path, { revision: before, summary: { ...summary } })
            if (entries.size > limit) entries.delete(entries.keys().next().value)
          } else entries.delete(path)
          return summary
        } catch (error) {
          entries.delete(path)
          throw error
        }
      })()
      if (before !== null) pending.set(path, { revision: before, promise: work })
      try {
        return { ...(await work) }
      } finally {
        if (pending.get(path)?.promise === work) pending.delete(path)
      }
    }
  }
}
