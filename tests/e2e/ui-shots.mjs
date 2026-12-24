import { join } from 'node:path'

// Screenshots of right-sidebar tabs for design review: UI_SHOTS_TABS="世界书库,正则库", sizes and light/dark.
export async function uiShots({ page, step, output }) {
  const tabs = (process.env.UI_SHOTS_TABS || '世界书库').split(',')
  const sizes = [[390, 844], [900, 900], [1440, 1000], [1920, 1000]]
  async function openTab(title) {
    const clicked = await page.evaluate(() => {
      const nodes = [...document.querySelectorAll('[data-dockkit-tab-title], [role=tab], button')].filter(el => el.textContent.trim() === '开始' && el.getBoundingClientRect().width > 0)
      const node = nodes.find(el => el.getBoundingClientRect().x > window.innerWidth * 0.5) || nodes[0]
      if (!node) return false
      node.click(); return true
    })
    if (!clicked) await page.getByRole('button', { name: /^(新标签页|新建标签页|New tab)$/ }).filter({ visible: true }).first().evaluate(button => button.click())
    await page.locator('.dsh-tavern-start').first().waitFor()
    await page.locator('.dsh-tavern-start .dsh-tavern-start-card').filter({ hasText: new RegExp('^\\s*' + title + '\\s*$') }).filter({ visible: true }).first().click({ force: true })
  }
  let current = 'light'
  async function setScheme(scheme) {
    if (scheme === current) return
    const wide = 1440
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.getByRole('button', { name: '设置', exact: true }).filter({ visible: true }).first().click({ force: true })
    await page.getByRole('menuitem', { name: '设置' }).first().click({ force: true }).catch(() => {})
    await page.getByText('外观', { exact: true }).filter({ visible: true }).first().click({ force: true })
    await page.waitForTimeout(500)
    await page.screenshot({ path: join(output, 'shot-appearance.png') })
    await page.getByText(scheme === 'dark' ? (process.env.UI_SHOTS_SKIN || '暖陶土 · 深色') : '酒馆 · 暖陶土', { exact: true }).filter({ visible: true }).first().click({ force: true })
    await page.waitForTimeout(800)
    await page.keyboard.press('Escape')
    await page.setViewportSize({ width: wide, height: 1000 })
    current = scheme
  }
  // One run per colour scheme (UI_SHOTS_SCHEME=dark|light): the setting is changed through the app's own 设置 > 外观 while the layout is fresh.
  for (const scheme of [process.env.UI_SHOTS_SCHEME || 'light']) {
    await step('外观 ' + scheme, async () => { await setScheme(scheme) })
    for (const title of tabs) for (const [width, height] of sizes) {
    await step(`${title} ${scheme} ${width}x${height}`, async () => {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(600)
      if (width < 768) { await page.mouse.click(width - 24, 22).catch(() => {}); await page.waitForTimeout(900) }
      const regexNew = title === '正则库新建'
      const detail = /^世界书(详情|条目)$/.test(title)
      if (detail) await page.evaluate(() => localStorage.setItem('dsh-tavern-worldbook-entry-sort', 'prompt'))
      await openTab(detail ? '世界书库' : regexNew ? '正则库' : title)
      if (regexNew) {
        await page.getByRole('button', { name: '新建', exact: true }).filter({ visible: true }).first().evaluate(button => button.click())
        await page.waitForTimeout(800)
        await page.locator('.dsh-tavern-rx-test > summary').first().evaluate(node => node.click()).catch(() => {})
        await page.locator('.dsh-tavern-rx-chain > summary').first().evaluate(node => node.click()).catch(() => {})
        await page.waitForTimeout(1200)
        await page.locator('.dsh-tavern-rx-layers').first().screenshot({ path: join(output, `shot-${title}-${scheme}-${width}-layers.png`) }).catch(() => {})
        await page.locator('.dsh-tavern-rx-chain').first().evaluate(node => node.scrollIntoView({ block: 'start' }))
        await page.waitForTimeout(400)
        await page.screenshot({ path: join(output, `shot-${title}-${scheme}-${width}-chain.png`) })
      }
      if (detail) {
        await page.locator('.dsh-tavern-wblib-row .ap-pack-name').first().evaluate(button => button.click())
        await page.waitForTimeout(800)
        if (title === '世界书条目') {
          for (let i = 0; i < 2; i++) { await page.getByRole('button', { name: '新增条目' }).filter({ visible: true }).first().evaluate(button => button.click()); await page.waitForTimeout(1200) }
          await page.locator('.dsh-wbd-entry-main').first().evaluate(button => button.click())
        }
      }
      await page.waitForTimeout(1200)
      await page.screenshot({ path: join(output, `shot-${title}-${scheme}-${width}.png`) })
    })
  }
  }
}
