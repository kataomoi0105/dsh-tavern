import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'

// Parked (scrolled-away) message-card iframes are capped; the newest stay, and a card that is in use is kept.
function setup(max) {
  const dom = new JSDOM('<div id="home"></div>', { runScripts: 'outside-only' })
  const win = dom.window
  win.Element.prototype.moveBefore = function (node, before) { this.insertBefore(node, before) }
  win.bindTavernFontZoom = () => () => {}
  win.__dshTavernMaxParkedFrames = max
  for (const name of ['session-resource-retention', 'card-overlay-guard', 'retained-message-frames']) {
    win.eval(readFileSync(new URL('../tavern-plugin/src/client/modules/' + name + '.js', import.meta.url), 'utf8'))
  }
  const retention = win.createTavernSessionRetention({ window: win })
  retention.select('S')
  const closed = []
  const frames = win.createRetainedTavernFrames({ window: win, retention, createLifecycle: props => ({
    snapshot: () => ({ height: 50, visibleDocument: { token: 't' + props.turn, html: '<body></body>', trustedCardMode: true, ref() {} } }),
    start: () => () => closed.push(props.turn),
    update() {},
  }) })
  // jsdom reloads an iframe that is moved; a browser's moveBefore keeps its document. Give each frame a document of its own.
  function withDocument(frame, html) {
    const doc = new JSDOM('<!doctype html><body>' + (html || '') + '</body>').window.document
    Object.defineProperty(frame, 'contentDocument', { configurable: true, get: () => doc })
    return doc
  }
  const home = win.document.querySelector('#home')
  const props = turn => ({ sessionId: 'S', turn, partIndex: 0 })
  // Mounts a floor and scrolls it away; returns its iframe.
  function floor(turn, prepare) {
    const slot = win.document.createElement('div'); home.appendChild(slot)
    const lease = frames.mount(props(turn), slot)
    const frame = slot.querySelector('iframe')
    if (prepare) prepare(frame)
    lease.detach()
    return frame
  }
  return { win, frames, retention, closed, floor, withDocument, done() { frames.clear(); retention.clear(); win.close() } }
}

test('parked card iframes past the cap are released oldest first', () => {
  const t = setup(2)
  try {
    const list = [1, 2, 3, 4, 5].map(turn => t.floor(turn))
    assert.deepEqual(list.map(frame => frame.isConnected), [false, false, false, true, true])
    assert.deepEqual(t.closed, [1, 2, 3])
  } finally { t.done() }
})

test('a card with typed input, a started form, a popup, a playing medium or an unreadable sandbox is kept', () => {
  const t = setup(1)
  try {
    const typed = t.floor(1, frame => { const d = t.withDocument(frame, '<input id="x">'); d.querySelector('#x').value = 'half typed' })
    const focused = t.floor(2, frame => { const d = t.withDocument(frame, '<textarea id="y"></textarea>'); d.querySelector('#y').focus() })
    const wizard = t.floor(3, frame => { const d = t.withDocument(frame, '<button>next</button>'); frame.dispatchEvent(new t.win.Event('load')); d.querySelector('button').dispatchEvent(new d.defaultView.Event('click', { bubbles: true })) })
    const playing = t.floor(9, frame => { const d = t.withDocument(frame, '<video></video>'); const v = d.querySelector('video'); Object.defineProperty(v, 'paused', { value: false }); Object.defineProperty(v, 'ended', { value: false }) })
    const sandboxed = t.floor(4, frame => Object.defineProperty(frame, 'contentDocument', { get: () => null }))
    const popup = t.floor(5, frame => {
      frame.__dshCardFrameId = 77
      const node = t.win.document.createElement('div'); t.win.document.body.appendChild(node)
      t.win.__dshTavernCardFrames = { next: 77, sessions: new Map(), popups: new Map([[77, new Set([node])]]) }
    })
    const plain = [6, 7, 8].map(turn => t.floor(turn, frame => t.withDocument(frame, '<p>plain</p>')))
    for (const [name, frame] of Object.entries({ typed, focused, wizard, playing, sandboxed, popup })) assert.equal(frame.isConnected, true, name)
    assert.equal(plain[0].isConnected, false, 'unused old cards are released')
    assert.equal(plain[2].isConnected, true, 'the newest parked card stays')
  } finally { t.done() }
})

test('a status panel is never trimmed, and a released floor mounts a fresh frame again', () => {
  const t = setup(1)
  try {
    const slot = t.win.document.createElement('div'); t.win.document.querySelector('#home').appendChild(slot)
    const panel = t.frames.mount({ sessionId: 'S', persistent: true, panelId: 'status', partIndex: 0 }, slot)
    const panelFrame = slot.querySelector('iframe')
    panel.detach()
    const old = [1, 2, 3].map(turn => t.floor(turn))
    assert.equal(panelFrame.isConnected, true)
    assert.equal(old[0].isConnected, false)
    assert.equal(t.frames.has({ sessionId: 'S', turn: 1, partIndex: 0 }), false)
    const again = t.win.document.createElement('div'); t.win.document.querySelector('#home').appendChild(again)
    t.frames.mount({ sessionId: 'S', turn: 1, partIndex: 0 }, again)
    assert.equal(again.querySelectorAll('iframe').length, 1)
  } finally { t.done() }
})
