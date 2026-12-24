import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

// 真实应用里逐个换皮肤（dsh-dream-skin 全部配色的浅/深变体 + 纸感），在游玩页、右侧面板和手机宽度下
// 检查所有可见文字对比度。可读性保护开着应一处都不失败；TAVERN_E2E_GUARD_OFF=1 关掉保护得到对照数字。
const probe = () => {
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  canvas.canvas.width = canvas.canvas.height = 1
  const memo = new Map()
  const rgba = value => {
    if (memo.has(value)) return memo.get(value)
    canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = '#000'; canvas.fillStyle = value; canvas.fillRect(0, 0, 1, 1)
    const d = canvas.getImageData(0, 0, 1, 1).data, color = [d[0], d[1], d[2], d[3] / 255]
    memo.set(value, color); return color
  }
  const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }
  const lum = c => .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2])
  const over = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3]))
  const hasPicture = el => { for (let e = el; e && e !== document.documentElement; e = e.parentElement) { if (getComputedStyle(e).backgroundImage !== 'none') return true } return false }
  const backdrop = el => {
    const layers = []
    for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] >= 1) break } }
    let base = [255, 255, 255]
    for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base)
    return base
  }
  const out = [], seen = new Set()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let node; (node = walker.nextNode());) {
    const text = node.textContent.trim(), el = node.parentElement
    if (!text || !el || seen.has(el) || el.closest('script,style,[disabled],[aria-hidden=true],iframe')) continue
    seen.add(el)
    const style = getComputedStyle(el), box = el.getBoundingClientRect()
    if (style.visibility === 'hidden' || style.display === 'none' || box.width < 1 || box.height < 1 || box.bottom < 0 || box.right < 0 || box.top > innerHeight || box.left > innerWidth) continue
    let opacity = 1; for (let e = el; e; e = e.parentElement) opacity *= +getComputedStyle(e).opacity
    if (opacity < .05 || hasPicture(el)) continue
    const bg = backdrop(el), fg = over(rgba(style.color), bg), a = lum(fg), b = lum(bg), ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
    const size = parseFloat(style.fontSize), large = size >= 24 || (size >= 18.66 && +style.fontWeight >= 700)
    if (ratio < (large ? 3 : 4.5)) out.push({ text: text.slice(0, 20), ratio: +ratio.toFixed(2), tag: el.tagName.toLowerCase(), cls: String(el.className?.baseVal ?? el.className).split(' ').slice(0, 2).join('.') })
  }
  return out
}

export async function skinReadabilityChecks({ page, step, output, report }) {
  const themes = JSON.parse(await readFile(new URL('../../tavern-plugin/packages/dsh-dream-skin/tavern-themes.json', import.meta.url), 'utf8'))
  const guardOff = process.env.TAVERN_E2E_GUARD_OFF === '1'
  const results = []
  for (const [label, viewport] of [['桌面', { width: 1440, height: 900 }], ['手机', { width: 390, height: 844 }]]) {
    await step(`皮肤可读性（${label}）：所有配色的浅色与深色下文字对比度达标${guardOff ? '（保护已关，仅计数）' : ''}`, async () => {
      await page.setViewportSize(viewport)
      await page.waitForFunction(() => window.dshDreamSkin && window.dshDreamSkin.skins().length > 0)
      const ids = await page.evaluate(() => window.dshDreamSkin.skins().map(skin => skin.id))
      const known = new Set(themes.map(theme => theme.id))
      assert.ok(ids.length >= themes.length - 2 && themes.every(theme => ids.includes(theme.id) || !known.has(theme.id)), '换肤插件应提供全部内置配色')
      for (const id of ids) {
        await page.evaluate(skin => window.dshDreamSkin.setSkin(skin), id)
        await page.waitForTimeout(250)
        const failures = await page.evaluate(probe)
        results.push({ viewport: label, skin: id, count: failures.length, worst: failures.sort((a, b) => a.ratio - b.ratio).slice(0, 5) })
      }
    })
  }
  const failing = results.filter(r => r.count)
  report.skinReadability = { guardOff, checked: results.length, failing: failing.length, results: failing }
  if (!guardOff) assert.equal(failing.length, 0, '开着可读性保护时，不应有任何皮肤下出现对比度不足的文字：' + JSON.stringify(failing.slice(0, 3)))
  else console.log(JSON.stringify(report.skinReadability, null, 1).slice(0, 4000))
}
