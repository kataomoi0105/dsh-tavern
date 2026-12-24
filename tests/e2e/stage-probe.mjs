// 舞台设置 / 舞台引擎 picture probe (--stage-probe, on a restored save): shoots each group at several sizes, light and dark.
// Dark = the skin 暖陶土 · 深色 (设置 › 外观); emulating the media setting does not switch the app.
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { createAssetPackService } from '../../tavern-plugin/packages/dsh-asset-library/lib/pack-v2/service.js'
import { png } from '../fixtures/asset-packs/pack.mjs'

// Three small generated packs (pictures and tones) put straight into the isolated profile, so the pack list has real rows.
export async function seedStagePacks(root) {
  const service = createAssetPackService({ assetRoot: join(root, 'profile-data/tavern/asset-packs'), authorizeLease: async () => true })
  const tone = hz => {
    const rate = 8000, samples = rate, bytes = Buffer.alloc(44 + samples * 2)
    bytes.write('RIFF'); bytes.writeUInt32LE(bytes.length - 8, 4); bytes.write('WAVEfmt ', 8); bytes.writeUInt32LE(16, 16)
    bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(1, 22); bytes.writeUInt32LE(rate, 24); bytes.writeUInt32LE(rate * 2, 28)
    bytes.writeUInt16LE(2, 32); bytes.writeUInt16LE(16, 34); bytes.write('data', 36); bytes.writeUInt32LE(samples * 2, 40)
    for (let i = 0; i < samples; i++) bytes.writeInt16LE(Math.round(Math.sin(i * 2 * Math.PI * hz / rate) * 2000), 44 + i * 2)
    return bytes
  }
  const specs = [
    ['校园日常（教室、操场、天台）', 'backgrounds', ['教室', '操场', '天台', '图书馆'], i => png([60 + i * 40, 120, 200 - i * 30])],
    ['雨夜与街角的环境音 · 一个名字很长很长的素材包用来检查换行', 'music', ['雨声', '街道', '风声'], i => tone(220 + i * 110)],
    ['小包', 'backgrounds', ['夜晚'], () => png([20, 30, 60])],
  ]
  try {
    for (const [name, kind, names, make] of specs) {
      const created = await service.createPack({ name, expectedRevision: null })
      const blobs = {}, files = new Map()
      const assets = names.map((label, i) => {
        const bytes = make(i), hash = createHash('sha256').update(bytes).digest('hex'), audio = kind === 'music', ext = audio ? 'wav' : 'png'
        blobs[hash] = { ext, mime: audio ? 'audio/wav' : 'image/png', size: bytes.length }; files.set(`media/${hash}.${ext}`, bytes)
        return { kind, id: `${kind}-${i}`, name: label, enabled: true, recall: { mode: 'keyword', keywords: [label] }, directorNote: '', media: hash }
      })
      await service.patchPack({ packId: created.snapshot.manifest.id, expectedRevision: created.snapshot.revision, patch: { assets, blobs }, fileUpdates: files })
    }
  } finally { await service.dispose() }
}

