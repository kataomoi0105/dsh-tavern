import assert from 'node:assert/strict'
import { join } from 'node:path'

// A card's popup, mounted on the DSH page by a message frame, must not stay on
// screen after the player moves to another conversation, and returns with it.
export async function popupSwitchChecks({ page, step, output, report }) {
  const popup = page.locator('#e2e-card-popup')
  const visible = async () => (await popup.count()) > 0 && await popup.first().isVisible()
  async function frameWithCard() {
    for (let i = 0; i < 150; i++) {
      for (const frame of page.frames()) {
        if (frame === page.mainFrame() || frame.isDetached()) continue
        const element = await frame.frameElement().catch(() => null)
        if (!element || !await element.isVisible() || await element.getAttribute('aria-hidden') === 'true') continue
        if (await frame.locator('#e2e-display-fenced').count()) return frame
      }
      await page.waitForTimeout(100)
    }
    throw Error('没有找到人物卡消息界面')
  }
  // TAVERN_E2E_PHONE=1 repeats the scenario at a 390x844 phone viewport.
  const phone = process.env.TAVERN_E2E_PHONE === '1'
  if (phone) await step('切到手机尺寸', async () => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.getByRole('textbox', { name: /下一步行动|Next action|发消息|Message/ }).waitFor()
    await page.waitForTimeout(1500)
    await page.screenshot({ path: join(output, 'popup-0-phone.png') })
  })
  await step('人物卡 A 的弹窗显示在页面上', async () => {
    await frameWithCard()
    // A card frame is a srcdoc document whose own script reaches the page through window.parent.
    await page.evaluate(() => {
      const frame = document.createElement('iframe')
      frame.hidden = true
      frame.srcdoc = `<script>(()=>{const host=window.parent.document;const node=host.createElement('div');node.id='e2e-card-popup';node.textContent='卡 A 的弹窗';node.style.cssText='position:fixed;left:20px;top:20px;width:200px;height:80px;background:#fc0;color:#000;pointer-events:none;z-index:2147483000';host.body.appendChild(node)})()<\/script>`
      document.body.appendChild(frame)
    })
    await popup.waitFor()
    // App UI that opens while the card session is in front must never be taken for a card popup.
    for (const name of ['更多 ▾', '本局设置']) await page.getByText(name, { exact: true }).filter({ visible: true }).first().click({ timeout: 3000 }).catch(() => {})
    await page.keyboard.press('Escape')
    assert.equal(await visible(), true)
    await page.screenshot({ path: join(output, 'popup-1-card-a.png') })
  })
  await step('切换到新开的一局后，A 的弹窗不再显示', async () => {
    const start = page.getByRole('button', { name: /选择人物卡.*新开游玩/ })
    // On a phone the conversation list sits in the left drawer.
    if (phone && !await start.isVisible()) { await page.mouse.click(24, 22); await page.waitForTimeout(600); await page.screenshot({ path: join(output, 'popup-1b-drawer.png') }) }
    await start.click()
    await page.getByRole('dialog', { name: '选择人物卡开始游玩' }).getByText(report.card || 'E2E 奖励验收', { exact: true }).first().click()
    await page.getByRole('textbox', { name: /下一步行动|Next action|发消息|Message/ }).waitFor()
    await page.getByRole('dialog', { name: '选择人物卡开始游玩' }).waitFor({ state: 'hidden' })
    await page.waitForTimeout(1500)
    await page.screenshot({ path: join(output, 'popup-2-after-switch.png') })
    const hidden = await page.evaluate(() => [...document.querySelectorAll('[data-dsh-card-popup-hidden]')].map(node => node.id || node.outerHTML.slice(0, 300)))
    assert.deepEqual(hidden, ['e2e-card-popup'], '只有卡片弹窗可以被隐藏：' + JSON.stringify(hidden))
    report.popupVisibleAfterSwitch = await visible()
    assert.equal(report.popupVisibleAfterSwitch, false, '切换后 A 的弹窗仍然留在屏幕上')
  })
}

export async function popupReturnChecks({ page, step, output }) {
  const popup = page.locator('#e2e-card-popup')
  const late = page.locator('#e2e-late-popup')
  await step('后台的 A 稍后才弹窗，不会盖在当前这局上', async () => {
    // Card A's frame is parked while B is open; its script raises a popup now.
    let raised = false
    for (const frame of page.frames()) {
      if (frame === page.mainFrame() || frame.isDetached()) continue
      if (await frame.evaluate(() => typeof window.__lateRaise === 'function').catch(() => false)) { await frame.evaluate(() => window.__lateRaise()); raised = true; break }
    }
    assert.equal(raised, true, '没有找到 A 的卡片 iframe')
    await page.waitForTimeout(500)
    assert.equal(await late.count() > 0 && await late.first().isVisible(), false, 'A 的迟到弹窗盖在了当前这局上')
  })
  await step('回到 A 后弹窗恢复', async () => {
    const rows = page.locator('.dsh-tavern-side-row-name')
    if (process.env.TAVERN_E2E_PHONE === '1' && !await rows.last().isVisible()) { await page.mouse.click(24, 22); await page.waitForTimeout(600) }
    await rows.last().click()
    await page.waitForTimeout(1500)
    await page.screenshot({ path: join(output, 'popup-3-back-to-a.png') })
    assert.equal(await popup.count() > 0 && await popup.first().isVisible(), true, '回到 A 后弹窗没有恢复')
    assert.equal(await late.count() > 0 && await late.first().isVisible(), true, '回到 A 后迟到的弹窗没有恢复')
  })
}
