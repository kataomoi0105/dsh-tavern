import { join } from 'node:path'
import { mkdir } from 'node:fs/promises'

// 全局设置、存档管理、开局准备三个弹窗在桌面和手机宽度下的截图，用来对照改动前后。
export async function dialogShotChecks({ page, step, output, report }) {
  const dir = join(output, 'dialog-shots')
  await mkdir(dir, { recursive: true })
  const taken = []
  const shoot = async name => { await page.waitForTimeout(500); await page.screenshot({ path: join(dir, name + '.png') }); taken.push(name) }
  const sizes = [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]
  for (const [label, viewport] of sizes) {
    await step(`弹窗截图（${label}）`, async () => {
      await page.setViewportSize(viewport)
      await page.waitForTimeout(600)
      if (label === 'phone') { await page.locator('[data-dockkit-tab-close]').filter({ visible: true }).first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(500) }
      await shoot(label + '-start')
      const open = async (name, finder) => {
        try { await finder(); await shoot(`${label}-${name}`) } catch (error) { await shoot(`${label}-${name}-fail`); report[`dialogShot-${label}-${name}`] = String(error).slice(0, 200) }
        await page.keyboard.press('Escape').catch(() => {}); await page.waitForTimeout(300)
        await page.locator('.dsh-tavern-card-picker-head button[aria-label], .dsh-tavern-card-picker button[aria-label*=关闭]').filter({ visible: true }).first().click({ timeout: 800 }).catch(() => {})
      }
      await open('history', async () => {
        const manage = page.getByRole('button', { name: '管理', exact: true }).filter({ visible: true }).first()
        if (!await manage.isVisible().catch(() => false)) await page.locator('[data-sidebar-opener="true"]').filter({ visible: true }).first().click({ timeout: 3000 })
        await manage.click({ force: true, timeout: 5000 })
      })
      await open('settings', async () => {
        if (!await page.getByRole('button', { name: /^设置$|^Settings$/ }).filter({ visible: true }).first().isVisible().catch(() => false)) await page.locator('[data-sidebar-opener="true"]').filter({ visible: true }).first().click({ timeout: 3000 })
        await page.getByRole('button', { name: /^设置$|^Settings$/ }).filter({ visible: true }).first().click({ force: true, timeout: 5000 })
      })
      await open('opening', async () => {
        if (!await page.getByRole('button', { name: /选择人物卡.*新开游玩/ }).filter({ visible: true }).first().isVisible().catch(() => false)) await page.locator('[data-sidebar-opener="true"]').filter({ visible: true }).first().click({ timeout: 3000 })
        await page.getByRole('button', { name: /选择人物卡.*新开游玩/ }).filter({ visible: true }).first().click({ force: true, timeout: 5000 })
        await page.waitForTimeout(800)
        await page.locator('.dsh-tavern-card-picker').getByText('E2E 奖励验收').first().click({ force: true, timeout: 8000 })
      })
    })
  }
  report.dialogShots = taken
}
