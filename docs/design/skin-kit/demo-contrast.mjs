// 用法: node demo-contrast.mjs <demo/index.html 的 file:// 或 http 地址> [desktop|phone] [--only famId]
// 逐个皮肤(明/暗)×(原版/改后)×(17 个右栏标签 + 全部弹窗),检查所有可见文字对比度(正文 4.5,大字 3)。
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const url = process.argv[2], dev = process.argv[3] === 'phone' ? 'phone' : 'desktop';
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;
const b = await chromium.launch();
const p = await b.newPage({ viewport: dev === 'phone' ? { width: 390, height: 844 } : { width: 1280, height: 800 }, hasTouch: dev === 'phone', isMobile: dev === 'phone' });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(url); if (process.argv.includes('--inject')) await p.addScriptTag({ path: process.argv[process.argv.indexOf('--inject') + 1] }); await p.waitForFunction(() => window.demoCtx && window.DEMO_SKINS);
const meta = await p.evaluate(() => ({ tabs: Object.keys(DemoTabs.reg.tabs), modals: Object.keys(DemoTabs.reg.modals),
  fams: [...new Set(DEMO_SKINS.map(t => t.schemeFamily || t.id.replace(/-dark$/, '')))].concat('paper') }));
const probeSrc = () => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); cv.canvas.width = cv.canvas.height = 1;
  const memo = new Map();
  const rgba = s => { if (memo.has(s)) return memo.get(s); cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; const r = [d[0], d[1], d[2], d[3] / 255]; memo.set(s, r); return r; };
  const L = c => { const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const over = (f, bg) => [0, 1, 2].map(i => f[i] * f[3] + bg[i] * (1 - f[3]));
  const bgOf = el => { const st = []; for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); const c = rgba(cs.backgroundColor); if (c[3] > 0) { st.push(c); if (c[3] >= 1) break; } if (cs.backgroundImage !== 'none' && e === document.body) st.push([128, 128, 128, 1]); } let base = rgba(getComputedStyle(document.documentElement).backgroundColor); base = base[3] ? base.slice(0, 3) : [255, 255, 255]; for (let i = st.length - 1; i >= 0; i--) base = over(st[i], base); return base; };
  const out = [], seen = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.textContent.trim(); if (!t) continue; const el = n.parentElement; if (!el || seen.has(el) || el.closest('script,style,[disabled],[aria-hidden=true]')) continue; seen.add(el);
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.bottom < 0 || r.right < 0) continue;
    let o = 1; for (let e = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity; if (o < .05) continue;
    if ((() => { for (let e = el; e; e = e.parentElement) { if (getComputedStyle(e).backgroundImage !== 'none' && e !== document.body && e !== document.documentElement) return true; } return false; })()) continue; const bg = bgOf(el), fg = over(rgba(cs.color), bg); const a = L(fg), c = L(bg);
    const ratio = (Math.max(a, c) + .05) / (Math.min(a, c) + .05); const fs = parseFloat(cs.fontSize), large = fs >= 24 || (fs >= 18.66 && +cs.fontWeight >= 700);
    if (ratio < (large ? 3 : 4.5)) out.push([t.slice(0, 22) + ' ‹' + el.outerHTML.slice(0, 90).replace(/\s+/g, ' ') + '›', +ratio.toFixed(2), (el.className && el.className.baseVal === undefined ? el.className : el.tagName).toString().split(' ').slice(0, 2).join('.')]);
  }
  return out;
};
const applySkin = ({ fam, scheme, after }) => p.evaluate(({ fam, scheme, after, probe }) => {
  const root = document.documentElement;
  (window.__applied || []).forEach(k => root.style.removeProperty(k)); window.__applied = [];
  root.setAttribute('data-dsh-color-scheme', scheme); document.body.toggleAttribute('data-ds-dark-theme', scheme === 'dark'); document.body.classList.toggle('demo-after', after);
  let tok = null; const t = DEMO_SKINS.find(x => (x.schemeFamily || x.id.replace(/-dark$/, '')) === fam && x.colorScheme === scheme); tok = t && t.tokens;
  if (tok) { for (const [k, v] of Object.entries(tok)) { root.style.setProperty(k, v); window.__applied.push(k); } const a = tok['--dsw-alias-brand-primary']; root.style.setProperty('--dsh-tavern-accent', a); root.style.setProperty('--dsh-tavern-accent-active', a); root.style.setProperty('--dsh-tavern-on-accent', scheme === 'dark' ? '#1a1a1a' : '#fff'); window.__applied.push('--dsh-tavern-accent', '--dsh-tavern-accent-active', '--dsh-tavern-on-accent'); }
  return !!tok; }, { fam, scheme, after });
const res = {}; let checked = 0;
for (const fam of meta.fams.filter(f => !only || f === only)) for (const scheme of ['light', 'dark']) {
  const has = await applySkin({ fam, scheme, after: false }); if (!has && fam !== 'paper') continue;
  for (const after of [false, true]) {
    await applySkin({ fam, scheme, after }); await p.evaluate(() => demoCtx.rerender && demoCtx.rerender());
    const places = [...meta.tabs.map(t => ['tab', t]), ...meta.modals.map(m => ['modal', m]), ['chat', 'chat']];
    for (const [kind, id] of places) {
      await p.evaluate(([k, id]) => { document.querySelectorAll('.dsh-tavern-modal,[role=dialog],.demo-menu').forEach(e => e.remove()); if (k === 'tab') demoCtx.openTab(id); else if (k === 'modal') { try { demoCtx.openModal(id); } catch (e) {} } }, [kind, id]);
      await p.waitForTimeout(30);
      const r = await p.evaluate(probeSrc);
      checked++;
      for (const [text, ratio, cls] of r) { const key = `${after ? '改后' : '原版'}|${cls}`; (res[key] ||= { n: 0, worst: 99, skins: new Set(), places: new Set(), sample: '' }); const e = res[key]; e.n++; if (ratio < e.worst) { e.worst = ratio; e.sample = text + ' @ ' + fam + '/' + scheme; } e.skins.add(fam + '/' + scheme); e.places.add(id); }
    }
  }
}
const rows = Object.entries(res).map(([k, v]) => ({ k, n: v.n, worst: v.worst, skins: [...v.skins], places: [...v.places], sample: v.sample })).sort((a, b) => b.skins.length - a.skins.length || a.worst - b.worst);
console.log(JSON.stringify({ device: dev, checked, uniqueFailures: rows.length, pageErrors: [...new Set(errs)].slice(0, 5), top: rows.slice(0, 70).map(r => `${r.k} 最差=${r.worst} 皮肤数=${r.skins.length} 页面数=${r.places.length} 例:${r.sample} 页:${r.places.slice(0, 3).join(',')}`) }, null, 1));
await b.close();
