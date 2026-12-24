// 舞台设置 / 舞台引擎 picture probe (--stage-probe, on a restored save): shoots each group at several sizes, light and dark.
// Dark = the skin 暖陶土 · 深色 (设置 › 外观); emulating the media setting does not switch the app.
import { join } from 'node:path'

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
