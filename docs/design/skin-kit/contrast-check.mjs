// 用法: node contrast-check.mjs <demo 地址或 file://路径> [--min 4.5]
// 对每个皮肤(明/暗)切换后,检查页面上所有可见文字的对比度;壁纸示意层按最坏处(最亮/最暗)再算一次。
// demo 需暴露 window.__dskSet({fam,mode,wp,protect}) 用来切换(见 README)。没有就只检查当前状态。
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const url = process.argv[2], min = Number(process.argv[process.argv.indexOf('--min') + 1]) || 4.5;
if (!url) { console.error('缺少地址'); process.exit(2); }
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } });
await p.goto(url);
const fams = await p.evaluate(() => (window.DshSkinKit?.FAMILIES || []).map(f => ({ id: f.id, L: !!f.L, D: !!f.D })));
const probe = () => p.evaluate((min) => {
  const parse = s => { const m = s.match(/[\d.]+(?:e-?\d+)?/g)?.map(Number); if (!m) return null; if (s.startsWith('color(')) return [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1]; return [m[0], m[1], m[2], m[3] ?? 1]; };
  const L = c => { const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const over = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3]));
  const bgOf = el => { const stack = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) { stack.push(c); if (c[3] >= 1) break; } } let base = [255, 255, 255]; for (let i = stack.length - 1; i >= 0; i--) base = over(stack[i], base); return base; };
  const out = [], seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) {
    const t = n.textContent.trim(); if (!t) continue; const el = n.parentElement; if (!el || seen.has(el)) continue; seen.add(el);
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
    const fg0 = parse(cs.color); if (!fg0) continue; const bg = bgOf(el), fg = over(fg0, bg);
    const a = L(fg), c = L(bg), ratio = (Math.max(a, c) + .05) / (Math.min(a, c) + .05);
    const large = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && +cs.fontWeight >= 700);
    if (ratio < (large ? 3 : min)) out.push({ text: t.slice(0, 24), ratio: +ratio.toFixed(2), cls: (el.className || el.tagName).toString().slice(0, 40) });
  }
  return out;
}, min);
const fails = [];
const states = fams.length ? fams.flatMap(f => [f.L && 'light', f.D && 'dark'].filter(Boolean).map(mode => ({ fam: f.id, mode }))) : [{}];
for (const s of states) {
  for (const protect of [false, true]) {
    if (fams.length) await p.evaluate(s => window.__dskSet?.(s), { ...s, protect, wp: 'none' });
    const r = await probe();
    if (r.length) fails.push({ ...s, protect, n: r.length, worst: r.sort((a, b) => a.ratio - b.ratio).slice(0, 4) });
  }
}
console.log(JSON.stringify({ checked: states.length * (fams.length ? 2 : 1), failing: fails.length, fails }, null, 1));
await b.close();