export async function stageProbe({ page, output }) {
  const sizes = [['phone', 390, 844], ['narrow', 700, 900], ['default', 1280, 860], ['wide', 1700, 960]]
  const only = (process.env.STAGE_ONLY || '').split(',').filter(Boolean)
  const shots = []
  const base = page.url()
  const fresh = async (w, h) => { await page.setViewportSize({ width: w, height: h }); await page.goto(base); await page.getByRole('textbox', { name: /下一步行动|Next action/ }).waitFor({ timeout: 15000 }).catch(() => {}); await page.waitForTimeout(1500) }
  const setSkin = async name => {
    await fresh(1600, 1000)
    await page.getByRole('button', { name: /^…?\s*设置$/ }).filter({ visible: true }).last().click({ force: true })
    await page.getByRole('menuitem', { name: '设置' }).first().click({ force: true }).catch(() => page.getByText('设置', { exact: true }).first().click({ force: true }))
    await page.waitForTimeout(1000)
    await page.locator('[role=dialog]').getByText('外观', { exact: true }).first().click({ force: true })
    await page.locator('[role=dialog]').getByText(name, { exact: true }).first().click({ force: true })
    await page.keyboard.press('Escape'); await page.waitForTimeout(500); await page.keyboard.press('Escape'); await page.waitForTimeout(500)
  }
  const openStart = async () => {
    if (await page.locator('.dsh-tavern-start').first().isVisible().catch(() => false)) return
    await page.evaluate(() => {
      const nodes = [...document.querySelectorAll('[data-dockkit-tab-title], [role=tab], button')].filter(el => el.textContent.trim() === '开始' && el.getBoundingClientRect().width > 0)
      const node = nodes.find(el => el.getBoundingClientRect().x > window.innerWidth * 0.5) || nodes[0]
      node?.click({ force: true })
    })
    if (!await page.locator('.dsh-tavern-start').first().isVisible().catch(() => false)) console.log('BUTTONS ' + JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button,[role=tab]')].filter(b => b.getBoundingClientRect().width > 0).map(b => (b.getAttribute('aria-label') || b.textContent.trim()).slice(0, 16) + '@' + Math.round(b.getBoundingClientRect().x)))))
    if (!await page.locator('.dsh-tavern-start').first().isVisible().catch(() => false)) await page.getByRole('button', { name: /^(新标签页|新建标签页|New tab)$/ }).filter({ visible: true }).first().click({ force: true })
    await page.locator('.dsh-tavern-start').first().waitFor({ timeout: 8000 }).catch(async e => { console.log('BUTTONS ' + JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 0).map(b => (b.getAttribute('aria-label') || b.textContent.trim()).slice(0, 20)))) ); throw e })
  }
  const openTab = async title => {
    await openStart()
    await page.locator('.dsh-tavern-start .dsh-tavern-start-card').filter({ hasText: new RegExp('^\\s*' + title + '\\s*$') }).filter({ visible: true }).first().click({ force: true })
    await page.waitForTimeout(1500)
  }
  const stageReady = async () => {
    const enable = page.getByRole('button', { name: '启用舞台（对话气泡）' })
    await enable.waitFor({ timeout: 5000 }).catch(() => {})
    if (await enable.isVisible().catch(() => false)) { await enable.click({ force: true }); await page.waitForTimeout(3000); await page.keyboard.press('Escape'); await page.waitForTimeout(1200) }
  }
  const wanted = (process.env.STAGE_SIZES || '').split(',').filter(Boolean)
  for (const [scheme, skin] of [['light', '酒馆 · 暖陶土'], ['dark', '暖陶土 · 深色']]) {
    if (only.length && !only.includes(scheme)) continue
    await setSkin(skin)
    for (const [name, w, hgt] of sizes) {
      if (wanted.length && !wanted.includes(name)) continue
      await fresh(w, hgt)
      await page.waitForTimeout(2500)
      // below the tablet width the right sidebar is a drawer
      if (w < 1024) { await page.getByRole('button', { name: '打开右侧边栏' }).filter({ visible: true }).first().click({ force: true, timeout: 6000 }).catch(() => {}); await page.waitForTimeout(1000) }
      await openTab('舞台设置'); await stageReady()
      const tabs = page.locator('.ap-stage-tabs [role=tab]')
      const n = await tabs.count().catch(() => 0)
      for (let i = 0; i < n; i++) {
        const label = (await tabs.nth(i).innerText()).trim()
        await tabs.nth(i).click({ force: true }); await page.waitForTimeout(900)
        const file = `stage-${scheme}-${name}-${i}.png`
        await page.screenshot({ path: join(output, file) }); shots.push({ file, scheme, size: name, tab: label })
        if (label === '素材包') {
          const manage = page.getByRole('button', { name: '管理', exact: true }).filter({ visible: true }).first()
          if (await manage.isVisible().catch(() => false)) {
            await manage.click({ force: true }); await page.waitForTimeout(900)
            const mfile = `stage-${scheme}-${name}-packs-manage.png`
            await page.screenshot({ path: join(output, mfile) }); shots.push({ file: mfile, scheme, size: name, tab: '素材包·管理' })
            await page.getByRole('button', { name: /^(完成|返回|关闭)$/ }).filter({ visible: true }).first().click({ force: true, timeout: 2000 }).catch(() => {})
          }
        }
      }
      if (!n) { const file = `stage-${scheme}-${name}-none.png`; await page.screenshot({ path: join(output, file) }); shots.push({ file, scheme, size: name, tab: null }) }
      await openTab('舞台引擎')
      const file = `engine-${scheme}-${name}.png`
      if (process.env.STAGE_NARROW_PX) { await page.addStyleTag({ content: `.fork-runtime-list{max-width:${Number(process.env.STAGE_NARROW_PX)}px}` }); await page.waitForTimeout(300) }
      await page.screenshot({ path: join(output, file) }); shots.push({ file, scheme, size: name, tab: '舞台引擎' })
    }
  }
  console.log('STAGE_SHOTS ' + JSON.stringify(shots))
  return shots
}
