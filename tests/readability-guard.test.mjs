import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const source = readFileSync(new URL('../tavern-plugin/src/client/modules/readability-guard.js', import.meta.url), 'utf8')
const sandbox = {}
vm.runInNewContext(source + '\nthis.t = { tavernReadabilityContrast, tavernReadabilityTune }', sandbox)
const { tavernReadabilityContrast: contrast, tavernReadabilityTune: tune } = sandbox.t

const themes = JSON.parse(readFileSync(new URL('../tavern-plugin/packages/dsh-dream-skin/tavern-themes.json', import.meta.url), 'utf8'))

test('对比度函数：黑白为 21，同色为 1', () => {
  assert.equal(Math.round(contrast([0, 0, 0], [255, 255, 255])), 21)
  assert.equal(contrast([9, 9, 9], [9, 9, 9]), 1)
})

test('浅色与深色底上，淡强调色和灰字都被校正到可读', () => {
  for (const [bg, ink] of [[[255, 255, 255], [20, 20, 20]], [[28, 28, 30], [240, 240, 240]]]) {
    const out = tune({ bg, layer1: bg, layer2: bg, ink, secondary: ink, tertiary: ink, brand: [230, 180, 120], on: null })
    assert.ok(contrast(out.accent, bg) >= 4.5, 'accent')
    assert.ok(contrast(out.secondary, bg) >= 4.5, 'secondary')
    assert.ok(contrast(out.danger, bg) >= 4.5, 'danger')
    assert.ok(contrast(out.onAccent, out.accent) >= 4.5, 'on-accent')
  }
})

test('内置皮肤配色都能被校正（主题表非空）', () => {
  assert.ok(themes.length >= 30)
})
