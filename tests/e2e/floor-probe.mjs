// Floor-finder probe: plays a long chat, then times getting back to an old floor.
// Enabled with --floor-probe. FLOOR_TURNS (default 200), FLOOR_TARGET (default 20),
// FLOOR_MODE=before drives the old way (scroll up + press 加载更早), otherwise the finder panel.
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'

// FLOOR_PLAY_ONLY=1 stops after the turns (save the home with TAVERN_E2E_HOME + KEEP, reuse with RESTORE_DATA).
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
  if (process.env.FLOOR_PLAY_ONLY) { result.played = turns; console.log('FLOOR_PLAYED ' + turns); return result }
  if (process.env.FLOOR_DARK) {
    // 深色 + 带图皮肤的近似：深色配色，再给会话区垫一张花哨的图，检查面板在图上仍读得清。
    await page.emulateMedia({ colorScheme: 'dark' })
    // 皮肤图用一层铺满的花哨渐变近似（垫在面板下面、刻度列之上），验证面板在图上依旧读得清。
    await page.addInitScript(() => { const add = () => { if (document.getElementById('fake-skin')) return; const d = document.createElement('div'); d.id = 'fake-skin'; d.style.cssText = 'position:fixed;inset:0;z-index:7;pointer-events:none;opacity:.9;background:radial-gradient(circle at 30% 40%,#ffe9a8 0,transparent 35%),radial-gradient(circle at 75% 60%,#ff7ab8 0,transparent 40%),linear-gradient(135deg,#0b1d3a 0%,#7a2e5a 45%,#e8a33d 100%)'; (document.body || document.documentElement).appendChild(d) }; document.addEventListener('DOMContentLoaded', add); setTimeout(add, 3000) })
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
    // 往上翻：一屏一屏向上滚，眼前那一层号只能一直变小，不能被读进更早楼层的动作顶走或蹦回去。
    const seen = []
    for (let i = 0; i < 40; i++) {
      const box = await page.evaluate(() => { const r = document.querySelector('[data-conversation-scroll]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
      await page.mouse.move(box.x, box.y)
      await page.mouse.wheel(0, -700)
      const at = await page.evaluate(async () => {
        const el = document.querySelector('[data-conversation-scroll]')
        await new Promise(r => setTimeout(r, 450))
        const top = el.getBoundingClientRect().top
        const row = [...document.querySelectorAll('[data-story-row][data-floor]')].find(r => r.getBoundingClientRect().bottom > top + 1)
        return { floor: row ? Number(row.getAttribute('data-floor')) : null, scrollTop: Math.round(el.scrollTop), first: Number(document.querySelector('[data-story-row][data-floor]').getAttribute('data-floor')), h: el.scrollHeight }
      })
      seen.push(at.floor); (result.scrollDetail ||= []).push(at)
      if (at.floor === 1 && at.scrollTop < 5) break
    }
    result.scrollUp = { steps: seen.length, floors: seen, monotonic: seen.every((f, i) => i === 0 || f <= seen[i - 1]) }
    await page.screenshot({ path: join(output, 'floor-after-0b-scrolled-up.png') })
    await page.evaluate(() => { const el = document.querySelector('[data-conversation-scroll]'); el.scrollTop = el.scrollHeight }); await page.waitForTimeout(1500)
    const finder = page.locator('.dsh-tavern-turn-rail-finder')
    await page.waitForFunction(() => !document.body.innerText.includes('正在加载更早'), null, { timeout: 60000 })
    result.finderBox = await finder.boundingBox()
    result.finderHit = await page.evaluate(() => { const b = document.querySelector('.dsh-tavern-turn-rail-finder'); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const e = document.elementFromPoint(x, y); return { x, y, hit: e && (e.tagName + '.' + e.className).slice(0, 80), rail: document.querySelector('.dsh-tavern-turn-rail').getBoundingClientRect().toJSON() } })
    result.finderPad = await page.evaluate(() => { const b = document.querySelector('.dsh-tavern-turn-rail-finder'); const r = b.getBoundingClientRect(); const hit = (dx, dy) => { const e = document.elementFromPoint(r.left + r.width / 2 + dx, r.top + r.height / 2 + dy); return e === b }; return { w: 42, tests: { left13: hit(-26, 0), up9: hit(0, -21), down9: hit(0, 21), farLeft: hit(-40, 0) } } })
    console.log('FINDER_HIT ' + JSON.stringify(result.finderHit))
    await finder.click({ timeout: 8000 }).catch(async () => { result.clickIntercepted = true; await finder.dispatchEvent('click') }); await page.waitForTimeout(600)
    await page.screenshot({ path: join(output, 'floor-after-1-panel.png') })
    // 冷启动：面板刚打开、全文索引还没读过时，第一次搜索要等多久。
    const coldStart = Date.now()
    await page.locator('.dsh-tavern-floor-finder-search').fill(process.env.FLOOR_SEARCH || '第57轮')
    await page.waitForFunction(() => { const l = document.querySelector('.dsh-tavern-floor-finder-results'); return l && !/正在读取/.test(l.innerText) }, null, { timeout: 90000 })
    result.coldSearchMs = Date.now() - coldStart
    await page.locator('.dsh-tavern-floor-finder-search').fill('')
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
    const searchStart = Date.now()
    await page.locator('.dsh-tavern-floor-finder-search').fill(process.env.FLOOR_SEARCH || '第57轮')
    await page.waitForFunction(() => { const l = document.querySelector('.dsh-tavern-floor-finder-results'); return l && !/正在读取/.test(l.innerText) }, null, { timeout: 60000 })
    result.searchReadyMs = Date.now() - searchStart
    await page.waitForTimeout(800)
    await page.screenshot({ path: join(output, 'floor-after-3-search.png') })
    result.searchHits = await page.locator('.dsh-tavern-floor-finder-results button').count()
    result.searchTextOk = !/```|function/.test(await page.locator('.dsh-tavern-floor-finder-results').innerText())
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
