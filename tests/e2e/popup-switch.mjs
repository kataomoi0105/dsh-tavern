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
  await step('人物卡 A 的弹窗显示在页面上', async () => {
    await frameWithCard()
    // A card frame is a srcdoc document whose own script reaches the page through window.parent.
    await page.evaluate(() => {
      const frame = document.createElement('iframe')
      frame.hidden = true
      frame.srcdoc = `<script>(()=>{const host=window.parent.document;const node=host.createElement('div');node.id='e2e-card-popup';node.textContent='卡 A 的弹窗';node.style.cssText='position:fixed;left:20px;top:20px;width:200px;height:80px;background:#fc0;color:#000;z-index:2147483000';host.body.appendChild(node)})()<\/script>`
      document.body.appendChild(frame)
    })
    await popup.waitFor()
    assert.equal(await visible(), true)
    await page.screenshot({ path: join(output, 'popup-1-card-a.png') })
  })
  await step('切换到新开的一局后，A 的弹窗不再显示', async () => {
    await page.getByRole('button', { name: /选择人物卡.*新开游玩/ }).click()
    await page.getByRole('dialog', { name: '选择人物卡开始游玩' }).getByText(report.card || 'E2E 奖励验收', { exact: true }).first().click()
    await page.getByRole('textbox', { name: /下一步行动|Next action|发消息|Message/ }).waitFor()
    await page.getByRole('dialog', { name: '选择人物卡开始游玩' }).waitFor({ state: 'hidden' })
    await page.waitForTimeout(1500)
    await page.screenshot({ path: join(output, 'popup-2-after-switch.png') })
    report.popupVisibleAfterSwitch = await visible()
    assert.equal(report.popupVisibleAfterSwitch, false, '切换后 A 的弹窗仍然留在屏幕上')
  })
}

export async function popupReturnChecks({ page, step, output }) {
  const popup = page.locator('#e2e-card-popup')
  await step('回到 A 后弹窗恢复', async () => {
    await page.locator('.dsh-tavern-side-row-name').last().click()
    await page.waitForTimeout(1500)
    await page.screenshot({ path: join(output, 'popup-3-back-to-a.png') })
    assert.equal(await popup.count() > 0 && await popup.first().isVisible(), true, '回到 A 后弹窗没有恢复')
  })
}
