// UI tour: opens every right-panel tab, the stage settings sub-pages and the main dialogs of a real isolated
// DSH + Tavern, and saves one screenshot of each. It is a documentation aid (`node tests/e2e/gameplay.mjs --ui-tour --cast`),
// not an assertion suite: a screen that cannot be reached is logged in ui-tour.json and the tour moves on.
import { join } from 'node:path'
import { writeFile, mkdir } from 'node:fs/promises'

const slug = text => text.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')

export async function uiTour({ page, output, step }) {
  const shots = join(output, 'shots')
  await mkdir(shots, { recursive: true })
  const index = []
  const shoot = async (name, note = '', options = {}) => {
    await page.waitForTimeout(options.wait ?? 900)
    const file = `${String(index.length + 1).padStart(2, '0')}-${name}.png`
    await page.screenshot({ path: join(shots, file) })
    index.push({ file, name, note, viewport: page.viewportSize() })
  }
  const attempt = async (label, action) => {
    try { await action() } catch (error) { await page.screenshot({ path: join(shots, 'err-' + slug(label) + '.png') }).catch(() => {}); index.push({ file: null, name: label, error: String(error.message || error).split('\n')[0].slice(0, 200) }) }
  }
  const openStart = async () => {
    if (await page.locator('.dsh-tavern-start').first().isVisible().catch(() => false)) return
    const clicked = await page.evaluate(() => {
      const nodes = [...document.querySelectorAll('[data-dockkit-tab-title], [role=tab], button')].filter(el => el.textContent.trim() === '开始' && el.getBoundingClientRect().width > 0)
      const node = nodes.find(el => el.getBoundingClientRect().x > window.innerWidth * 0.5) || nodes[0]
      if (!node) return false
      node.click({ force: true }); return true
    })
    if (!clicked) await page.getByRole('button', { name: /^(新标签页|新建标签页|New tab)$/ }).filter({ visible: true }).first().click({ force: true })
    await page.locator('.dsh-tavern-start').first().waitFor()
  }
  const openTab = async title => {
    await openStart()
    await page.locator('.dsh-tavern-start .dsh-tavern-start-card').filter({ hasText: new RegExp('^\\s*' + title + '\\s*$') }).filter({ visible: true }).first().click({ force: true })
  }

  if (process.env.UI_TOUR_PART === '7') {
    const { crc32, deflateSync } = await import('node:zlib')
    const { writeZipEntries } = await import('../../tavern-plugin/lib/domain/zip-entries.js')
    const png = ([r, g, b], width = 120, height = 200) => {
      const chunk = (type, data) => { const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(8 + data.length + 4); out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc32(body), 8 + data.length); return out }
      const rows = []
      for (let y = 0; y < height; y++) { const row = Buffer.alloc(1 + width * 4); for (let x = 0; x < width; x++) { const head = Math.hypot(x - width / 2, y - height * .18) < width * .2, body = y > height * .32 && Math.abs(x - width / 2) < width * (.18 + .3 * (y / height)); row.set(head || body ? [r, g, b, 255] : [0, 0, 0, 0], 1 + x * 4) } rows.push(row) }
      const header = Buffer.alloc(13); header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4); header.set([8, 6, 0, 0, 0], 8)
      return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', header), chunk('IDAT', deflateSync(Buffer.concat(rows))), chunk('IEND', Buffer.alloc(0))])
    }
    await step('界面巡览：带素材的舞台', async () => {
      await page.setViewportSize({ width: 1600, height: 1000 })
      await attempt('import-figures', async () => {
        const pack = writeZipEntries([{ path: '店主/joy.png', content: png([214, 140, 92]) }, { path: '店主/neutral.png', content: png([150, 150, 170]) }, { path: 'notes.txt', content: 'x' }])
        await openTab('舞台素材')
        await page.getByRole('button', { name: '获取素材包' }).click({ force: true })
        await shoot('stage-assets-get-menu', '舞台素材 › 获取素材包 菜单')
        await page.locator('[role=dialog] button').first().click({ force: true }); await shoot('stage-assets-get-dialog-options', '获取素材包 › 选项')
        index.push({ name: 'get-menu', labels: await page.locator('[role=dialog] button, [role=dialog] [role=menuitem], [role=menu] *').evaluateAll(l => l.map(b => (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 40)).filter(Boolean)) })
        const chooser = page.waitForEvent('filechooser', { timeout: 6000 })
        chooser.catch(() => {})
        await page.getByText(/ST 立绘包/).first().click({ force: true })
        await (await chooser).setFiles({ name: 'pack.zip', mimeType: 'application/zip', buffer: pack })
        await page.waitForTimeout(2500)
        await shoot('stage-assets-with-figures', '舞台素材：导入立绘包之后')
      })
      await attempt('fullscreen-stage', async () => {
        await page.getByRole('button', { name: '全屏舞台', exact: true }).click({ force: true, timeout: 4000 })
        await shoot('fullscreen-stage', '全屏舞台（有立绘素材）', { wait: 2500 })
        await page.keyboard.press('Escape')
      })
      await attempt('stage-button', async () => {
        await page.getByRole('button', { name: '舞台', exact: true }).filter({ visible: true }).first().click({ force: true, timeout: 4000 })
        await shoot('stage-button-play', '舞台按钮进入的游玩舞台', { wait: 2500 })
      })
    })
    await writeFile(join(output, 'ui-tour.json'), JSON.stringify(index, null, 2))
    return
  }

  if (process.env.UI_TOUR_PART === '6') {
    const { writeZipEntries } = await import('../../tavern-plugin/lib/domain/zip-entries.js')
    const book = (title, text) => JSON.stringify({ name: title, entries: { 0: { uid: 0, key: [], keys: [], comment: title, content: text, constant: true, enabled: true, insertion_order: 0, position: 'before_char' } } })
    const graph = { schemaVersion: 1, id: 'demo-graph', title: '雾庄疑云（演示）', entryNodeId: 's1', globalWorldbooks: ['worldbooks/global.json'], gateGuidance: '以正文中已经发生的明确行动为准。', nodes: [
      { id: 's1', title: '阶段一：雨夜入庄', worldbook: 'worldbooks/s1.json', entry: { mode: 'all', conditions: [] }, next: ['s2a', 's2b'] },
      { id: 's2a', title: '阶段二A：潜入书房', worldbook: 'worldbooks/s2a.json', entry: { mode: 'all', conditions: [{ id: 'c1', text: '玩家得知书房被锁' }, { id: 'c2', text: '玩家潜入书房' }] }, next: ['s3'] },
      { id: 's2b', title: '阶段二B：管家坦白', worldbook: 'worldbooks/s2b.json', entry: { mode: 'any', conditions: [{ id: 'c1', text: '管家吐露真相' }] }, next: ['s3'] },
      { id: 's3', title: '阶段三：密室对质', worldbook: 'worldbooks/s3.json', entry: { mode: 'any', conditions: [{ id: 'c1', text: '玩家拿证据对质' }] }, next: [] }] }
    const P = 'assets/x_dsh_story_graph/'
    const card = { spec: 'chara_card_v2', spec_version: '2.0', data: { name: '雾庄疑云', description: '剧情图演示卡', first_mes: '雨夜，你来到雾庄门前。', mes_example: '', scenario: '', personality: '', creator_notes: '', system_prompt: '', post_history_instructions: '', alternate_greetings: [], tags: [], creator: '', character_version: '1', extensions: {} } }
    const zip = writeZipEntries([
      { path: 'dsh.json', content: JSON.stringify({ format: 'dshcard', formatVersion: 1, card: { title: '雾庄疑云', version: '1', author: 'demo' }, storyGraph: { path: P + 'graph.json' } }) },
      { path: 'card.json', content: JSON.stringify(card) },
      { path: P + 'graph.json', content: JSON.stringify(graph) },
      ...['global', 's1', 's2a', 's2b', 's3'].map(id => ({ path: P + `worldbooks/${id}.json`, content: book(id, '演示世界书 ' + id) }))])
    await step('界面巡览：剧情图', async () => {
      await page.setViewportSize({ width: 1600, height: 1000 })
      await attempt('import-graph-card', async () => {
        await openTab('人物卡库')
        await page.locator('.dsh-tavern-card-library-actions button, [class*=head-actions] button, button[aria-label*=导入]').last().click({ force: true })
        const chooser = page.waitForEvent('filechooser', { timeout: 6000 })
        await page.getByRole('menuitem', { name: /选择本地文件/ }).first().click({ force: true })
        await (await chooser).setFiles({ name: 'graph.dshcard', mimeType: 'application/zip', buffer: zip })
        await page.waitForTimeout(3000)
        await shoot('graph-card-imported', '导入带剧情图的 .dshcard 之后的人物卡库')
      })
      await attempt('tab-story-graph', async () => {
        await openTab('剧情图'); await shoot('story-graph-filled', '剧情图（有内容）', { wait: 3000 })
        index.push({ name: 'story-graph-text', text: (await page.locator('.fork-tab-scroll, [role=tabpanel]').last().innerText().catch(() => '')).slice(0, 1500) })
      })
    })
    await writeFile(join(output, 'ui-tour.json'), JSON.stringify(index, null, 2))
    return
  }

  if (process.env.UI_TOUR_PART === '5') {
    await step('界面巡览：内置酒馆插件', async () => {
      await page.setViewportSize({ width: 1600, height: 1000 })
      await attempt('start-plugins', async () => {
        await openStart(); await shoot('start-with-plugins', '装了内置插件后的开始页', { wait: 2500 })
        index.push({ name: 'start-groups', groups: await page.locator('.dsh-tavern-start section').evaluateAll(sections => sections.map(section => ({ group: section.getAttribute('aria-label'), cards: [...section.querySelectorAll('.dsh-tavern-start-card')].map(card => card.textContent.trim()) }))) })
      })
      for (const title of ['命运之骰', '叙事阻尼器', '剧情罗盘', '侧边导演', '剧情图']) await attempt('plugin-' + title, async () => {
        await openTab(title); await shoot('plugin-' + slug(title), `插件标签「${title}」`, { wait: 2500 })
        index.push({ name: 'buttons-' + title, labels: await page.locator('.dsh-tavern-start').first().evaluate(() => []).catch(() => []), text: (await page.locator('[role=tabpanel], .fork-tab-scroll').last().innerText().catch(() => '')).slice(0, 1200) })
      })
      await attempt('plugins-settings', async () => {
        await page.getByRole('button', { name: /^…?\s*设置$/ }).filter({ visible: true }).last().click({ force: true })
        await page.getByRole('menuitem', { name: '设置' }).first().click({ force: true }).catch(() => page.getByText('设置', { exact: true }).first().click({ force: true }))
        await page.locator('[role=dialog]').getByText('酒馆插件', { exact: true }).first().click({ force: true })
        await shoot('settings-tavern-plugins', '设置 › 酒馆插件（已装）', { wait: 2500 })
        await page.keyboard.press('Escape')
      })
    })
    await writeFile(join(output, 'ui-tour.json'), JSON.stringify(index, null, 2))
    return
  }

  if (process.env.UI_TOUR_PART === '4') {
    await step('界面巡览：剧情图、内置插件、素材', async () => {
      await page.setViewportSize({ width: 1600, height: 1000 })
      await attempt('tab-剧情图', async () => { await openTab('剧情图'); await shoot('tab-story-graph', '剧情图标签（DSH_TAVERN_STORY_GRAPH=1）') })
      await attempt('builtin-plugins', async () => {
        await page.getByRole('button', { name: /^…?\s*设置$/ }).filter({ visible: true }).last().click({ force: true })
        await page.getByRole('menuitem', { name: '设置' }).first().click({ force: true }).catch(() => page.getByText('设置', { exact: true }).first().click({ force: true }))
        await page.locator('[role=dialog]').getByText('内置插件', { exact: true }).first().click({ force: true })
        await shoot('builtin-plugins', '设置 › 内置插件（加载完）', { wait: 4000 })
        index.push({ name: 'builtin-plugin-text', text: (await page.locator('[role=dialog]').innerText()).slice(0, 1500) })
        const cards = page.locator('[role=dialog] [role=switch], [role=dialog] input[type=checkbox]')
        index.push({ name: 'builtin-plugin-switches', count: await cards.count() })
        await page.keyboard.press('Escape')
      })
      await attempt('stage-assets', async () => {
        await openTab('舞台素材')
        await shoot('tab-stage-assets', '舞台素材标签（素材库）', { wait: 2000 })
        index.push({ name: 'buttons-stage-assets', labels: await page.locator('button:visible').evaluateAll(list => list.map(b => (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 30)).filter(Boolean)) })
      })
      await attempt('pack-manage-dialog', async () => {
        await openTab('舞台设置')
        const enableBtn = page.getByRole('button', { name: '启用舞台（对话气泡）' })
        await enableBtn.waitFor({ timeout: 4000 }).catch(() => {})
        if (await enableBtn.isVisible().catch(() => false)) { await enableBtn.click({ force: true }); await page.waitForTimeout(2000); await page.keyboard.press('Escape'); await page.waitForTimeout(800) }
        await page.getByRole('button', { name: '管理', exact: true }).filter({ visible: true }).last().click({ force: true })
        await shoot('pack-manage-dialog', '素材包 › 管理', { wait: 2000 })
        index.push({ name: 'pack-dialog', labels: await page.locator('button:visible').evaluateAll(list => list.map(b => (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 30)).filter(Boolean)) })
      })
    })
    await writeFile(join(output, 'ui-tour.json'), JSON.stringify(index, null, 2))
    return
  }

  if (process.env.UI_TOUR_PART === '3') {
    await step('界面巡览：设置弹窗、舞台运行、素材包', async () => {
      await page.setViewportSize({ width: 1600, height: 1000 })
      await attempt('settings-dialog', async () => {
        await page.getByRole('button', { name: /^…?\s*设置$/ }).filter({ visible: true }).last().click({ force: true })
        await page.getByText('意见反馈').first().waitFor({ timeout: 3000 })
        await page.getByRole('menuitem', { name: '设置' }).first().click({ force: true }).catch(() => page.getByText('设置', { exact: true }).first().click({ force: true }))
        await shoot('settings-open', '全局设置弹窗', { wait: 1500 })
        const nav = await page.evaluate(() => { const d = document.querySelector('[role=dialog]'); return d ? [...d.querySelectorAll('button,[role=tab]')].map(b => b.textContent.trim()).filter(Boolean).slice(0, 60) : [] })
        index.push({ name: 'settings-nav', labels: nav })
        for (const [i, label] of nav.slice(0, 14).entries()) await attempt('settings-' + label, async () => {
          await page.locator('[role=dialog]').getByText(label, { exact: true }).first().click({ force: true, timeout: 2000 }); await shoot('settings-' + String(i + 1).padStart(2, '0') + '-' + slug(label), '设置 › ' + label)
        })
        await page.keyboard.press('Escape')
      })
      await attempt('stage-play', async () => {
        await openTab('舞台设置')
        const enable = page.getByRole('button', { name: '启用舞台（对话气泡）' })
        if (await enable.isVisible().catch(() => false)) { await enable.click({ force: true }); await page.waitForTimeout(1500); await page.keyboard.press('Escape') }
        await page.getByRole('button', { name: '舞台', exact: true }).filter({ visible: true }).first().click({ force: true })
        await shoot('stage-play', '点聊天区顶部「舞台」后的游玩舞台', { wait: 2500 })
        index.push({ name: 'buttons-stage-play', labels: await page.locator('button:visible').evaluateAll(list => list.map(b => (b.getAttribute('aria-label') || b.getAttribute('title') || b.textContent || '').trim().slice(0, 30)).filter(Boolean)) })
        for (const label of ['菜单', '设置', '回想']) await attempt('stage-play-' + label, async () => {
          await page.getByRole('button', { name: new RegExp(label) }).filter({ visible: true }).first().click({ force: true }); await shoot('stage-play-' + label, '舞台 › ' + label)
        })
        await page.keyboard.press('Escape')
      })
      await attempt('pack-modal', async () => {
        await page.setViewportSize({ width: 1600, height: 1000 })
        await openTab('舞台设置')
        await page.locator('section, div').filter({ hasText: /^素材包/ }).getByRole('button', { name: '管理' }).first().click({ force: true })
        await shoot('pack-manage-modal', '素材包 › 管理', { wait: 1500 })
        const kinds = await page.evaluate(() => [...document.querySelectorAll('[role=dialog] [role=tab], [role=dialog] button')].map(b => b.textContent.trim()).filter(Boolean).slice(0, 60))
        index.push({ name: 'pack-modal-buttons', labels: kinds })
      })
      await attempt('card-detail-ext', async () => {
        await openTab('人物卡库')
        await page.locator('.dsh-tavern-card-grid-open').first().click({ force: true })
        await page.getByText('扩展内容', { exact: false }).first().click({ force: true }); await page.waitForTimeout(500)
        await page.locator('.fork-tab-scroll, [class*=scroll]').first().evaluate(el => el.scrollTo(0, 99999)).catch(() => {})
        await shoot('card-detail-ext', '人物卡详情 › 扩展内容（展开）')
        index.push({ name: 'buttons-card-detail', labels: await page.locator('button:visible').evaluateAll(list => list.map(b => (b.getAttribute('aria-label') || b.getAttribute('title') || b.textContent || '').trim().slice(0, 30)).filter(Boolean)) })
      })
    })
    await writeFile(join(output, 'ui-tour.json'), JSON.stringify(index, null, 2))
    return
  }

  if (process.env.UI_TOUR_PART === '2') {
    await step('界面巡览：详情页与手机抽屉', async () => {
      await page.setViewportSize({ width: 1600, height: 1000 })
      await attempt('card-detail', async () => {
        await openTab('人物卡库')
        await page.locator('.dsh-tavern-card-grid-open').first().click({ force: true })
        await shoot('card-detail', '人物卡详情页')
        for (const label of ['世界书', '剧本', '舞台', '更多']) await attempt('card-detail-' + label, async () => {
          await page.getByRole('button', { name: new RegExp(label) }).filter({ visible: true }).first().click({ force: true }); await shoot('card-detail-' + label, '人物卡详情 › ' + label)
        })
      })
      await attempt('worldbook-detail', async () => {
        await openTab('世界书库')
        await page.getByText('验收初始变量').filter({ visible: true }).first().click({ force: true })
        await shoot('worldbook-detail', '世界书详情页')
        await page.getByText('常驻排布').filter({ visible: true }).first().click({ force: true }).catch(() => {})
      })
      await attempt('card-mode', async () => {
        await page.evaluate(() => { const n = [...document.querySelectorAll('button,[role=tab]')].find(el => el.textContent.trim() === '卡片' && el.getBoundingClientRect().width > 0); n && n.click() })
        await shoot('mode-card', '卡片模式（左栏）')
        index.push({ name: 'buttons-card-mode', labels: await page.locator('button:visible').evaluateAll(list => list.map(b => (b.getAttribute('aria-label') || b.getAttribute('title') || b.textContent || '').trim().slice(0, 40)).filter(Boolean)) })
      })
      await attempt('phone-drawer', async () => {
        await page.setViewportSize({ width: 390, height: 844 })
        await shoot('phone-main', '手机主界面', { wait: 1500 })
        index.push({ name: 'buttons-phone', labels: await page.locator('button:visible').evaluateAll(list => list.map(b => (b.getAttribute('aria-label') || b.getAttribute('title') || b.textContent || '').trim().slice(0, 40)).filter(Boolean)) })
        await page.keyboard.press('Escape')
        await page.evaluate(() => { const n = [...document.querySelectorAll('button')].find(el => el.textContent.trim() === '游玩' && el.getBoundingClientRect().width > 0); n && n.click() })
        await page.getByRole('button', { name: '打开侧边栏' }).filter({ visible: true }).first().click({ force: true })
        await shoot('phone-left-drawer', '手机：左栏抽屉（打开侧边栏）')
        await page.keyboard.press('Escape')
        await page.getByRole('button', { name: '打开右侧边栏' }).filter({ visible: true }).first().click({ force: true })
        await shoot('phone-right-drawer', '手机：右栏抽屉（打开右侧边栏）')
      })
    })
    await writeFile(join(output, 'ui-tour.json'), JSON.stringify(index, null, 2))
    return
  }

  await step('界面巡览：主界面', async () => {
    await page.setViewportSize({ width: 1600, height: 1000 })
    await shoot('main-play', '游玩模式主界面（刚开局）')
    index.push({ name: 'buttons', labels: await page.locator('button:visible').evaluateAll(list => list.map(b => (b.getAttribute('aria-label') || b.getAttribute('title') || b.textContent || '').trim().slice(0, 40)).filter(Boolean)) })
    await attempt('start-page', async () => { await openStart(); await shoot('start-page', '右栏「＋」新建标签页：分组入口') })
    const cards = await page.locator('.dsh-tavern-start section').evaluateAll(sections => sections.map(section => ({
      group: section.getAttribute('aria-label'), cards: [...section.querySelectorAll('.dsh-tavern-start-card')].map(card => card.textContent.trim()) })))
    index.push({ name: 'start-groups', groups: cards })
  })

  const tabs = ['酒馆状态', '剧情图', '本局设置', '人物卡库', '世界书库', '预设', '人设管理', 'Guide 库', '改卡记忆', '正则库', '剧本库', 'Skill 库', '舞台设置', '舞台引擎']
  await step('界面巡览：右栏各标签', async () => {
    for (const title of tabs) await attempt('tab-' + title, async () => { await openTab(title); await shoot('tab-' + slug(title), `右栏标签「${title}」`) })
  })

  await step('界面巡览：舞台设置子页', async () => {
    await attempt('stage-settings', async () => {
      await openTab('舞台设置')
      const enable = page.getByRole('button', { name: '启用舞台（对话气泡）' })
      await enable.waitFor({ timeout: 4000 }).catch(() => {})
      if (await enable.isVisible().catch(() => false)) {
        await shoot('stage-first-run', '舞台设置：这张卡还没有舞台设置')
        await enable.click({ force: true })
        await page.waitForTimeout(2000)
        await shoot('stage-wizard-auto-open', '启用舞台后自动打开「设置向导」第 1 步：挑选素材')
        await page.getByRole('button', { name: '下一步' }).filter({ visible: true }).first().click({ force: true })
        await shoot('stage-wizard-2', '设置向导 第 2 步：自定义角色')
        await page.getByRole('button', { name: '下一步' }).filter({ visible: true }).first().click({ force: true })
        await shoot('stage-wizard-3', '设置向导 第 3 步：开场画面')
        await page.keyboard.press('Escape')
        await page.waitForTimeout(800)
      }
      await shoot('stage-main', '舞台设置主页（基础设置 / 模组 / 素材包 / 人物 / 开场设置 / 提示词）')
      for (const toggle of ['开场设置', '提示词']) await attempt('fold-' + toggle, async () => {
        await page.getByRole('button', { name: toggle, exact: true }).filter({ visible: true }).first().click({ force: true }); await shoot('stage-fold-' + slug(toggle), `舞台设置：展开「${toggle}」`)
      })
      for (const [label, name] of [['对话气泡设置', 'dialogue'], ['配音设置', 'voice'], ['舞台模式设置', 'mode'], ['自动素材设置', 'auto-cast']]) {
        await attempt('stage-' + name, async () => {
          await page.getByRole('button', { name: label }).filter({ visible: true }).first().click({ force: true })
          await shoot('stage-sub-' + name, `舞台设置 › ${label.replace('设置', '')}`, { wait: 1500 })
          await page.keyboard.press('Escape')
          await page.waitForTimeout(500)
        })
      }
      await attempt('stage-wizard', async () => {
        await page.getByRole('button', { name: '设置向导' }).filter({ visible: true }).first().click({ force: true })
        await shoot('stage-wizard-1', '设置向导 第 1 步：挑选素材', { wait: 1500 })
        for (const n of [2, 3]) {
          await page.getByRole('button', { name: '下一步' }).filter({ visible: true }).first().click({ timeout: 4000, force: true })
          await shoot('stage-wizard-' + n, '设置向导 第 ' + n + ' 步')
        }
        await page.keyboard.press('Escape')
      })
      await attempt('stage-pack-manage', async () => {
        await page.getByRole('button', { name: '管理', exact: true }).filter({ visible: true }).first().click({ force: true })
        await shoot('stage-pack-manage', '舞台设置 › 素材包 › 管理模式')
        await page.getByRole('button', { name: '完成', exact: true }).filter({ visible: true }).first().click({ force: true })
      })
      await attempt('stage-export', async () => {
        await page.getByRole('button', { name: '导出', exact: true }).filter({ visible: true }).last().click({ force: true })
        await shoot('stage-export-sheet', '舞台设置 › 素材包 › 导出 DSH 人物卡 弹层')
        await page.keyboard.press('Escape')
      })
    })
    await attempt('stage-engine-mods', async () => {
      await openTab('舞台引擎')
      await page.getByText('模组管理', { exact: false }).filter({ visible: true }).first().click({ timeout: 4000, force: true })
      await shoot('stage-engine-mod-manager', '舞台引擎 › 模组 › 模组管理')
    })
  })

  await step('界面巡览：弹窗与菜单', async () => {
    await attempt('picker', async () => {
      await page.getByRole('button', { name: /选择人物卡.*新开游玩/ }).click({ force: true })
      await shoot('dialog-card-picker', '选卡弹窗（选择人物卡开始游玩）')
      await page.keyboard.press('Escape')
    })
    await attempt('history-manager', async () => {
      await page.getByRole('button', { name: '管理', exact: true }).filter({ visible: true }).first().click({ force: true })
      await shoot('dialog-history-manager', '存档管理（会话管理）弹窗')
      await page.keyboard.press('Escape')
    })
    await attempt('settings', async () => {
      await page.getByRole('button', { name: /^设置$|^Settings$/ }).filter({ visible: true }).first().click({ force: true })
      await shoot('dialog-settings', '全局设置弹窗')
      const items = await page.locator('[data-shortcut-modal="settings"] nav button').allInnerTexts()
      index.push({ name: 'settings-sections', sections: items })
      for (const [i, label] of items.entries()) await attempt('settings-' + label, async () => {
        await page.locator('[data-shortcut-modal="settings"] nav button').nth(i).click({ force: true })
        await shoot('settings-' + String(i + 1).padStart(2, '0') + '-' + slug(label), '全局设置 › ' + label.replace(/\s+/g, ' '))
      })
      await page.keyboard.press('Escape')
    })
    await attempt('more-menu', async () => {
      await page.getByRole('button', { name: /^更多/ }).filter({ visible: true }).first().click({ force: true })
      await shoot('menu-more', '回合操作条「更多 ▾」菜单')
      await page.keyboard.press('Escape')
    })
    await attempt('card-mode', async () => {
      await page.getByRole('tab', { name: '卡片', exact: true }).first().click({ force: true })
      await shoot('mode-card', '卡片模式（左栏）')
      await page.getByRole('button', { name: /新建卡片工作台对话/ }).first().click({ force: true })
      await shoot('card-workbench-start', '卡片模式 › 新建工作台对话（任务入口）')
      await page.getByRole('tab', { name: '游玩', exact: true }).first().click({ force: true })
    })
  })

  await step('界面巡览：窄屏', async () => {
    for (const [w, h, name] of [[390, 844, 'phone'], [820, 1180, 'tablet'], [1024, 768, 'desktop-min']]) {
      await attempt('viewport-' + name, async () => {
        await page.setViewportSize({ width: w, height: h })
        await shoot(`${name}-main`, `${name} ${w}×${h} 主界面`, { wait: 1500 })
        for (const toggle of [/^(Open|Expand) sidebar$/, /侧栏|sidebar/i]) {
          const button = page.getByRole('button', { name: toggle }).filter({ visible: true }).first()
          if (await button.isVisible().catch(() => false)) { await button.click({ force: true }); await shoot(`${name}-sidebar`, `${name} 左栏抽屉`); await page.keyboard.press('Escape'); break }
        }
        await openStart()
        await shoot(`${name}-start`, `${name} 右栏「＋」`)
      })
    }
    await page.setViewportSize({ width: 1600, height: 1000 })
  })

  await writeFile(join(output, 'ui-tour.json'), JSON.stringify(index, null, 2))
}
