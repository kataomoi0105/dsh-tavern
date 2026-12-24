// Floor-finder probe: plays a long chat, then times getting back to an old floor.
// Enabled with --floor-probe. FLOOR_TURNS (default 200), FLOOR_TARGET (default 20),
// FLOOR_MODE=before drives the old way (scroll up + press 加载更早), otherwise the finder panel.
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export async function floorProbe({ page, output, turns = Number(process.env.FLOOR_TURNS) || 200, target = Number(process.env.FLOOR_TARGET) || 20 }) {
  const mode = process.env.FLOOR_MODE === 'before' ? 'before' : 'after'
  const phone = !process.env.FLOOR_DESKTOP
  const result = { mode, turns, target, phone }
  const composer = () => page.getByRole('textbox', { name: /下一步行动|Next action|发消息|Message/ })
  const bubbles = page.locator('.dsh-tavern-user-bubble')
  const t0 = Date.now()
  for (let i = 0; i < turns; i++) {
    const before = await bubbles.count()
    await composer().fill('继续第' + (i + 1) + '轮'); await composer().press('Enter')
    await page.waitForFunction(() => !/(^|\s)(停止|Stop)(\s|$)/.test([...document.querySelectorAll('button')].map(b => b.getAttribute('aria-label') || b.textContent).join(' ')), null, { timeout: 60000 })
    await page.waitForTimeout(250)
    if (i % 20 === 0) console.log('FLOOR_TURN', i, Date.now() - t0, 'ms')
  }
  await page.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1280, height: 860 })
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(4000)
  const state = () => page.evaluate((target) => {
    const el = document.querySelector('[data-conversation-scroll]')
    const rows = [...document.querySelectorAll('[data-story-row][data-floor]')]
    const row = rows.find(r => Number(r.getAttribute('data-floor')) === target)
    const top = el ? el.getBoundingClientRect().top : 0
    return { rows: rows.length, first: rows.length ? Number(rows[0].getAttribute('data-floor')) : null, last: rows.length ? Number(rows[rows.length - 1].getAttribute('data-floor')) : null,
      scrollTop: el ? Math.round(el.scrollTop) : null, targetOffset: row ? Math.round(row.getBoundingClientRect().top - top) : null, older: !!document.querySelector('.dsh-tavern-story-older button') }
  }, target)
  result.start = await state()
  await page.screenshot({ path: join(output, `floor-${mode}-0-bottom.png`) })
  const landed = async () => { const s = await state(); return s.targetOffset !== null && Math.abs(s.targetOffset) < 120 ? s : null }
  const timeIt = async (label, run) => {
    const began = Date.now(); await run()
    let hit = null
    for (let i = 0; i < 100 && !hit; i++) { hit = await landed(); if (!hit) await page.waitForTimeout(100) }
    result[label] = { ms: Date.now() - began, ok: !!hit, state: hit || await state() }
  }
  if (mode === 'before') {
    // Old way: scroll to the top of what is loaded, press 加载更早, repeat until the floor shows up.
    let presses = 0
    await timeIt('toFloor', async () => {
      for (let i = 0; i < 40; i++) {
        const s = await state()
        if (s.targetOffset !== null) break
        await page.evaluate(() => { const el = document.querySelector('[data-conversation-scroll]'); el.scrollTop = 0 })
        await page.waitForTimeout(300)
        const button = page.locator('.dsh-tavern-story-older button')
        if (await button.count()) { await button.first().click(); presses++; await page.waitForTimeout(700) }
      }
      const row = page.locator(`[data-story-row][data-floor="${target}"]`).first()
      await row.scrollIntoViewIfNeeded()
      await page.evaluate((target) => { const el = document.querySelector('[data-conversation-scroll]'); const r = document.querySelector(`[data-story-row][data-floor="${target}"]`); el.scrollTop += r.getBoundingClientRect().top - el.getBoundingClientRect().top }, target)
    })
    result.presses = presses
    await page.screenshot({ path: join(output, `floor-before-1-floor${target}.png`) })
  } else {
    const finder = page.locator('.dsh-tavern-turn-rail-finder')
    await finder.click(); await page.waitForTimeout(600)
    await page.screenshot({ path: join(output, 'floor-after-1-panel.png') })
    await page.evaluate(() => {
      window.__trace = []
      window.addEventListener('dsh-tavern-story-floor-jump', e => window.__trace.push(['jump-event', Math.round(performance.now()), JSON.stringify(e.detail)]))
      const el = document.querySelector('[data-conversation-scroll]')
      el.addEventListener('scroll', () => window.__trace.push(['scroll', Math.round(performance.now()), Math.round(el.scrollTop), Math.round(el.scrollHeight)]), { passive: true })
    })
    await timeIt('toFloor', async () => {
      await page.locator('.dsh-tavern-floor-finder-number').fill(String(target))
      await page.locator('.dsh-tavern-floor-finder-go').click()
    })
    result.trace = (await page.evaluate(() => window.__trace)).slice(0, 80)
    await page.waitForTimeout(900)
    await page.screenshot({ path: join(output, `floor-after-2-floor${target}.png`) })
    // Search for words remembered from an early turn.
    await finder.click(); await page.waitForTimeout(300)
    await page.locator('.dsh-tavern-floor-finder-search').fill('第57轮'); await page.waitForTimeout(1500)
    await page.screenshot({ path: join(output, 'floor-after-3-search.png') })
    result.searchHits = await page.locator('.dsh-tavern-floor-finder-results button').count()
    result.searchFirst = await page.locator('.dsh-tavern-floor-finder-results button').first().innerText().catch(() => '')
    await page.locator('.dsh-tavern-floor-finder-results button').first().click(); await page.waitForTimeout(1500)
    await page.screenshot({ path: join(output, 'floor-after-4-search-landed.png') })
    result.afterSearch = await page.evaluate(() => { const el = document.querySelector('[data-conversation-scroll]'); const top = el.getBoundingClientRect().top; const r = [...document.querySelectorAll('[data-story-row][data-floor]')].find(r => r.getBoundingClientRect().bottom > top + 5); return { floor: r ? Number(r.getAttribute('data-floor')) : null } })
    // Back to the newest floor.
    await finder.click(); await page.waitForTimeout(300)
    await page.locator('.dsh-tavern-floor-finder-latest').click(); await page.waitForTimeout(1200)
    result.afterLatest = await page.evaluate(() => { const el = document.querySelector('[data-conversation-scroll]'); return { gap: Math.round(el.scrollHeight - el.clientHeight - el.scrollTop) } })
    await page.screenshot({ path: join(output, 'floor-after-5-latest.png') })
    // Plain scrolling up: does the older history arrive by itself?
    await page.evaluate(() => { const el = document.querySelector('[data-conversation-scroll]'); el.scrollTop = 0 }); 
    let loads = 0, prev = (await state()).first
    for (let i = 0; i < 25; i++) {
      await page.evaluate(() => { const el = document.querySelector('[data-conversation-scroll]'); el.scrollTop = 0 })
      await page.waitForTimeout(500)
      const s = await state(); if (s.first !== prev) { loads++; prev = s.first }
      if (s.first === 1) break
    }
    result.autoLoad = { loads, first: prev }
  }
  await writeFile(join(output, `floor-${mode}.json`), JSON.stringify(result, null, 2))
  console.log('FLOOR_RESULT ' + JSON.stringify(result))
  return result
}
