// Screen-performance probe: grows a real conversation, then measures scrolling, typing and
// streaming at a phone viewport with CPU slowdown. Enabled with --perf-probe.
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const FRAME_PROBE = () => {
  window.__perf = { frames: [], longtasks: [], events: [] }
  let last = performance.now()
  const tick = now => { window.__perf.frames.push(now - last); last = now; requestAnimationFrame(tick) }
  requestAnimationFrame(tick)
  try { new PerformanceObserver(list => { for (const e of list.getEntries()) window.__perf.longtasks.push(e.duration) }).observe({ type: 'longtask', buffered: false }) } catch (_) {}
  try { new PerformanceObserver(list => { for (const e of list.getEntries()) window.__perf.events.push({ type: e.name, d: e.duration }) }).observe({ type: 'event', durationThreshold: 16, buffered: false }) } catch (_) {}
}
const pct = (a, p) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(1) }
const summarise = (frames, longtasks) => ({
  frames: frames.length, medianMs: pct(frames, .5), p95Ms: pct(frames, .95), worstMs: pct(frames, 1),
  over33ms: frames.filter(f => f > 33).length, over100ms: frames.filter(f => f > 100).length,
  jankPct: frames.length ? +(100 * frames.filter(f => f > 25).length / frames.length).toFixed(1) : 0,
  longTasks: longtasks.length, longTaskTotalMs: Math.round(longtasks.reduce((a, b) => a + b, 0)), longTaskWorstMs: Math.round(Math.max(0, ...longtasks))
})
export async function perfProbe({ page, context, output, turns = Number(process.env.PERF_TURNS) || 30, cpu = Number(process.env.PERF_CPU) || 4, label = process.env.PERF_LABEL || 'run' }) {
  const result = { label, turns, cpuSlowdown: cpu, dom: {} }
  const composer = () => page.getByRole('textbox', { name: /下一步行动|Next action|发消息|Message/ })
  const bubbles = page.locator('.dsh-tavern-user-bubble')
  for (let i = 0; i < turns; i++) {
    const turnStart = Date.now()
    if (process.env.PERF_WIZARD && i === 2) { for (const f of page.frames()) { const b = f.locator('#next'); if (await b.count().catch(() => 0)) { await b.click(); break } } }
    const before = await bubbles.count()
    await composer().fill('继续第' + i + '轮'); await composer().press('Enter')
    await page.waitForTimeout(1200)
    await page.waitForFunction(() => !/(^|\s)(停止|Stop)(\s|$)/.test([...document.querySelectorAll('button')].map(b => b.getAttribute('aria-label') || b.textContent).join(' ')), null, { timeout: 60000 })
    await page.waitForTimeout(1800)
    const live = await page.evaluate(() => ({ iframes: document.querySelectorAll('iframe').length, parked: document.querySelectorAll('[data-tavern-retained-frames] iframe').length, visible: [...document.querySelectorAll('iframe')].filter(f => f.getClientRects().length).length, nodes: document.querySelectorAll('*').length, heapMB: Math.round((performance.memory?.usedJSHeapSize || 0) / 1e6) }))
    console.log('PERF_TURN', i, Date.now() - turnStart, 'ms', JSON.stringify(live))
  }
  result.dom.nodes = await page.evaluate(() => document.querySelectorAll('*').length)
  result.dom.iframes = await page.evaluate(() => document.querySelectorAll('iframe').length)
  if (!process.env.PERF_DESKTOP) await page.setViewportSize({ width: 390, height: 844 })
  if (!process.env.PERF_NO_RELOAD) { await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(3000) }
  await page.addInitScript(FRAME_PROBE); await page.evaluate(FRAME_PROBE)
  const cdp = await context.newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu })
  result.dom.nodesPhone = await page.evaluate(() => document.querySelectorAll('*').length)
  result.dom.iframesPhone = await page.evaluate(() => document.querySelectorAll('iframe').length)
  const reset = () => page.evaluate(() => { window.__perf.frames.length = 0; window.__perf.longtasks.length = 0; window.__perf.events.length = 0 })
  const read = () => page.evaluate(() => ({ frames: window.__perf.frames.slice(1), longtasks: window.__perf.longtasks.slice(), events: window.__perf.events.slice() }))
  if (process.env.PERF_IDLE) {
    await page.waitForTimeout(Number(process.env.PERF_WARMUP) || 0)
    // Responsiveness while idle: rAF frames and the lateness of a 10 ms timer over 5 s (no thread-time sums).
    const refreshes = async () => { let hidden = 0, shown = 0; for (const f of page.frames()) { const r = await f.evaluate(() => ({ n: window.__n || 0, shown: !!(window.frameElement && window.frameElement.getClientRects().length) })).catch(() => null); if (r && r.n) { if (r.shown) shown += r.n; else hidden += r.n } } return { hidden, shown } }
    const r0 = await refreshes()
    result.idle5s = await page.evaluate(() => new Promise(resolve => {
      const start = performance.now(); let frames = 0, ticks = 0, late = 0, expected = start + 10
      const tick = setInterval(() => { const now = performance.now(); late = Math.max(late, now - expected); expected = now + 10; ticks++ }, 10)
      const raf = () => { frames++; if (performance.now() - start < 5000) requestAnimationFrame(raf); else { clearInterval(tick); resolve({ rafFrames: frames, meanFrameMs: +(5000 / frames).toFixed(1), timerTicksOf500: ticks, worstTimerLateMs: Math.round(late), iframes: document.querySelectorAll('iframe').length, heapMB: Math.round((performance.memory?.usedJSHeapSize || 0) / 1e6) }) } }
      requestAnimationFrame(raf)
    }))
    const r1 = await refreshes(); result.idle5s.cardRefreshes = { hiddenFrames: r1.hidden - r0.hidden, visibleFrames: r1.shown - r0.shown }
    console.log('PERF_IDLE ' + JSON.stringify(result.idle5s))
    if (process.env.PERF_ONLY_IDLE) return result
  }
  // 1 scroll: bottom -> top -> bottom, 40 px per frame
  await reset()
  const scrolled = await page.evaluate(async () => {
    const el = document.querySelector('[data-conversation-scroll]')
    if (!el) return { error: 'no scroller' }
    const max = el.scrollHeight - el.clientHeight
    el.scrollTop = max
    await new Promise(r => setTimeout(r, 500))
    let steps = 0
    await new Promise(res => { const t0 = performance.now(); const up = () => { if (performance.now() - t0 > 15000) return res(); el.scrollTop = Math.max(0, el.scrollTop - 40); steps++; if (el.scrollTop > 0) requestAnimationFrame(up); else res() }; requestAnimationFrame(up) })
    await new Promise(res => { const t1 = performance.now(); const down = () => { if (performance.now() - t1 > 15000) return res(); el.scrollTop = Math.min(max, el.scrollTop + 40); steps++; if (el.scrollTop < max) requestAnimationFrame(down); else res() }; requestAnimationFrame(down) })
    return { scrollHeight: el.scrollHeight, clientHeight: el.clientHeight, steps }
  })
  let r = await read(); result.scroll = { ...scrolled, ...summarise(r.frames, r.longtasks) }
  if (process.env.PERF_PROFILE) await cdp.send('Profiler.enable'), await cdp.send('Profiler.setSamplingInterval', { interval: 500 }), await cdp.send('Profiler.start')
  // 2 typing: 40 keys, 40 ms apart
  await reset()
  await composer().click()
  await page.keyboard.type('夜雨敲打着酒馆的木窗，壁炉里的松木发出轻微的噼啪声。她抬起眼眸。', { delay: 40 })
  r = await read(); result.typing = { ...summarise(r.frames, r.longtasks), inputEvents: r.events.length, worstEventMs: Math.round(Math.max(0, ...r.events.map(e => e.d))) }
  await composer().fill('')
  // 3 streaming: ~20 s slow reply, scroll position at the tail
  await reset()
  await composer().fill('E2E_SLOW 流式测量'); await composer().press('Enter')
  await page.waitForTimeout(21000)
  r = await read(); result.streaming = summarise(r.frames, r.longtasks)
  result.dom.frameNodes = (await Promise.all(page.frames().map(f => f.evaluate(() => document.querySelectorAll('*').length + ':' + (document.getElementById('heavy')?.children.length ?? '-') + ':' + '').catch(() => '0')))).filter(x => x !== '0')
  if (process.env.PERF_PROFILE) {
    const { profile } = await cdp.send('Profiler.stop'); const self = new Map(), byId = new Map(profile.nodes.map(n => [n.id, n]))
    const dt = profile.timeDeltas; profile.samples.forEach((id, i) => { const n = byId.get(id), f = n.callFrame, k = (f.functionName || '(anon)') + ' ' + f.url.split('/').slice(-2).join('/') + ':' + f.lineNumber; self.set(k, (self.get(k) || 0) + (dt[i] || 0) / 1000) })
    const parent = new Map(); profile.nodes.forEach(n => (n.children || []).forEach(c => parent.set(c, n.id)))
    const heavy = profile.nodes.filter(n => /visitNode|getBoundingClientRect|clientHeight/.test(n.callFrame.functionName)).map(n => { const chain = []; for (let id = n.id, d = 0; id && d < 6; id = parent.get(id), d++) { const f = byId.get(id).callFrame; chain.push(f.functionName + '@' + f.url.slice(-50) + ':' + f.lineNumber) } return { hits: n.hitCount, chain } }).sort((a, b) => b.hits - a.hits).slice(0, 4)
    result.heavyChains = heavy
    result.topSelfMs = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => [Math.round(v), k])
  }
  if (process.env.PERF_WIZARD) {
    const states = []
    for (const f of page.frames()) { const t = await f.locator('#step').textContent({ timeout: 500 }).catch(() => null); if (t) states.push(t) }
    result.wizardFrames = states
    console.log('PERF_WIZARD ' + JSON.stringify(states))
  }
  if (process.env.PERF_REVIEW) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
    const look = async () => page.evaluate(() => { const frames = [...document.querySelectorAll('iframe')]; return { iframes: frames.length, visible: frames.filter(f => f.getClientRects().length).length, visibleWithCard: frames.filter(f => f.getClientRects().length && f.contentDocument?.getElementById('heavy')?.children.length > 0).length, scrollTop: Math.round(document.querySelector('[data-conversation-scroll]')?.scrollTop || 0) } })
    await page.evaluate(() => { const el = document.querySelector('[data-conversation-scroll]'); el.scrollTop = 0 }); await page.waitForTimeout(4000)
    result.reviewTop = await look()
    await page.evaluate(() => { const el = document.querySelector('[data-conversation-scroll]'); el.scrollTop = el.scrollHeight }); await page.waitForTimeout(4000)
    result.reviewBottom = await look()
    console.log('PERF_REVIEW ' + JSON.stringify({ top: result.reviewTop, bottom: result.reviewBottom }))
  }
  await writeFile(join(output, `perf-${label}.json`), JSON.stringify(result, null, 2))
  console.log('PERF_RESULT ' + JSON.stringify(result))
  return result
}
