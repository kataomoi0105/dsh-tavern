import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile, rename } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { createCardSummaryCache } from '../tavern-plugin/lib/domain/card-summary-cache.js'

async function fixture(t, count) {
  const root = await mkdtemp(join(tmpdir(), 'summary-cache-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  for (let i = 0; i < count; i++) await writeFile(join(root, `c${i}.json`), JSON.stringify({ name: 'card' + i }))
  const reads = []
  const cache = createCardSummaryCache({
    absolute: path => join(root, path),
    read: async path => { reads.push(path); return { name: JSON.parse(await readFile(join(root, path), 'utf8')).name } }
  })
  return { root, cache, reads }
}

test('a library larger than the old 512 limit is read once, not on every scan', async t => {
  const { cache, reads } = await fixture(t, 1100)
  const paths = Array.from({ length: 1100 }, (_, i) => `c${i}.json`)
  for (let pass = 0; pass < 3; pass++) for (const path of paths) await cache.read(path)
  assert.equal(reads.length, 1100)
})

test('an edit, a rename and a delete show up on the next read, also when made outside the app', async t => {
  const { root, cache, reads } = await fixture(t, 3)
  assert.equal((await cache.read('c0.json')).name, 'card0')
  // Same size, same millisecond is not enough to hide an external edit: size, inode and ctime are compared.
  await writeFile(join(root, 'c0.json'), JSON.stringify({ name: 'cardX' }))
  assert.equal((await cache.read('c0.json')).name, 'cardX')
  await rename(join(root, 'c1.json'), join(root, 'c1-renamed.json'))
  await assert.rejects(() => cache.read('c1.json'))
  assert.equal((await cache.read('c1-renamed.json')).name, 'card1')
  await rm(join(root, 'c2.json'))
  await assert.rejects(() => cache.read('c2.json'))
  await writeFile(join(root, 'c3.json'), JSON.stringify({ name: 'new' }))
  assert.equal((await cache.read('c3.json')).name, 'new')
  const before = reads.length
  await cache.read('c3.json')
  assert.equal(reads.length, before)
})

test('the cache stays bounded: entries beyond the limit are evicted oldest first', async t => {
  const { root } = await fixture(t, 3)
  const reads = []
  const cache = createCardSummaryCache({ absolute: path => join(root, path), read: async path => { reads.push(path); return {} }, limit: 2 })
  for (const path of ['c0.json', 'c1.json', 'c2.json']) await cache.read(path)
  await cache.read('c1.json'); await cache.read('c2.json')
  assert.deepEqual(reads, ['c0.json', 'c1.json', 'c2.json'])
  await cache.read('c0.json')
  assert.deepEqual(reads, ['c0.json', 'c1.json', 'c2.json', 'c0.json'])
})
