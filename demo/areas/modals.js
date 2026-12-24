// DemoXfer: believable import/export dialogs (sandbox refuses downloads -> show JSON + copy; import reads a real local file in memory).
(function () {
  const h = window.DemoTabs.h;
  const css = '.dx-code{margin:0;max-height:min(46vh,320px);overflow:auto;padding:12px;border:1px solid var(--dsw-alias-border-l2,rgba(0,0,0,.15));border-radius:10px;background:var(--dsw-specific-input-major,rgba(127,127,127,.1));color:inherit;font:12px/1.5 ui-monospace,Menlo,Consolas,monospace;white-space:pre;tab-size:2;-webkit-user-select:text;user-select:text}'
    + '.dx-file{display:flex;gap:8px;align-items:center;margin:0 0 10px;font-size:13px;flex-wrap:wrap}.dx-file b{font-weight:600;word-break:break-all}.dx-file small{opacity:.65}'
    + '.dx-pick{display:block;width:100%;box-sizing:border-box;padding:16px;border:1.5px dashed var(--dsw-alias-border-l1,rgba(127,127,127,.5));border-radius:12px;background:transparent;color:inherit;font-size:14px;min-height:44px}'
    + '.dx-err{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:13px;background:rgba(200,50,50,.14);color:inherit;border:1px solid rgba(200,50,50,.5)}'
    + '.dx-ok{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:13px;background:rgba(40,160,90,.14);color:inherit;border:1px solid rgba(40,160,90,.5)}'
    + '.dx-hint{margin:0 0 10px;font-size:12px;opacity:.7}.dx-btn{min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.5));background:transparent;color:inherit;cursor:pointer;font-size:14px}.dx-btn.primary{background:var(--dsh-tavern-accent,#c4613d);color:#fff;border-color:transparent}.dx-md-f{flex-wrap:wrap}';
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  const btn = (l, fn, cls) => h('button', 'dx-btn' + (cls ? ' ' + cls : ''), { type: 'button', onclick: fn }, l);
  async function copy(text, ctx) {
    try { await navigator.clipboard.writeText(text); ctx.toast('已复制到剪贴板'); return true; } catch (e) { /* fall through */ }
    try { const t = h('textarea', '', { style: { position: 'fixed', opacity: 0, left: '-999px' } }); t.value = text; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); if (ok) { ctx.toast('已复制到剪贴板'); return true; } } catch (e) { /* ignore */ }
    ctx.toast('浏览器不允许自动复制,请在框内全选后手动复制'); return false;
  }
  const api = {
    copy,
    exportDialog(ctx, o) {
      const text = typeof o.obj === 'string' ? o.obj : JSON.stringify(o.obj, null, 2);
      const pre = h('pre', 'dx-code', { tabindex: 0, 'aria-label': '导出内容' }, text);
      const m = ctx.modal({ title: o.title || '导出', size: 'md', body: (el) => {
        el.append(h('div', 'dx-file', null, h('span', '', null, '文件名'), h('b', '', null, o.filename), h('small', '', null, (new Blob([text]).size / 1024).toFixed(1) + ' KB')),
          h('p', 'dx-hint', null, '演示页面不能直接下载文件,复制下面的内容保存为上面的文件名即可。'), pre);
      }, footer: (f) => { f.classList.add('dx-md-f'); f.append(btn('全选', () => { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }), btn('复制', (e) => copy(text, ctx).then((ok) => { if (ok) e.target.textContent = '已复制'; })), btn('关闭', () => m.close(), 'primary')); } });
      return m;
    },
    // o: {title, hint, accept, sampleName, sample:()=>obj, onData:(obj, fileName)=>string message (throw Error to reject)}
    importDialog(ctx, o) {
      let note = null; const msg = h('div', '');
      const show = (ok, t) => { msg.textContent = ''; msg.append(h('div', ok ? 'dx-ok' : 'dx-err', { role: ok ? 'status' : 'alert' }, t)); };
      const handle = (text, name) => {
        let obj; try { obj = JSON.parse(text); } catch (e) { show(false, '不是有效的 JSON 文件:' + e.message); return; }
        try { const r = o.onData(obj, name); show(true, r || '已导入'); ctx.toast(r || '已导入'); ctx.rerender(); setTimeout(() => { try { m.close(); } catch (e) { /* closed */ } }, 900); } catch (e) { show(false, '导入失败:' + e.message); }
      };
      const input = h('input', 'dx-pick', { type: 'file', accept: o.accept || '.json,application/json', 'aria-label': '选择文件', onchange: () => { const f = input.files && input.files[0]; if (!f) return; const r = new FileReader(); r.onerror = () => show(false, '读取文件失败'); r.onload = () => handle(String(r.result), f.name); r.readAsText(f); } });
      const m = ctx.modal({ title: o.title || '导入', size: 'sm', body: (el) => { el.append(o.hint ? h('p', 'dx-hint', null, o.hint) : null, input, msg); }, footer: (f) => { f.classList.add('dx-md-f'); f.append(btn('取消', () => m.close()), btn('用示例文件', () => handle(JSON.stringify(o.sample(), null, 2), o.sampleName || '示例.json'), 'primary')); } });
      return m;
    }
  };
  window.DemoXfer = api;

  // ---- domain helpers (cards / sessions) ----
  const X = window.DemoXfer;
  X.cardJson = (c) => ({ spec: 'dsh_card_v1', name: c.name, description: c.desc || '', personality: c.personality || '', scenario: c.scenario || '', first_mes: c.greeting || '', alternate_greetings: c.alt || [], tags: c.tags || [], creator: c.creator || '' });
  X.exportCard = (ctx, c) => X.exportDialog(ctx, { title: '导出人物卡 · ' + c.name, filename: c.name + '.json', obj: X.cardJson(c) });
  X.importCard = (ctx) => X.importDialog(ctx, { title: '导入人物卡', hint: '选择 .json 人物卡文件(演示里只读取 JSON)', sampleName: '示例人物卡.json',
    sample: () => ({ spec: 'dsh_card_v1', name: '示例:灯塔看守人', description: '守着孤岛灯塔的老人,总在等一艘不会回来的船。', personality: '寡言、固执、藏着温柔', scenario: '暴风雨前夜,你敲响了灯塔的门。', first_mes: '“这种天气,你不该在外面。”', tags: ['示例', '悬疑'], creator: 'demo' }),
    onData(o, fn) {
      const d = o.data && typeof o.data === 'object' ? o.data : o;
      const name = d.name || d.char_name; if (!name || typeof name !== 'string') throw new Error('缺少 name 字段,看起来不是人物卡');
      const c = { id: 'c' + Date.now(), name, tags: Array.isArray(d.tags) ? d.tags.map(String) : [], creator: d.creator || '导入', sessions: 0, cover: 'linear-gradient(135deg,#4a6b5d,#b7cdb2)', desc: d.description || d.desc || '', personality: d.personality || '', scenario: d.scenario || '', greeting: d.first_mes || d.greeting || '', alt: d.alternate_greetings || [], worldbooks: [], hasScript: false };
      ctx.data.cards.push(c); return '已导入人物卡「' + name + '」';
    } });
  X.saveJson = (ctx, s) => { const c = ctx.data.cards.find((x) => x.id === s.cardId) || {}; return { format: 'dshsave', version: 1, card: c.name || '', name: s.name, turns: s.turns, time: s.time, messages: (ctx.data.messages || []).slice(0, Math.max(2, Math.min(s.turns, 6))).map((m) => ({ role: m.role, text: m.text })) }; };
  X.exportSave = (ctx, s) => X.exportDialog(ctx, { title: '导出存档 · ' + s.name, filename: s.name + '.dshsave', obj: X.saveJson(ctx, s) });
  X.importSave = (ctx) => X.importDialog(ctx, { title: '导入存档', hint: '选择 .dshsave / .json 存档文件', accept: '.dshsave,.json,application/json', sampleName: '示例存档.dshsave',
    sample: () => X.saveJson(ctx, ctx.data.sessions[0] || { name: '示例存档', turns: 3, time: '今天', cardId: 'c1' }),
    onData(o) {
      if (!o || typeof o !== 'object' || !('messages' in o || 'turns' in o)) throw new Error('缺少 messages / turns,看起来不是存档');
      const c = ctx.data.cards.find((x) => x.name === o.card) || ctx.data.cards[0]; if (!c) throw new Error('还没有人物卡可以挂靠');
      ctx.data.sessions.push({ id: 's' + Date.now(), cardId: c.id, name: (o.name || '导入的存档') + ' (导入)', turns: o.turns || (o.messages || []).length, time: '刚刚', star: false });
      c.sessions = (c.sessions || 0) + 1; return '已导入存档,挂在「' + c.name + '」下';
    } });
})();

// Modals: card-picker, opening-setup, history-manager, update-check, error-center.
// Also exports window.DemoKit (small control kit) used by settings.js (load modals.js first).
(function () {
  const D = window.DemoTabs, h = D.h;

  /* ---------------- shared kit ---------------- */
  const ap = (el, ...k) => el.append(...k.flat(9).filter((x) => x != null && x !== false));
  const svgI = (d, s) => h('span', 'dm-ico', { html: '<svg width="' + (s || 16) + '" height="' + (s || 16) + '" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>' });
  const ICON = {
    search: 'M7 12.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM11 11l3.5 3.5',
    more: 'M3 8h.01M8 8h.01M13 8h.01', left: 'M10 3.5L5.5 8 10 12.5', right: 'M6 3.5L10.5 8 6 12.5',
    close: 'M3.5 3.5l9 9M12.5 3.5l-9 9', plus: 'M8 3v10M3 8h10', star: 'M8 1.8l1.9 4 4.3.5-3.2 3 .9 4.3L8 11.4 4.1 13.6 5 9.3 1.8 6.3l4.3-.5z',
    sort: 'M5 3v10M2.5 10.5L5 13l2.5-2.5M11 13V3M8.5 5.5L11 3l2.5 2.5', filter: 'M2 3.5h12L9.5 9v4l-3 1.5V9z', down: 'M4 6l4 4 4-4',
    check: 'M3.5 8.5l3 3 6-7', upload: 'M8 11V2.5M4.5 6L8 2.5 11.5 6M2.5 13.5h11', trash: 'M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.6 9h5.8l.6-9',
  };
  const ico = (n, s) => svgI(ICON[n], s);

  function sw(on, fn, label) {
    const b = h('button', 'dm-sw', { type: 'button', role: 'switch', 'aria-checked': String(!!on), 'aria-label': label || '' });
    b.addEventListener('click', () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(v)); fn && fn(v); });
    return b;
  }
  function sel(options, value, fn, label) {
    const s = h('select', 'dm-sel', { 'aria-label': label || '' });
    for (const o of options) { const [v, l] = Array.isArray(o) ? o : [o.value, o.label]; s.append(h('option', '', { value: v }, l)); }
    s.value = value; s.addEventListener('change', () => fn && fn(s.value)); return s;
  }
  function seg(options, value, fn, label) {
    const w = h('div', 'dm-seg', { role: 'radiogroup', 'aria-label': label || '' });
    const draw = (v) => { w.textContent = ''; for (const o of options) { const [ov, ol] = Array.isArray(o) ? o : [o.value, o.label]; w.append(h('button', 'dm-seg-b', { type: 'button', role: 'radio', 'aria-checked': String(ov === v), onclick: () => { draw(ov); fn && fn(ov); } }, ol)); } };
    draw(value); return w;
  }
  function inp(value, fn, o) {
    o = o || {};
    const i = h('input', 'dm-inp', { type: o.type || 'text', value: value == null ? '' : value, placeholder: o.placeholder || '', maxlength: o.max, min: o.min, 'aria-label': o.label || '' });
    if (o.unit) { const w = h('span', 'dm-inpw', null, i, h('span', 'dm-unit', null, o.unit)); i.addEventListener('change', () => fn && fn(o.type === 'number' ? Number(i.value) : i.value)); return w; }
    i.addEventListener('change', () => fn && fn(o.type === 'number' ? Number(i.value) : i.value)); return i;
  }
  function btn(label, fn, cls) { return h('button', 'dsh-tavern-btn ' + (cls || ''), { type: 'button', onclick: fn }, label); }
  function help(text) {
    if (!text) return null;
    const b = h('button', 'dm-help', { type: 'button', 'aria-label': '说明', 'aria-expanded': 'false' }, '?');
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const row = b.closest('.dsh-tavern-settings-row,.dm-row') || b.parentElement;
      let t = row.parentElement.querySelector(':scope > .dm-helptext[data-for="' + (row.dataset.k || '') + '"]');
      if (t) { t.remove(); b.setAttribute('aria-expanded', 'false'); return; }
      t = h('div', 'dm-helptext', { 'data-for': row.dataset.k || '' }, text); row.after(t); b.setAttribute('aria-expanded', 'true');
    });
    return b;
  }
  let rowSeq = 0;
  function row(title, helpText, control, note) {
    return h('div', 'dsh-tavern-settings-row dm-row', { 'data-k': 'r' + (++rowSeq) },
      h('span', 'dsh-tavern-settings-copy', null, h('span', 'dsh-tavern-settings-title', null, title, help(helpText))),
      h('span', 'dsh-tavern-settings-control', null, note ? h('span', 'dsh-tavern-settings-note', { role: 'status' }, note) : null, control));
  }
  function menu(anchor, items, ctx) {
    // items: [{label, onClick, danger}] -> popover (desktop) / action sheet (phone, after)
    document.querySelectorAll('.dm-menu-ov').forEach((e) => e.remove());
    const ov = h('div', 'dm-menu-ov', { onclick: (e) => { if (e.target === ov) ov.remove(); } });
    const m = h('div', 'dm-menu', { role: 'menu' });
    for (const it of items) {
      if (!it) continue;
      m.append(h('button', 'dm-menu-i' + (it.danger ? ' danger' : ''), { type: 'button', role: 'menuitem', onclick: () => { ov.remove(); it.onClick && it.onClick(); } }, it.label));
    }
    ov.append(m); document.body.append(ov);
    const r = anchor.getBoundingClientRect();
    if (window.innerWidth >= 600 || !(ctx && ctx.isAfter())) {
      m.style.position = 'fixed'; m.style.top = Math.min(r.bottom + 4, window.innerHeight - m.offsetHeight - 8) + 'px';
      m.style.left = Math.max(8, Math.min(r.right - m.offsetWidth, window.innerWidth - m.offsetWidth - 8)) + 'px';
    } else ov.classList.add('sheet');
    const esc = (e) => { if (e.key === 'Escape') { ov.remove(); document.removeEventListener('keydown', esc); } };
    document.addEventListener('keydown', esc);
    return ov;
  }
  window.DemoKit = { ico, sw, sel, seg, inp, btn, help, row, menu, ICON };

  /* ---------------- css ---------------- */
  D.css(`
.dm-ico{display:inline-flex;vertical-align:middle;flex:none}
.dm-sw{position:relative;flex:none;width:42px;height:24px;border:0;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.25));box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l2,rgba(128,128,128,.4));cursor:pointer;padding:0;transition:background .18s}
.dm-sw::after{content:'';position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:var(--dsw-alias-label-secondary,#888);transition:transform .18s,background .18s}
.dm-sw[aria-checked=true]{background:var(--dsh-tavern-accent-active,var(--dsh-tavern-accent,#cc785c))}.dm-sw[aria-checked=true]::after{transform:translateX(18px);background:#fff}
.dm-sw:focus-visible,.dm-sel:focus-visible,.dm-inp:focus-visible,.dm-seg-b:focus-visible,.dm-help:focus-visible{outline:2px solid var(--dsh-tavern-accent,#cc785c);outline-offset:2px}
.dm-sel,.dm-inp{font:inherit;font-size:13px!important;color:var(--dsw-alias-label-primary,inherit);background:var(--dsw-specific-input-major,transparent);border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.4));border-radius:8px;padding:6px 10px;min-width:0;max-width:100%}
.dm-sel{padding-right:6px}.dm-inpw{display:inline-flex;align-items:center;gap:6px}.dm-unit{font-size:12px;color:var(--dsw-alias-label-secondary,#888)}
.dm-inp[type=number]{width:84px}
.dm-seg{display:inline-flex;border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.4));border-radius:9px;overflow:hidden;max-width:100%}
.dm-seg-b{flex:none;font:inherit;font-size:13px;border:0;background:transparent;color:var(--dsw-alias-label-secondary,inherit);padding:6px 12px;cursor:pointer;white-space:nowrap}
.dm-seg-b[aria-checked=true]{background:var(--dsh-tavern-accent,#cc785c);color:var(--dsh-tavern-on-accent,#fff)}
.dm-help{flex:none;width:18px;height:18px;margin-left:6px;border-radius:50%;border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.5));background:transparent;color:var(--dsw-alias-label-secondary,#888);font-size:11px;line-height:1;cursor:pointer;padding:0;vertical-align:middle}
.dm-helptext{margin:-2px 20px 8px;padding:8px 12px;border-radius:8px;background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.12));color:var(--dsw-alias-label-secondary,inherit);font-size:12px;line-height:1.6}
.dm-row .dsh-tavern-settings-control{display:inline-flex;align-items:center;gap:8px;flex:none;max-width:60%;flex-wrap:wrap;justify-content:flex-end}
.dm-row{cursor:default}
.dm-menu-ov{position:fixed;inset:0;z-index:9800}
.dm-menu{min-width:160px;background:var(--dsw-alias-bg-layer-3,var(--dsh-ui-surface,#fff));color:var(--dsw-alias-label-primary,#222);border:1px solid var(--dsw-alias-border-l2,rgba(0,0,0,.15));border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,.25);padding:4px;display:flex;flex-direction:column}
.dm-menu-i{font:inherit;font-size:13px;text-align:left;border:0;background:transparent;color:inherit;padding:8px 12px;border-radius:7px;cursor:pointer;min-height:34px}
.dm-menu-i:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.15))}.dm-menu-i.danger{color:#d0544a}
.dm-pgbar{height:6px;border-radius:99px;background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.2));overflow:hidden}
.dm-pgbar>i{display:block;height:100%;width:100%;transform-origin:left;background:var(--dsh-tavern-accent,#cc785c);transform:scaleX(0)}
.demo-real{--x:0}
.demo-real.dsh-tavern-card-picker,.demo-real.dsh-tavern-history-manager{width:auto!important;max-width:none!important;max-height:none!important;height:auto;box-shadow:none;border:0;background:transparent;padding:0;position:static!important;display:flex!important;flex-direction:column!important;overflow:visible!important;inset:auto!important;transform:none!important}.demo-real.dsh-tavern-history-manager>*{width:auto!important;max-width:none!important;min-width:0}
.dm-tabs{display:flex;gap:6px;flex-wrap:wrap}
.dm-chip{flex:none;white-space:nowrap;font:inherit;font-size:13px;border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.4));background:transparent;color:inherit;border-radius:999px;padding:6px 12px;cursor:pointer;min-height:32px}
.dm-chip[aria-pressed=true]{background:var(--dsh-tavern-accent,#cc785c);border-color:transparent;color:var(--dsh-tavern-on-accent,#fff)}
.dm-cover{position:relative;overflow:hidden}
.dm-card-more{position:absolute;top:6px;right:6px;width:28px;height:28px;border-radius:8px;border:0;background:rgba(0,0,0,.45);color:#fff;cursor:pointer;display:grid;place-items:center;padding:0}
.dm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;padding:4px 0 12px}
.dm-tile{position:relative;display:flex;flex-direction:column;text-align:left;border:1px solid var(--dsh-ui-border,rgba(128,128,128,.3));border-radius:12px;overflow:hidden;background:var(--dsh-ui-surface,transparent);color:var(--dsh-ui-text,inherit);cursor:pointer;padding:0;font:inherit}
.dm-tile .cv{aspect-ratio:3/4;display:flex;align-items:flex-end;padding:10px;color:#fff;font-weight:700;font-size:15px;text-shadow:0 1px 4px rgba(0,0,0,.6)}
.dm-tile .nm{padding:8px 10px;font-size:13px;font-weight:600}.dm-tile .tg{padding:0 10px 10px;font-size:11px;color:var(--dsw-alias-label-secondary,#888);display:flex;gap:4px;flex-wrap:wrap}
.dm-tile .stbadge{position:absolute;top:6px;left:6px;color:#ffd35c;font-size:15px;text-shadow:0 1px 3px rgba(0,0,0,.6)}
.dm-dropping{outline:2px dashed var(--dsh-tavern-accent,#cc785c);outline-offset:-6px}
.dm-empty{padding:28px 8px;text-align:center;color:var(--dsw-alias-label-secondary,#888);font-size:13px}
.dm-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}
.dm-search{flex:1 1 160px;min-width:0;display:flex;align-items:center;gap:6px;border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.4));border-radius:9px;padding:0 10px;background:var(--dsw-specific-input-major,transparent)}
.dm-search input{flex:1;min-width:0;border:0;background:transparent;color:inherit;font:inherit;font-size:14px;padding:8px 0;outline:0}
.dm-search button{border:0;background:transparent;color:inherit;cursor:pointer;padding:2px}
.dm-opening-fields{display:flex;flex-direction:column;gap:14px;margin:12px 0}
.dm-pts{font-size:12px;color:var(--dsw-alias-label-secondary,#888)}
`);

  D.afterCss(`
/* ===== after: shared ===== */
body.demo-after .dm-sel,body.demo-after .dm-inp{min-height:36px;border-radius:10px}
body.demo-after .dm-chip{min-height:36px;padding:6px 14px}
body.demo-after .dm-menu-ov.sheet{background:rgba(0,0,0,.4);display:flex;align-items:flex-end}
body.demo-after .dm-menu-ov.sheet .dm-menu{width:100%;border-radius:18px 18px 0 0;padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));animation:dmUp .2s ease-out}
body.demo-after .dm-menu-ov.sheet .dm-menu-i{min-height:48px;font-size:16px;padding:12px 16px}
@keyframes dmUp{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
@media (pointer:coarse),(max-width:767px){body.demo-after .dm-sel,body.demo-after .dm-inp{font-size:16px!important}body.demo-after .dm-search input{font-size:16px}body.demo-after .dm-chip,body.demo-after .dm-seg-b{min-height:44px}body.demo-after .dm-sw{width:50px;height:30px}body.demo-after .dm-sw::after{width:24px;height:24px}body.demo-after .dm-sw[aria-checked=true]::after{transform:translateX(20px)}body.demo-after .dm-help{width:28px;height:28px;font-size:13px}}
body.demo-after .dm-tile,body.demo-after .dm-chip,body.demo-after .dsh-tavern-btn{transition:transform .12s}
body.demo-after .dm-tile:active,body.demo-after .dm-chip:active,body.demo-after .dsh-tavern-btn:active{transform:scale(.97)}
body.demo-after .dm-seg{border-radius:12px;background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.12));border:0;padding:3px}
body.demo-after .dm-seg-b{border-radius:9px;color:var(--dsw-alias-label-primary,inherit)}
body.demo-after .dm-seg-b[aria-checked=true]{background:var(--dsh-tavern-accent,#cc785c);color:var(--dsh-tavern-on-accent,#fff)}
`);

  /* ---------------- local data ---------------- */
  const EXTRA = [
    { id: 'x1', name: '终末列车', tags: ['末日', '悬疑'], sessions: 0, cover: 'linear-gradient(135deg,#2b2b2b,#b5534a)', greeting: '列车在隧道里停了下来。', alt: [], worldbooks: [] },
    { id: 'x2', name: '魔法学院的新生', tags: ['奇幻', '校园'], sessions: 2, cover: 'linear-gradient(135deg,#4b2e83,#e0a8d9)', greeting: '“新生请到礼堂集合!”钟声回荡。', alt: ['入学前夜,猫头鹰送来一封信。'], worldbooks: [] },
    { id: 'x3', name: '江湖夜雨', tags: ['武侠'], sessions: 0, cover: 'linear-gradient(135deg,#2d4a3e,#9cc5a1)', greeting: '客栈里只剩一盏灯。', alt: [], worldbooks: [] },
    { id: 'x4', name: '深海基地 Delta', tags: ['科幻', '恐怖'], sessions: 1, cover: 'linear-gradient(135deg,#06283d,#47b5ff)', greeting: '氧气警报每三十秒响一次。', alt: [], worldbooks: [] },
    { id: 'x5', name: '猫咖打烊之后', tags: ['日常', '治愈'], sessions: 0, cover: 'linear-gradient(135deg,#f6d365,#fda085)', greeting: '“欢迎回来。”', alt: [], worldbooks: [] },
    { id: 'x6', name: '王城的最后一夜', tags: ['奇幻', '群像'], sessions: 4, cover: 'linear-gradient(135deg,#3a1c71,#d76d77)', greeting: '号角响起,城门将闭。', alt: ['宴会厅里,烛火摇晃。'], worldbooks: [] },
  ];
  const SETUPS = {
    c2: { title: '出航前准备', intro: '', fields: [
      { type: 'name', key: 'callsign', label: '舰上称呼', default: '副舰长' },
      { type: 'choice', key: 'route', label: '航线', options: [{ value: 'safe', label: '稳妥航线', desc: '多绕两个星门,补给充足' }, { value: 'fast', label: '捷径', desc: '穿过尘暴区,节省六小时' }] },
      { type: 'group', label: '舰员配置', points: 6 },
      { type: 'slider', key: 'eng', label: '工程', min: 0, max: 6, default: 2 },
      { type: 'slider', key: 'tac', label: '战术', min: 0, max: 6, default: 2 },
      { type: 'toggle', key: 'hard', label: '困难模式' },
      { type: 'note', text: '跃迁后无法更改航线。' },
    ] },
  };
  function S(ctx) { return ctx.state.modals || (ctx.state.modals = { q: '', sort: 'auto', rev: false, cols: 0, filter: 'all', fav: new Set(['c1']), hidden: new Set(), names: {}, hq: '', hcard: 'all', hstat: 'all', hsel: new Set(), fold: new Set(), hs: null, multi: false, msel: new Set(), upd: 0, aboutEn: false, updSrc: 'auto' }); }
  const allCards = (ctx) => ctx.data.cards.concat(EXTRA).filter((c) => !S(ctx).hidden.has(c.id));
  const cardOf = (ctx, id) => ctx.data.cards.concat(EXTRA).find((c) => c.id === id);
  const cname = (ctx, c) => S(ctx).names[c.id] || c.name;
  const user = (ctx, t) => String(t).replace(/\{\{user\}\}/g, ctx.data.user.name);

  /* ---------------- card-picker ---------------- */
  D.registerModal({
    id: 'card-picker', title: '选择人物卡',
    open(ctx) {
      const st = S(ctx); let drop = false, mdl;
      const after = () => ctx.isAfter();
      function list() {
        let l = allCards(ctx).filter((c) => (!st.q || (cname(ctx, c) + c.tags.join('')).includes(st.q)) && (st.filter === 'all' || (st.filter === 'fav' ? st.fav.has(c.id) : st.filter === 'untagged' ? !c.tags.length : c.tags.includes(st.filter))));
        const by = { auto: (a, b) => (st.fav.has(b.id) - st.fav.has(a.id)) || (b.sessions - a.sessions), played: (a, b) => b.sessions - a.sessions, name: (a, b) => cname(ctx, a).localeCompare(cname(ctx, b), 'zh'), imported: (a, b) => String(b.id).localeCompare(String(a.id)) };
        l = l.slice().sort(by[st.sort]); return st.rev ? l.reverse() : l;
      }
      const tags = () => [...new Set(allCards(ctx).flatMap((c) => c.tags))];
      function dupCard(c) { const n = Object.assign({}, c, { id: 'c' + Date.now(), name: cname(ctx, c) + ' 副本', sessions: 0 }); ctx.data.cards.push(n); ctx.toast('已另存副本「' + n.name + '」'); fill(); }
      function coverCard(c) { const fi = h('input', '', { type: 'file', accept: 'image/*', style: { display: 'none' }, onchange: () => { const f = fi.files && fi.files[0]; fi.remove(); if (!f) return; const r = new FileReader(); r.onload = () => { c.cover = 'center/cover url(' + r.result + ')'; ctx.toast('已更新封面'); fill(); }; r.readAsDataURL(f); } }); document.body.append(fi); fi.click(); }
      function tagCard(c) {
        const tg = h('div', 'dsh-tavern-card-menu-tags', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } }), nin = h('input', 'dm-inp', { type: 'text', placeholder: '新建标签,回车添加', maxlength: 40, 'aria-label': '新建标签' });
        const draw = () => { tg.textContent = ''; tags().forEach((t) => tg.append(h('label', '', { style: { display: 'flex', gap: '8px', alignItems: 'center', minHeight: '32px' } }, h('input', '', { type: 'checkbox', checked: c.tags.includes(t), onchange: (e) => { c.tags = e.target.checked ? c.tags.concat(t) : c.tags.filter((x) => x !== t); fill(); } }), t))); };
        nin.addEventListener('keydown', (e) => { if (e.key === 'Enter' && nin.value.trim()) { c.tags = c.tags.concat(nin.value.trim().slice(0, 40)); nin.value = ''; draw(); fill(); } }); draw();
        const m = ctx.modal({ title: '标签', size: 'sm', body: (el) => el.append(tg, nin), footer: (f) => f.append(btn('关闭', () => m.close(), 'primary')) });
      }
      function cardMenu(e, c) {
        e.stopPropagation();
        menu(e.currentTarget, [
          { label: '导出', onClick: () => DemoXfer.exportCard(ctx, c) },
          { label: '另存副本', onClick: () => dupCard(c) },
          { label: '重命名', onClick: () => { const n = window.prompt('重命名', cname(ctx, c)); if (n) { st.names[c.id] = n; fill(); } } },
          { label: '上传封面…', onClick: () => coverCard(c) },
          { label: '标签 ›', onClick: () => tagCard(c) },
          { label: st.fav.has(c.id) ? '取消收藏' : '收藏', onClick: () => { st.fav.has(c.id) ? st.fav.delete(c.id) : st.fav.add(c.id); fill(); } },
          { label: '选择', onClick: () => { st.multi = true; st.msel.clear(); st.msel.add(c.id); fill(); } },
          { label: '删除', danger: true, onClick: async () => { if (await ctx.confirm('删除「' + cname(ctx, c) + '」?只删除人物卡,不影响存档。')) { st.hidden.add(c.id); fill(); } } },
        ], ctx);
      }
      function tap(c) { if (st.multi) { st.msel.has(c.id) ? st.msel.delete(c.id) : st.msel.add(c.id); fill(); } else pick(c); }
      function pick(c) { mdl.close(); ctx.openModal('opening-setup', c.id); }
      function urlImport() {
        const inp = h('input', 'dsh-tavern-input', { type: 'url', placeholder: 'https://…/角色卡', 'aria-label': '人物卡网址', style: { width: '100%', fontSize: '16px', padding: '10px', boxSizing: 'border-box' } });
        const msg = h('div', 'dx-hint', { style: { marginTop: '8px' } }, '');
        const m = ctx.modal({ title: '从网址导入卡', size: 'sm', body: (el) => el.append(inp, msg), footer: (f) => f.append(btn('取消', () => m.close()), btn('导入', () => {
          const v = inp.value.trim(); if (!/^https?:\/\/.+/.test(v)) { msg.textContent = '请填写 http(s):// 开头的网址'; return; }
          msg.textContent = '演示页面不能联网下载,已按网址生成一张示例卡。';
          const nm = decodeURIComponent((v.split('/').filter(Boolean).pop() || '网址导入').replace(/\.(png|json)$/i, '')).slice(0, 20) || '网址导入';
          ctx.data.cards.push({ id: 'c' + Date.now(), name: nm, tags: ['网址导入'], creator: '网址', sessions: 0, cover: 'linear-gradient(135deg,#6b4a5d,#cdb2c3)', desc: '(演示)来自 ' + v, personality: '', scenario: '', greeting: '“你好。”', alt: [], worldbooks: [], hasScript: false });
          ctx.toast('已导入人物卡「' + nm + '」'); setTimeout(() => { m.close(); fill(); }, 500);
        }, 'primary')) }); setTimeout(() => inp.focus(), 30);
      }
      function importMenu(e) {
        menu(e.currentTarget, [
          { label: 'DSH Tavern 存档(.dshsave)', onClick: () => DemoXfer.importSave(ctx) },
          { label: 'SillyTavern 聊天记录(.jsonl)', onClick: () => DemoXfer.importSave(ctx) },
        ], ctx);
      }
      function importMenuAfter(e) {
        menu(e.currentTarget, [
          { label: '导入人物卡…', onClick: () => DemoXfer.importCard(ctx) },
          { label: '从网址导入卡', onClick: () => urlImport() },
          { label: 'DSH Tavern 存档(.dshsave)', onClick: () => DemoXfer.importSave(ctx) },
          { label: 'SillyTavern 聊天记录(.jsonl)', onClick: () => DemoXfer.importSave(ctx) },
        ], ctx);
      }
      function tile(c, i) {
        const ar = ['3 / 4', '3 / 3.4', '3 / 4.6'][i % 3];
        return h('div', 'dsh-tavern-card-grid-item' + (st.fav.has(c.id) ? ' starred' : ''), null,
          h('button', 'dsh-tavern-card-grid-open', { type: 'button', onclick: () => tap(c), 'aria-label': '开始游玩 ' + cname(ctx, c) },
            h('span', 'dsh-tavern-card-grid-band', null, st.fav.has(c.id) ? h('span', 'dsh-tavern-card-grid-tag', null, '★') : null, c.tags.slice(0, 2).map((t) => h('span', 'dsh-tavern-card-grid-tag', null, t))),
            h('span', 'dsh-tavern-card-grid-cover', { style: { background: c.cover, aspectRatio: ar, display: 'block' } }),
            h('span', 'dsh-tavern-card-grid-name', { style: { display: 'block', padding: '8px 10px', fontSize: '13px', fontWeight: 600 } }, cname(ctx, c))),
          h('button', 'dm-card-more', { type: 'button', 'aria-label': '更多', onclick: (e) => cardMenu(e, c), style: { top: '32px' } }, ico('more')));
      }
      function masonry(l) {
        const n = window.innerWidth < 600 ? 2 : window.innerWidth < 1000 ? 3 : 4;
        const cols = Array.from({ length: n }, () => h('div', 'dsh-tavern-card-masonry-col'));
        l.forEach((c, i) => cols[i % n].append(tile(c, i)));
        return h('div', 'dsh-tavern-card-grid-container', null, h('div', 'dsh-tavern-card-grid dsh-tavern-card-masonry', null, cols));
      }
      function tileAfter(c) {
        return h('div', 'dm-tile', { role: 'button', tabindex: 0, onclick: () => tap(c), onkeydown: (e) => { if (e.key === 'Enter') tap(c); } },
          st.multi ? h('span', 'dm-msel' + (st.msel.has(c.id) ? ' on' : ''), null, st.msel.has(c.id) ? '✓' : '') : null,
          h('div', 'cv', { style: { background: c.cover } }, cname(ctx, c)),
          st.fav.has(c.id) ? h('span', 'stbadge', null, '★') : null,
          h('div', 'tg', null, c.tags.map((t) => h('span', '', null, '#' + t)), c.sessions ? h('span', '', null, '· ' + c.sessions + ' 局') : null),
          h('button', 'dm-card-more', { type: 'button', 'aria-label': '更多', onclick: (e) => cardMenu(e, c) }, ico('more')));
      }
      function body(el) {
        el.textContent = '';
        const l = list(), total = allCards(ctx).length;
        el.classList.toggle('dm-dropping', drop);
        if (!after()) {
          const wrap = h('div', 'demo-real dsh-tavern-card-picker is-gallery dm-pk-real');
          const cnt = l.length === total ? total : l.length + ' / ' + total;
          wrap.append(h('div', 'dsh-tavern-card-picker-head', null, h('div', 'dsh-tavern-card-picker-title-group', null, h('span', 'dsh-tavern-card-picker-title', null, '选择人物卡 · 开始游玩'), h('span', 'dsh-tavern-card-picker-count dm-pk-count', null, cnt)), h('span', 'dsh-tavern-spacer', { style: { flex: 1 } }),
            h('div', 'dsh-tavern-card-picker-actions', null, btn([ico('upload', 14), ' 导入人物卡'], () => DemoXfer.importCard(ctx), 'primary'), btn('导入存档 ▾', importMenu), h('button', 'dm-pk-x', { type: 'button', 'aria-label': '关闭', onclick: () => mdl.close() }, ico('close', 16)))));
          const search = h('div', 'dm-search dm-pk-search', null, ico('search', 15), h('input', '', { type: 'search', placeholder: '搜索', value: st.q, 'aria-label': '搜索人物卡', oninput: (e) => { st.q = e.target.value; const pos = e.target.selectionStart; fill(); const i = el.querySelector('.dm-search input'); i.focus(); i.setSelectionRange(pos, pos); } }));
          const ib = (t, ic, fn) => h('button', 'dm-pk-ib', { type: 'button', title: t, 'aria-label': t, onclick: fn }, ico(ic, 16));
          const fit = window.innerWidth < 600 ? 2 : Math.max(3, Math.floor((Math.min(window.innerWidth * 0.92, 1140) - 40) / 150)); const cols = Math.max(2, Math.min(st.cols || Math.min(6, fit), fit));
          const stepper = fit > 2 ? h('span', 'dsh-tavern-card-columns dm-pk-cols', { role: 'group', 'aria-label': '每行张数' }, h('button', 'dm-pk-ib', { type: 'button', 'aria-label': '每行少一张', disabled: cols <= 2, onclick: () => { st.cols = cols - 1; fill(); } }, '−'), h('output', '', { title: '每行 ' + cols + ' 张' }, String(cols)), h('button', 'dm-pk-ib', { type: 'button', 'aria-label': '每行多一张', disabled: cols >= fit, onclick: () => { st.cols = cols + 1; fill(); } }, '＋')) : null;
          const tools = h('div', 'dm-bar dm-pk-bar', null, search, stepper,
            ib('筛选', 'filter', (e) => menu(e.currentTarget, [{ label: (st.filter === 'all' ? '✓ ' : '') + '全部', onClick: () => { st.filter = 'all'; fill(); } }, { label: (st.filter === 'fav' ? '✓ ' : '') + '收藏', onClick: () => { st.filter = 'fav'; fill(); } }, { label: (st.filter === 'untagged' ? '✓ ' : '') + '未打标签', onClick: () => { st.filter = 'untagged'; fill(); } }].concat(tags().map((t) => ({ label: (st.filter === t ? '✓ ' : '') + t, onClick: () => { st.filter = t; fill(); } }))), ctx)),
            ib('排序', 'sort', (e) => menu(e.currentTarget, [['auto', '自动'], ['played', '最近游玩'], ['name', '名字'], ['imported', '导入时间']].map(([v, t]) => ({ label: (st.sort === v ? '✓ ' : '') + t, onClick: () => { st.sort = v; fill(); } })).concat([{ label: (!st.rev ? '✓ ' : '') + '正序', onClick: () => { st.rev = false; fill(); } }, { label: (st.rev ? '✓ ' : '') + '倒序', onClick: () => { st.rev = true; fill(); } }]), ctx)),
            ib(st.multi ? '退出多选' : '多选', 'check', () => { st.multi = !st.multi; st.msel.clear(); fill(); }));
          wrap.append(tools);
          wrap.append(h('div', 'dsh-tavern-card-picker-scroll dm-pk-scroll', { style: { margin: 0 } }, l.length ? h('div', 'dm-pk-grid', { style: { gridTemplateColumns: 'repeat(' + cols + ',minmax(0,1fr))' } }, l.map((c) => h('div', 'dm-pk-tile', { style: { height: 'auto', aspectRatio: '3 / 4' }, role: 'button', tabindex: 0, onclick: () => tap(c), onkeydown: (e) => { if (e.key === 'Enter') tap(c); }, onContextmenu: (e) => { e.preventDefault(); cardMenu(e, c); } }, (st.multi ? h('span', 'dm-msel' + (st.msel.has(c.id) ? ' on' : ''), null, st.msel.has(c.id) ? '✓' : '') : null), h('span', 'dm-pk-letter', null, [...cname(ctx, c)][0]), h('span', 'dm-pk-name', null, cname(ctx, c))))) : h('div', 'dm-empty', null, total ? '没有匹配的人物卡' : '还没有人物卡', total ? null : h('div', '', { style: { marginTop: '12px' } }, btn('从网址导入卡', () => urlImport())))));
          el.append(wrap);
        } else {
          const search = h('div', 'dm-search', null, ico('search', 16), h('input', '', { type: 'search', placeholder: '搜索人物卡', value: st.q, 'aria-label': '搜索人物卡', oninput: (e) => { st.q = e.target.value; const pos = e.target.selectionStart; fill(); const i = el.querySelector('.dm-search input'); i.focus(); i.setSelectionRange(pos, pos); } }));
          const chips = h('div', 'dm-tabs dm-chips', { role: 'group', 'aria-label': '筛选', style: { overflowX: 'auto', flexWrap: 'nowrap', paddingBottom: '4px', marginBottom: '8px' } },
            [['all', '全部'], ['fav', '★ 收藏']].concat(tags().map((t) => [t, t])).map(([v, t]) => h('button', 'dm-chip', { type: 'button', 'aria-pressed': String(st.filter === v), onclick: () => { st.filter = v; fill(); } }, t)));
          const srt = h('div', 'dm-bar', { style: { justifyContent: 'space-between' } }, seg([['auto', '自动'], ['played', '最近'], ['name', '名字'], ['imported', '新导入']], st.sort, (v) => { st.sort = v; fill(); }, '排序'),
            h('span', 'dm-pts', null, l.length + ' 张'));
          el.append(h('div', 'dm-bar', null, search), chips, srt, l.length ? h('div', 'dm-grid dm-grid-after', null, l.map(tileAfter)) : h('div', 'dm-empty', null, st.q ? '没有匹配的人物卡' : '还没有人物卡', h('div', '', { style: { marginTop: '12px' } }, btn('导入人物卡', () => DemoXfer.importCard(ctx), 'primary'))));
        }
      }
      function batchTag(e) { const sl = allCards(ctx).filter((c) => st.msel.has(c.id)); if (!sl.length) return ctx.toast('先点选人物卡'); menu(e.currentTarget, tags().map((t) => { const all = sl.every((c) => c.tags.includes(t)); return { label: (all ? '✓ ' : '') + t, onClick: () => { sl.forEach((c) => { c.tags = all ? c.tags.filter((x) => x !== t) : (c.tags.includes(t) ? c.tags : c.tags.concat(t)); }); fill(); } }; }), ctx); }
      function pfoot(f) { f.textContent = ''; if (st.multi) { const sl = allCards(ctx).filter((c) => st.msel.has(c.id)), allFav = sl.length && sl.every((c) => st.fav.has(c.id)); f.append(h('span', 'dm-pts', { style: { flex: 1, alignSelf: 'center' } }, '已选 ' + st.msel.size + ' 张'), btn('标签 ▾', batchTag), btn(allFav ? '取消收藏' : '收藏', () => { if (!sl.length) return ctx.toast('先点选人物卡'); sl.forEach((c) => (allFav ? st.fav.delete(c.id) : st.fav.add(c.id))); fill(); }), btn('删除', async () => { if (!st.msel.size) return ctx.toast('先点选人物卡'); if (await ctx.confirm('删除所选 ' + st.msel.size + ' 张人物卡?只删除人物卡,不影响存档。')) { st.msel.forEach((id) => st.hidden.add(id)); st.msel.clear(); st.multi = false; fill(); } }, 'danger'), btn('关闭', () => { st.multi = false; st.msel.clear(); fill(); }, 'primary')); } else if (after()) f.append(btn('导入', importMenuAfter), btn('存档管理', () => { mdl.close(); ctx.openModal('history-manager'); })); }
      function fill() { mdl.body.textContent = ''; body(mdl.body); pfoot(mdl.footer); }
      mdl = ctx.modal({
        title: after() ? '选卡开局' : '选择人物卡 · 开始游玩', size: 'lg',
        body: (el) => {
          el.addEventListener('dragover', (e) => { e.preventDefault(); if (!drop) { drop = true; el.classList.add('dm-dropping'); } });
          el.addEventListener('dragleave', () => { drop = false; el.classList.remove('dm-dropping'); });
          el.addEventListener('drop', (e) => { e.preventDefault(); drop = false; el.classList.remove('dm-dropping'); { const fl = [...((e.dataTransfer && e.dataTransfer.files) || [])]; if (!fl.length) return; const f0 = fl[0]; const rd = new FileReader(); rd.onload = () => { try { const o = JSON.parse(rd.result); const d = o.data || o; const nm = d.name || d.char_name; if (!nm) throw 0; ctx.data.cards.push({ id: 'c' + Date.now(), name: nm, tags: d.tags || [], creator: d.creator || '导入', sessions: 0, cover: 'linear-gradient(135deg,#4a6b5d,#b7cdb2)', desc: d.description || '', personality: d.personality || '', scenario: d.scenario || '', greeting: d.first_mes || '', alt: [], worldbooks: [], hasScript: false }); ctx.toast('已导入人物卡「' + nm + '」'); fill(); } catch (x) { ctx.toast('演示只能读取 JSON 人物卡;PNG/ZIP 需要真实后端'); } }; rd.readAsText(f0); } });
          body(el);
        },
        footer: pfoot,
      });
      mdl.body.classList.add('dm-body-picker');
    },
  });
  D.css(`
.demo-md:has(.dm-pk-real) .demo-md-h{display:none}
.demo-md:has(.dm-pk-real) .demo-md-b{padding:0}
.dm-pk-real{padding:18px 20px 16px!important;background:var(--dsh-ui-surface,transparent)!important}
.dm-pk-real .dsh-tavern-card-picker-title{font-size:18px;font-weight:700}
.dm-pk-count{font-size:11px;font-weight:500;padding:2px 8px;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.12))}
.dm-pk-x,.dm-pk-ib{display:inline-grid;place-items:center;width:32px;height:32px;border:0;background:transparent;color:inherit;border-radius:8px;cursor:pointer;padding:0}
.dm-pk-bar{flex-wrap:nowrap;gap:6px;margin-bottom:14px}.dm-pk-search{border-radius:10px;background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.1))}
.dm-pk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(172px,172px));gap:12px;padding:4px 0 16px}
.dm-pk-tile{position:relative;height:230px;border:1px solid var(--dsh-ui-border,rgba(128,128,128,.3));border-radius:10px;overflow:hidden;cursor:pointer;background:linear-gradient(180deg,color-mix(in srgb,var(--dsh-tavern-accent,#cc785c) 22%,transparent),transparent 85%);color:var(--dsh-ui-text,inherit)}
.dm-pk-letter{position:absolute;inset:0 0 60px;display:grid;place-items:center;font:700 34px Georgia,'Times New Roman',serif;opacity:.55}
.dm-pk-name{position:absolute;left:10px;right:10px;bottom:10px;font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media(max-width:600px){.dm-pk-real{padding:14px 12px!important}.dm-pk-real .dsh-tavern-card-picker-head{flex-wrap:wrap}.dm-pk-real .dsh-tavern-spacer{display:none}.dm-pk-real .dsh-tavern-card-picker-actions{width:100%}.dm-pk-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.dm-pk-tile{height:200px}}
`);
  D.afterCss(`
body.demo-after .dm-grid-after{grid-template-columns:repeat(auto-fill,minmax(148px,1fr))}
@media(max-width:480px){body.demo-after .dm-grid-after{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}
body.demo-after .dm-tile .cv{aspect-ratio:3/3.6}
body.demo-after .dm-card-more{width:36px;height:36px;top:4px;right:4px;background:rgba(0,0,0,.55)}
@media(pointer:coarse){body.demo-after .dm-card-more{width:44px;height:44px;top:0;right:0;background:transparent;filter:drop-shadow(0 1px 2px rgba(0,0,0,.7))}}
`);

  /* ---------------- opening-setup ---------------- */
  D.registerModal({
    id: 'opening-setup', title: '开局准备',
    open(ctx, arg) {
      const card = (typeof arg === 'object' && arg) || cardOf(ctx, arg) || ctx.data.cards[0];
      const st = S(ctx);
      const greetings = [card.greeting].concat(card.alt || []);
      const sess = { idx: 0, name: ctx.data.user.name, vals: {}, busy: false };
      const setup = SETUPS[card.id];
      if (setup) for (const f of setup.fields) if (f.key) sess.vals[f.key] = f.default !== undefined ? f.default : f.type === 'choice' ? f.options[0].value : f.type === 'toggle' ? false : f.type === 'slider' ? f.min : '';
      let mdl;
      const after = () => ctx.isAfter();
      const left = () => { if (!setup) return 0; const g = setup.fields.find((f) => f.type === 'group'); return g ? g.points - setup.fields.filter((f) => f.type === 'slider').reduce((a, f) => a + (sess.vals[f.key] - f.min), 0) : 0; };
      function start() {
        if (sess.busy) return; sess.busy = true; fill();
        setTimeout(() => {
          const s = { id: 's' + Date.now(), cardId: card.id, name: '新对话', turns: 0, time: '刚刚', star: false };
          ctx.data.sessions.unshift(s); ctx.state.sessionId = s.id; ctx.state.currentSessionId = s.id; ctx.state.cardId = card.id; ctx.state.playerName = (setup && setup.fields.some((f) => f.type === 'name') ? (sess.vals.callsign || sess.name) : sess.name);
          mdl.close(); ctx.toast('已开始《' + cname(ctx, card) + '》');
          window.dispatchEvent(new CustomEvent('demo-session-selected', { detail: s })); ctx.rerender();
        }, 700);
      }
      function fieldEl(f) {
        const v = sess.vals[f.key];
        if (f.type === 'note') return h('p', 'dsh-opening-note dm-pts', null, f.text);
        if (f.type === 'group') return h('div', 'dsh-opening-group', null, h('span', 'dsh-opening-group-title', null, f.label), h('span', 'dsh-opening-group-points dm-pts', { role: 'status', 'data-over': left() < 0 || undefined, style: { marginLeft: '8px' } }, '剩余 ' + left() + ' 点'));
        if (f.type === 'name') return h('div', 'dsh-opening-field', null, h('div', 'dsh-opening-field-label', null, f.label), inp(v, (x) => { sess.vals[f.key] = x; }, { label: f.label, max: 40 }));
        if (f.type === 'toggle') return row(f.label, '', sw(v, (x) => { sess.vals[f.key] = x; }, f.label));
        if (f.type === 'slider') {
          const out = h('span', 'dm-pts', null, String(v));
          const r = h('input', '', { type: 'range', min: f.min, max: f.max, value: v, 'aria-label': f.label, style: { flex: 1, minWidth: '80px' } });
          r.addEventListener('input', () => { const n = Number(r.value); const others = setup.fields.filter((g) => g.type === 'slider' && g !== f).reduce((a, g) => a + sess.vals[g.key] - g.min, 0); const grp = setup.fields.find((g) => g.type === 'group'); const cap = grp ? f.min + grp.points - others : f.max; sess.vals[f.key] = Math.min(n, cap); r.value = sess.vals[f.key]; out.textContent = sess.vals[f.key]; const gp = mdl.body.querySelector('.dsh-opening-group-points'); if (gp) gp.textContent = '剩余 ' + left() + ' 点'; });
          return row(f.label, '', h('span', '', { style: { display: 'inline-flex', gap: '8px', alignItems: 'center', minWidth: '160px' } }, r, out));
        }
        if (f.type === 'choice') {
          const w = h('div', 'dsh-opening-cards', { role: 'radiogroup', 'aria-label': f.label, style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: '8px' } });
          const draw = () => { w.textContent = ''; for (const o of f.options) w.append(h('button', 'dsh-opening-card', { type: 'button', role: 'radio', 'aria-checked': String(sess.vals[f.key] === o.value), style: { textAlign: 'left', padding: '10px 12px', borderRadius: '10px', border: '1px solid ' + (sess.vals[f.key] === o.value ? 'var(--dsh-tavern-accent,#cc785c)' : 'var(--dsw-alias-border-l2,#8886)'), background: sess.vals[f.key] === o.value ? 'color-mix(in srgb,var(--dsh-tavern-accent,#cc785c) 14%,transparent)' : 'transparent', color: 'inherit', font: 'inherit', cursor: 'pointer' }, onclick: () => { sess.vals[f.key] = o.value; draw(); } }, h('b', 'dsh-opening-card-label', { style: { display: 'block' } }, o.label), h('span', 'dsh-opening-card-desc dm-pts', null, o.desc || ''))); };
          draw(); return h('div', 'dsh-opening-field', null, h('div', 'dsh-opening-field-label', null, f.label), w);
        }
      }
      function form() { return setup ? h('div', 'dsh-opening-setup ap-ui dm-opening-fields', { 'data-opening-setup': 'form' }, h('h3', 'dsh-opening-title', { style: { margin: 0 } }, setup.title), setup.fields.map(fieldEl), h('button', 'dsh-tavern-question-primary dsh-opening-start dsh-tavern-btn primary', { type: 'button', disabled: sess.busy, onclick: start }, sess.busy ? '正在开局…' : '开始')) : null; }
      function nav() {
        if (greetings.length < 2) return h('div', 'dsh-tavern-side-empty dm-pts', null, '');
        const go = (d) => { sess.idx = (sess.idx + d + greetings.length) % greetings.length; fill(); };
        return h('div', 'dsh-tavern-greeting-nav', { role: 'group', 'aria-label': '切换开场白' },
          h('button', 'dsh-tavern-btn dsh-tavern-greeting-nav-btn', { type: 'button', 'aria-label': '上一条开场白', onclick: () => go(-1) }, ico('left', 14)),
          h('span', 'dsh-tavern-greeting-count', { 'aria-live': 'polite' }, (sess.idx + 1) + ' / ' + greetings.length),
          h('button', 'dsh-tavern-btn dsh-tavern-greeting-nav-btn', { type: 'button', 'aria-label': '下一条开场白', onclick: () => go(1) }, ico('right', 14)));
      }
      const greetText = () => h('div', 'dm-greet', null, user(ctx, greetings[sess.idx]).split('\n').map((p) => h('p', '', { style: { margin: '0 0 .6em' } }, p)));
      function body(el) {
        el.textContent = '';
        if (!after()) {
          const wrap = h('div', 'demo-real dsh-tavern-card-picker');
          wrap.append(h('div', 'dsh-tavern-card-picker-head', null, btn('放弃开局', () => mdl.close()), h('span', '', null, cname(ctx, card) + ' · 游戏准备'), h('span', 'dsh-tavern-spacer', { style: { flex: 1 } }), btn('暂时收起', () => mdl.close())),
            nav(),
            h('div', 'dsh-tavern-greeting-preview', { role: 'region', 'aria-label': cname(ctx, card) + '开场白预览', style: { height: 'auto', maxHeight: '46vh', padding: '12px 14px' } }, greetText(), form()),
            h('div', 'dsh-tavern-picker-foot', { style: { display: 'flex', justifyContent: 'space-between', gap: '24px', alignItems: 'center', flexWrap: 'wrap', marginTop: '10px' } },
              h('div', '', { style: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '6px' } }, btn('导入 SillyTavern 聊天记录', () => DemoXfer.importSave(ctx)), h('small', '', null, '（可多选，必须都和这张人物卡匹配）')),
              h('button', setup ? 'dsh-tavern-btn' : 'dsh-tavern-question-primary dsh-tavern-btn primary', { type: 'button', disabled: sess.busy, onclick: start }, sess.busy ? '正在完成游戏初始化…' : setup ? '跳过设定,直接开始' : '开始新游戏')));
          el.append(wrap);
        } else {
          ap(el,
            h('div', 'dm-op-hero', { style: { background: card.cover } }, h('div', 'dm-op-name', null, cname(ctx, card)), h('div', 'dm-op-tags', null, card.tags.map((t) => '#' + t).join(' '))),
            h('div', 'dm-op-bubble', null, greetText()),
            greetings.length > 1 ? h('div', 'dm-op-pager', null, h('button', 'dm-op-arrow', { type: 'button', 'aria-label': '上一条开场白', onclick: () => { sess.idx = (sess.idx - 1 + greetings.length) % greetings.length; fill(); } }, ico('left', 18)),
              h('span', 'dm-op-dots', null, greetings.map((g, i) => h('i', i === sess.idx ? 'on' : ''))), h('button', 'dm-op-arrow', { type: 'button', 'aria-label': '下一条开场白', onclick: () => { sess.idx = (sess.idx + 1) % greetings.length; fill(); } }, ico('right', 18))) : null,
            form());
        }
      }
      function fill() { body(mdl.body); mdl.footer.textContent = ''; foot(mdl.footer); }
      function foot(f) {
        if (!after()) return;
        f.append(btn('换一张卡', () => { mdl.close(); ctx.openModal('card-picker'); }), h('button', 'dsh-tavern-btn primary dm-start', { type: 'button', disabled: sess.busy, onclick: start }, sess.busy ? '准备中…' : setup ? '跳过设定,直接开始' : '开始新游戏'));
      }
      mdl = ctx.modal({ title: after() ? '开局' : '游戏准备', size: 'md', body, footer: foot });
    },
  });
  D.afterCss(`
body.demo-after .dm-op-hero{border-radius:14px;padding:44px 16px 12px;color:#fff;margin-bottom:12px}
body.demo-after .dm-op-name{font-size:20px;font-weight:700;text-shadow:0 1px 6px rgba(0,0,0,.6)}body.demo-after .dm-op-tags{font-size:12px;opacity:.9;text-shadow:0 1px 4px rgba(0,0,0,.6)}
body.demo-after .dm-op-bubble{padding:14px 16px;border-radius:14px;background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.12));color:var(--dsw-alias-label-primary,inherit);font-size:15px;line-height:1.7;max-height:36vh;overflow:auto}
body.demo-after .dm-op-pager{display:flex;align-items:center;justify-content:center;gap:14px;margin:8px 0}
body.demo-after .dm-op-arrow{width:44px;height:44px;border-radius:50%;border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.4));background:transparent;color:inherit;cursor:pointer;display:grid;place-items:center}
body.demo-after .dm-op-dots{display:flex;gap:6px}body.demo-after .dm-op-dots i{width:8px;height:8px;border-radius:50%;background:var(--dsw-alias-border-l2,rgba(128,128,128,.5))}body.demo-after .dm-op-dots i.on{background:var(--dsh-tavern-accent,#cc785c);transform:scale(1.25)}
body.demo-after .dm-op-fields{display:flex;flex-direction:column;gap:10px;margin:10px 0}
body.demo-after .dm-op-l{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600}body.demo-after .dm-op-l .dm-inp{font-weight:400}
body.demo-after .dm-start{flex:1;min-height:44px;font-weight:700;background:var(--dsh-tavern-accent,#cc785c);color:var(--dsh-tavern-on-accent,#fff);border:0}
body.demo-after .demo-md-f{position:sticky;bottom:0}
`);

  /* ---------------- history-manager ---------------- */
  function hs(ctx) {
    const st = S(ctx), L = ctx.data.sessions;
    if (!st.hsSeeded) {
      st.hsSeeded = true;
      const add = (x) => { if (!L.find((y) => y.id === x.id)) L.push(x); };
      add({ id: 'h5', cardId: 'c1', name: '雾中来信', turns: 3, time: '12-18', star: false, archived: true, preview: '她把信封推到桌子中央。' });
      add({ id: 'h6', cardId: 'c3', name: '初春的第一位客人', turns: 7, time: '12-15', star: true, archived: false, preview: '“欢迎光临。”她擦了擦手。' });
      add({ id: 'h7', cardId: 'x2', name: '入学典礼', turns: 19, time: '12-10', star: false, archived: false, preview: '钟声回荡在整座礼堂。' });
      add({ id: 'h8', cardId: 'x6', name: '最后的宴会', turns: 44, time: '11-30', star: false, archived: true, preview: '烛火摇晃,没人先开口。' });
    }
    for (const s of L) { if (s.archived === undefined) s.archived = false; if (!s.preview) s.preview = (ctx.data.messages[1] && ctx.data.messages[1].text) || ''; }
    return L;
  }
  D.registerModal({
    id: 'history-manager', title: '存档管理',
    open(ctx) {
      const st = S(ctx); let mdl; const after = () => ctx.isAfter();
      const cname2 = (id) => { const c = cardOf(ctx, id); return c ? cname(ctx, c) : '未知卡'; };
      function vis() {
        return hs(ctx).filter((s) => (!st.hq || (s.name + s.preview + cname2(s.cardId)).includes(st.hq)) && (st.hcard === 'all' || s.cardId === st.hcard) &&
          (st.hstat === 'all' || (st.hstat === 'active' && !s.archived) || (st.hstat === 'archived' && s.archived) || (st.hstat === 'fav' && s.star) || (st.hstat === 'dialogue' && s.turns > 1) || (st.hstat === 'opening' && s.turns <= 1)));
      }
      const refresh = () => { body(mdl.body); mdl.footer.textContent = ''; foot(mdl.footer); try { ctx.rerender(); } catch (e) { /* */ } };
      function openS(s) { ctx.state.sessionId = s.id; ctx.state.currentSessionId = s.id; ctx.state.cardId = s.cardId; mdl.close(); ctx.toast('已打开《' + s.name + '》'); window.dispatchEvent(new CustomEvent('demo-session-selected', { detail: s })); ctx.rerender(); }
      function rename(s) { const n = window.prompt('重命名会话', s.name); if (n) { s.name = n; s.custom = true; refresh(); ctx.rerender(); } }
      async function del(list) { if (await ctx.confirm('彻底删除 ' + list.length + ' 个会话?此操作不可恢复。')) { const ids = new Set(list.map((s) => s.id)); ctx.data.sessions = ctx.data.sessions.filter((s) => !ids.has(s.id)); list.forEach((s) => st.hsel.delete(s.id)); refresh(); } }
      function rowMenu(e, s) {
        e.stopPropagation();
        menu(e.currentTarget, [{ label: '打开', onClick: () => openS(s) }, { label: '重命名', onClick: () => rename(s) }, { label: s.star ? '取消收藏' : '收藏', onClick: () => { s.star = !s.star; refresh(); } },
          { label: s.archived ? '恢复' : '归档', onClick: () => { s.archived = !s.archived; refresh(); } }, { label: '彻底删除', danger: true, onClick: () => del([s]) }], ctx);
      }
      const chk = (s) => h('button', 'ap-pack-check dsh-tavern-history-manager-check dm-chk', { type: 'button', role: 'checkbox', 'aria-checked': String(st.hsel.has(s.id)), 'aria-label': '选择 ' + s.name, onclick: (e) => { e.stopPropagation(); st.hsel.has(s.id) ? st.hsel.delete(s.id) : st.hsel.add(s.id); refresh(); } }, st.hsel.has(s.id) ? ico('check', 13) : null);
      function item(s, grouped) {
        const sel1 = st.hsel.has(s.id);
        return h('div', 'dsh-tavern-history-manager-row dm-hrow' + (sel1 ? ' selected' : ''), { onclick: () => { st.hsel.has(s.id) ? st.hsel.delete(s.id) : st.hsel.add(s.id); refresh(); } },
          chk(s),
          h('div', 'dsh-tavern-history-manager-body', null,
            h('div', 'dsh-tavern-history-manager-headline', null, h('span', 'dsh-tavern-history-manager-title', null, s.name), s.star ? h('span', 'dsh-tavern-history-manager-favorite', { title: '已收藏' }, '★') : null,
              h('span', 'dsh-tavern-history-manager-turn', null, '第 ' + s.turns + ' 轮'), h('span', 'dsh-tavern-history-manager-time', null, s.time), s.archived ? h('span', 'dm-arch', null, '已归档') : null),
            grouped ? null : h('div', 'dsh-tavern-history-manager-card', null, cname2(s.cardId)),
            s.preview ? h('div', 'dsh-tavern-history-manager-preview', null, s.preview) : null),
          h('button', 'dsh-tavern-history-manager-icon dsh-tavern-history-manager-more', { type: 'button', 'aria-label': '对话操作', onclick: (e) => rowMenu(e, s) }, after() ? ico('more', 18) : '⋯'));
      }
      function body(el) {
        el.textContent = '';
        const l = vis(), cards = [...new Set(hs(ctx).map((s) => s.cardId))];
        const q = h('div', 'dm-search', null, ico('search', 15), h('input', '', { type: 'search', placeholder: '搜索对话', value: st.hq, 'aria-label': '搜索会话', oninput: (e) => { st.hq = e.target.value; const pos = e.target.selectionStart; body(el); const i = el.querySelector('.dm-search input'); i.focus(); i.setSelectionRange(pos, pos); } }));
        const allSel = l.length && l.every((s) => st.hsel.has(s.id));
        const selAll = h('button', 'dsh-tavern-btn dm-selall', { type: 'button', role: 'checkbox', 'aria-checked': String(!!allSel), onclick: () => { if (allSel) l.forEach((s) => st.hsel.delete(s.id)); else l.forEach((s) => st.hsel.add(s.id)); refresh(); } }, (allSel ? '✓ ' : '') + '全选');
        const cardF = sel([['all', '全部卡']].concat(cards.map((c) => [c, cname2(c)])), st.hcard, (v) => { st.hcard = v; refresh(); }, '按卡片筛选');
        const statF = after() ? seg([['all', '全部'], ['active', '进行中'], ['fav', '★'], ['archived', '已归档']], st.hstat, (v) => { st.hstat = v; refresh(); }, '按状态筛选') : sel([['all', '全部状态'], ['fav', '已收藏'], ['dialogue', '有交互'], ['opening', '仅开场'], ['archived', '已归档']], st.hstat, (v) => { st.hstat = v; refresh(); }, '按状态筛选');
        const groups = new Map(); for (const s of l) { if (!groups.has(s.cardId)) groups.set(s.cardId, []); groups.get(s.cardId).push(s); }
        const list = h('div', 'dsh-tavern-history-manager-list dm-hlist');
        if (!l.length) list.append(h('div', 'dsh-tavern-history-manager-empty', null, st.hq ? '没有匹配的会话' : '没有会话'));
        for (const [cid, items] of groups) {
          const folded = st.fold.has(cid);
          list.append(h('section', 'dsh-tavern-history-manager-group', { 'aria-label': cname2(cid) },
            h('h3', 'dsh-tavern-history-manager-group-heading', null, h('button', 'dsh-tavern-history-manager-group-head', { type: 'button', 'aria-expanded': String(!folded), onclick: () => { folded ? st.fold.delete(cid) : st.fold.add(cid); refresh(); } }, h('span', 'dm-chev', null, ico('down', 14)), h('span', 'dsh-tavern-history-manager-group-name', null, cname2(cid)), h('span', 'dm-pts', null, ' ' + items.length))),
            folded ? null : items.map((s) => item(s, true))));
        }
        const wrap = h('div', 'demo-real dsh-tavern-history-manager', null,
          h('div', 'dsh-tavern-history-manager-toolbar', null, selAll, q, h('div', 'dsh-tavern-history-manager-filters', null, cardF, after() ? null : statF)), after() ? h('div', 'dm-bar', { style: { overflowX: 'auto' } }, statF) : null, list);
        el.append(wrap);
      }
      function foot(f) {
        const sl = hs(ctx).filter((s) => st.hsel.has(s.id));
        if (!sl.length) { if (after()) ap(f, h('span', 'dm-pts', null, '点选会话可批量操作')); return; }
        const act = sl.some((s) => !s.archived), arc = sl.some((s) => s.archived);
        ap(f, h('span', 'dsh-tavern-history-manager-selected', { role: 'status' }, '已选 ' + sl.length + ' 个'), btn('取消选择', () => { st.hsel.clear(); refresh(); }),
          h('span', 'dsh-tavern-spacer', { style: { flex: 1 } }),
          act ? btn(after() ? '归档所选' : '归档所选（' + sl.filter((x) => !x.archived).length + '）', () => { sl.forEach((s) => (s.archived = true)); st.hsel.clear(); refresh(); }) : null,
          arc ? btn(after() ? '恢复所选' : '恢复所选（' + sl.filter((x) => x.archived).length + '）', () => { sl.forEach((s) => (s.archived = false)); st.hsel.clear(); refresh(); }) : null,
          btn(after() ? '彻底删除' : '彻底删除（' + sl.length + '）', () => del(sl), 'danger'));
      }
      mdl = ctx.modal({ title: after() ? '存档管理' : '游玩历史', size: 'lg', body, footer: foot });
    },
  });
  D.css(`.dm-hrow .dm-arch{font-size:11px;color:var(--dsw-alias-label-secondary,#888);border:1px solid var(--dsw-alias-border-l2,#8886);border-radius:6px;padding:0 6px}.dm-chk{border:1.5px solid var(--dsw-alias-label-tertiary,#888)!important;display:grid;place-items:center;width:20px;height:20px;border-radius:6px;border:1.5px solid var(--dsw-alias-border-l2,#8888);background:transparent;color:inherit;padding:0;cursor:pointer;margin-top:2px}.dm-chk[aria-checked=true]{background:var(--dsh-tavern-accent,#cc785c);border-color:transparent;color:#fff}.dm-chev{display:inline-flex;transition:transform .15s}[aria-expanded=false]>.dm-chev{transform:rotate(-90deg)}.dm-hrow{cursor:pointer}.dm-hrow.selected{background:color-mix(in srgb,var(--dsh-tavern-accent,#cc785c) 12%,transparent)}`);
  D.afterCss(`
body.demo-after .dm-hrow{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;padding:12px 8px;min-height:64px;border-radius:12px;align-items:center}
body.demo-after .dm-hrow .dsh-tavern-history-manager-title{font-size:15px;font-weight:600}
body.demo-after .dm-hrow .dsh-tavern-history-manager-icon{width:44px;height:44px;border-radius:12px}
body.demo-after .dm-chk{width:24px;height:24px;margin:0}
@media(pointer:coarse),(max-width:767px){body.demo-after .dm-chk{width:28px;height:28px;border-radius:8px}}
body.demo-after .dsh-tavern-history-manager-group-head{min-height:44px;font-weight:700}
body.demo-after .dsh-tavern-history-manager-toolbar{border-bottom:0;padding:0 0 8px}
body.demo-after .dm-selall{display:none}
body.demo-after .demo-md-f:not(:empty){background:var(--dsw-alias-bg-layer-2,var(--dsh-ui-surface,#fff));flex-wrap:wrap}
`);

  /* ---------------- update / offline package / about / error-center ---------------- */
  /* Real source: the update block is the sidebar footer (features/sidebar.js: version line, 更新源, 检查更新, 离线安装包, 进行更新, 确认离线安装包升级). The demo shows it in a dialog because the footer stays in left-sidebar.js. */
  D.css('.dm-msel{position:absolute;top:6px;left:6px;z-index:3;width:24px;height:24px;border-radius:50%;border:2px solid #fff;background:rgba(0,0,0,.35);color:#fff;font-size:14px;display:flex;align-items:center;justify-content:center}.dm-msel.on{background:var(--dsh-tavern-accent,#cc785c)}.dm-pk-tile,.dm-tile{position:relative}.dm-pk-cols{display:inline-flex;align-items:center;gap:2px;font-size:13px}.dm-pk-ib[disabled]{opacity:.35;cursor:default}'
    + '.dm-abt h3{margin:14px 0 6px;font-size:14px}.dm-abt .dm-card{border:1px solid var(--dsw-alias-border-l2,#8886);border-radius:12px;padding:12px 14px}.dm-abt .dm-lang{display:flex;border:1px solid var(--dsw-alias-border-l2,#8886);border-radius:10px;overflow:hidden;margin-bottom:10px}.dm-abt .dm-lang button{flex:1;border:0;background:transparent;color:inherit;font:inherit;padding:8px;cursor:pointer}.dm-abt .dm-lang button[aria-pressed=true]{background:var(--dsh-tavern-accent,#cc785c);color:var(--dsh-tavern-on-accent,#fff)}.dm-abt .dm-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.dm-abt .dm-item{padding:10px 0;border-top:1px solid var(--dsw-alias-border-l1,#8883)}.dm-abt .dm-item:first-child{border-top:0}.dm-abt .dm-item small{margin-left:8px;color:var(--dsh-tavern-accent,#cc785c)}.dm-abt .dm-item p{margin:4px 0 0;font-size:13px;line-height:1.6;color:var(--dsw-alias-label-secondary,#888)}.dm-abt .dm-url{font:12px ui-monospace,Menlo,monospace;color:var(--dsh-tavern-accent,#cc785c);word-break:break-all}'
    + '.dm-err-pop{box-sizing:border-box;position:fixed;right:12px;bottom:12px;z-index:9900;width:min(420px,calc(100vw - 24px));max-height:70vh;overflow:auto;border:1px solid var(--dsw-alias-border-l2,#8886);border-radius:14px;background:var(--dsw-alias-bg-layer-3,var(--dsh-ui-surface,#fff));color:var(--dsw-alias-label-primary,inherit);box-shadow:0 12px 32px rgba(0,0,0,.25);padding:12px 14px}.dm-err-pop .dsh-tavern-error-center-head{display:flex;gap:8px;align-items:center;margin-bottom:8px}.dm-err-pop .dsh-tavern-error-center-head span{flex:1;font-weight:600}.dm-err-pop .dsh-tavern-error-meta{display:flex;gap:10px;font-size:12px;color:var(--dsw-alias-label-secondary,#888)}.dm-err-pop .dsh-tavern-error-message{margin:6px 0;font-size:14px}.dm-err-pop pre{white-space:pre-wrap;word-break:break-all;font:12px/1.5 ui-monospace,Menlo,monospace;margin:6px 0 0;-webkit-user-select:text;user-select:text}');
  const ABOUT = {"credits": [["DeepSeek Harness (DSH)", "Upstream Runtime", "底层 Agent 与插件运行框架；DSH Tavern 基于其插件与运行时生态构建，Android 早期封装架构亦参考 DSHA 方案。", "", "Core agent and plugin runtime framework; DSH Tavern builds on its plugin and runtime ecosystem, and early Android packaging also drew on DSHA concepts."], ["dsh-web-mobile", "MIT · © 2026 mexiaosqwq", "移动端竖屏布局与触控体验适配插件（由 mexiaosqwq 开发，随本 Profile 集成与分发）。", "https://github.com/mexiaosqwq/dsh-web-mobile", "Mobile portrait layout and touch-friendly UI adapter plugin for DSH (authored by mexiaosqwq, bundled with this profile)."], ["dsh-agy-link", "MIT", "可选 Antigravity (agy) 接入插件，支持多账号池化、配额监控与浏览器 OAuth 登录。", "https://github.com/bigmalove/dsh-agy-link", "Optional Antigravity (agy) integration plugin supporting multi-account pooling, quota monitoring, and browser OAuth login."], ["dsh-mnemon", "MIT", "DSH 生态记忆与检索侧插件依赖。", "https://github.com/omdsh-dev/dsh-mnemon", "Memory and retrieval plugin dependency in the DSH ecosystem."], ["SillyTavern (Macros)", "AGPL-3.0", "酒馆宏引擎（Macros）语法与行为兼容改编来源。", "https://github.com/SillyTavern/SillyTavern", "Source of adapted macro engine syntax and behavior compatibility."], ["ST-Prompt-Template", "AGPL-3.0", "EJS / 提示词模板引擎兼容改编来源（由 zonde306 开发）。", "https://github.com/zonde306/ST-Prompt-Template", "Source of adapted EJS / prompt template engine compatibility (authored by zonde306)."], ["MagVarUpdate", "MIT · © 2025 MagicalAstrogy & StageDog", "状态变量更新机制与 JSON Patch 兼容参考来源。", "https://github.com/MagicalAstrogy/MagVarUpdate", "Reference source for state variable update mechanics and JSON Patch compatibility."], ["Node.js & Termux Packages", "MIT / Upstream Licenses", "Node.js 运行时；Android APK 发行版内置的 Android Bionic nodejs-lts 运行时及动态库源自 Termux 构建。", "https://packages.termux.dev", "Node.js runtime; the Android APK distribution bundles Android Bionic nodejs-lts and native shared libraries from Termux package builds."], ["Google Antigravity CLI (agy)", "Third-Party Terms", "可选组件，仅在用户主动启用 dsh-agy-link 时调用，独立受对应服务条款约束。", "", "Optional component invoked only when the user explicitly enables dsh-agy-link; governed by its own third-party terms."], ["基础开源库与资源 / Foundation Libraries & Assets", "BSD-3 / Apache-2.0 / MIT / CC-BY / CC0", "包含 zip.js (BSD-3-Clause)、OpenCC (Apache-2.0)、mathjs (Apache-2.0)、Vue、Tailwind CSS、jQuery、Three.js、Marked、Lodash、Font Awesome、Zod、YAML 及 CC0-1.0 / AI 生成 UI 音效。完整清单与许可文本请见仓库 THIRD_PARTY_NOTICES.md。", "https://github.com/flizzywine/dsh-tavern/blob/main/THIRD_PARTY_NOTICES.md", "Includes zip.js (BSD-3-Clause), OpenCC (Apache-2.0), mathjs (Apache-2.0), Vue, Tailwind CSS, jQuery, Three.js, Marked, Lodash, Font Awesome, Zod, YAML, and CC0-1.0 / AI-generated UI audio assets. See THIRD_PARTY_NOTICES.md in the repository for the full list."]], "clauses": [["1. 按“现状”提供与无担保", "本项目依据 GNU AGPL-3.0（第 15–16 条）按“现状”（AS IS）提供，不作任何明示或默示担保（包括适销性、特定用途适用性及无故障运行）。对因使用、版本热更新、宿主异常退出或设备故障导致的数据损坏、丢失或其他损失，开发者不承担赔偿责任；重要存档与人物卡请定期导出备份。", "1. Provided \"AS IS\" Without Warranty", "In accordance with GNU AGPL-3.0 (Sections 15–16), this software is provided \"AS IS\" without warranty of any kind, express or implied, including merchantability, fitness for a particular purpose, or uninterrupted operation. The developers are not liable for data loss, corruption, or any damages arising from usage, updates, host crashes, or device issues. Export backups of important saves and cards regularly."], ["2. 本地工具定位与用户/AI 内容免责", "DSH Tavern 仅提供本地运行环境与通用酒馆格式兼容能力，不内置、不托管、不审查第三方角色卡、世界书、预设、插件或对话记录。所有 AI 生成内容均由用户自行配置的外部模型/API 产出，不代表开发者立场；用户须对其导入、生成、存储、展示及传播的全部内容（含知识产权及所在法域合规义务）自行承担全部法律责任。", "2. Local Tool Only; User & AI-Generated Content Responsibility", "DSH Tavern provides a local runtime and format-compatibility tooling only. It does not bundle, host, or moderate third-party character cards, lorebooks, presets, plugins, or chats. All AI outputs are produced by external models/APIs configured by the user and do not reflect the developers' views. Users bear sole legal responsibility for all content they import, generate, store, or distribute, including copyright and local law compliance."], ["3. 第三方服务、API 与账号风险", "用户自行接入的模型 API、网络代理及可选启用的第三方组件（包括但不限于 dsh-agy-link / Antigravity CLI）均独立受对应服务提供商的条款与政策约束。因使用第三方接口产生的费用、配额消耗、限流、封禁或违约风险均由用户自行承担。", "3. Third-Party Services, APIs & Account Risk", "Any model APIs, proxies, or optional third-party integrations configured or enabled by the user (including dsh-agy-link / Antigravity CLI) are governed solely by their respective providers' terms and policies. Users assume all responsibility for API billing, quota usage, rate limits, account restrictions, or terms-of-service compliance."], ["4. 本地隐私与局域网/远程访问安全义务", "本应用默认仅在本机回环地址（127.0.0.1）运行，开发者不收集、不上传用户的聊天内容、角色卡与 API Key。若用户主动开启局域网访问、反向代理或远程访问功能，须自行确保网络环境可信并妥善保管访问凭证与登录令牌。", "4. Local Privacy & LAN / Remote Access Security", "By default, this app listens strictly on localhost (127.0.0.1); the developers do not collect or transmit user chats, character cards, or API keys. If you enable LAN access, reverse proxies, or remote access, you are responsible for ensuring the network is trusted and safeguarding credentials and login tokens."], ["5. 非官方关联与商标声明", "DSH Tavern 为独立开源社区项目，与 DeepSeek、SillyTavern、Google、Termux 及其他上游项目或商标持有人均无隶属、赞助、代理或官方合作关系。文中提及的各方名称与商标仅用于技术兼容说明与开源来源署名。", "5. No Affiliation & Trademarks", "DSH Tavern is an independent open-source community project and is not affiliated with, endorsed by, or sponsored by DeepSeek, SillyTavern, Google, Termux, or any other upstream project or trademark holder. All third-party names and trademarks are referenced solely for compatibility and open-source attribution."], ["6. 开源许可证与再分发义务（AGPL-3.0）", "本项目整体按 GNU AGPL-3.0 许可发布，所含各独立子模块与第三方组件分别保留其原有开源许可证（MIT / BSD-3-Clause / Apache-2.0 / AGPL-3.0 等）。任何对本项目进行修改、二次打包分发或面向网络用户部署的衍生方，均须遵守 GNU AGPL-3.0（含第 4–6 条与第 13 条）及各上游协议的署名、许可证保留和完整对应源码公开义务。", "6. Open-Source License & Redistribution Obligations (AGPL-3.0)", "This project as a whole is licensed under GNU AGPL-3.0, while bundled modules and third-party components retain their respective original licenses (MIT, BSD-3-Clause, Apache-2.0, AGPL-3.0, etc.). Anyone modifying, redistributing, or deploying this software over a network must comply with GNU AGPL-3.0 (including Sections 4–6 and 13) and all upstream license terms, including attribution, license notice preservation, and providing Corresponding Source."]]};
  const REPO = 'https://github.com/flizzywine/dsh-tavern';
  const VERSION = 'v3.7.0 · DSH 0.2.2-rc.5';
  const aboutText = (en) => ['DSH Tavern ' + VERSION, (en ? 'Repository & Corresponding Source: ' : '项目仓库与对应源码:') + REPO, '', en ? '== Project References & Open-Source Attributions ==' : '== 项目引用与开源致谢 =='].concat(ABOUT.credits.map((c) => '- ' + c[0] + ' [' + c[1] + ']' + (c[3] ? ' — ' + c[3] : '') + '\n  ' + (en ? c[4] : c[2])), ['', en ? '== Disclaimer & Legal Obligations ==' : '== 免责声明与法律义务 =='], ABOUT.clauses.map((c) => (en ? c[2] : c[0]) + '\n' + (en ? c[3] : c[1]) + '\n')).join('\n');
  // shared by the 关于 settings page and the 关于 DSH Tavern dialog (source: modules/about-dialog.js renderTavernAboutBody)
  window.DemoKit.aboutBody = function (ctx, redraw, inline) {
    const S0 = S(ctx), en = S0.aboutEn === true; const set = (v) => { S0.aboutEn = v; redraw(); };
    const link = (t) => h('button', 'dsh-tavern-btn', { type: 'button', onclick: () => ctx.toast('演示页面不能打开外链:' + t) }, t + ' ↗');
    return h('div', 'dm-abt', null,
      h('div', 'dm-lang', { role: 'group', 'aria-label': en ? 'Language' : '语言切换' }, h('button', '', { type: 'button', 'aria-pressed': String(!en), onclick: () => set(false) }, '中文'), h('button', '', { type: 'button', 'aria-pressed': String(en), onclick: () => set(true) }, 'English')),
      h('section', 'dm-card', null, h('div', '', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' } }, h('b', '', { style: { fontSize: '16px' } }, 'DSH Tavern'), h('span', 'dm-pts', null, VERSION)),
        h('p', '', { style: { margin: '6px 0 0', fontSize: '13px', lineHeight: 1.6 } }, en ? 'This project is released as a whole under GNU AGPL-3.0; bundled sub-modules and third-party components keep their original licenses. The Corresponding Source is available in the repository below.' : '本项目整体按 GNU AGPL-3.0 许可发布,所含各独立子模块与第三方组件分别保留其原有开源许可证。完整对应源码(Corresponding Source)可在下方开源仓库获取。'),
        h('div', 'dm-links', null, link(en ? 'GitHub Repo' : '项目仓库'), link(en ? 'AGPL-3.0 License' : 'AGPL-3.0 协议'), link(en ? 'Third-Party Notices' : '完整第三方清单'), inline ? btn(en ? 'Copy Notice' : '复制声明', () => window.DemoXfer.copy(aboutText(en), ctx)) : null)),
      h('h3', '', null, en ? 'Project References & Open-Source Attributions' : '项目引用与开源致谢'),
      h('section', 'dm-card', null, ABOUT.credits.map((c) => h('div', 'dm-item', null, h('div', '', null, h('b', '', null, c[0]), h('small', '', null, c[1])), h('p', '', null, en ? c[4] : c[2]), c[3] ? h('div', 'dm-url', null, c[3] + ' ↗') : null))),
      h('h3', '', null, en ? 'Disclaimer & Legal Obligations' : '免责声明与法律义务'),
      h('section', 'dm-card', null, ABOUT.clauses.map((c) => h('div', 'dm-item', null, h('b', '', null, en ? c[2] : c[0]), h('p', '', null, en ? c[3] : c[1])))));
  };
  D.registerModal({ id: 'about', open(ctx) {
    let m; const en0 = () => S(ctx).aboutEn === true;
    const foot = (f) => f.append(btn(en0() ? 'Copy Notice' : '复制声明', () => window.DemoXfer.copy(aboutText(en0()), ctx)), btn(en0() ? 'Close' : '关闭', () => m.close(), 'primary'));
    const draw = () => { m.body.textContent = ''; m.body.append(window.DemoKit.aboutBody(ctx, draw, false)); m.footer.textContent = ''; foot(m.footer); };
    m = ctx.modal({ title: '关于 DSH Tavern', size: 'md', body: (el) => el.append(window.DemoKit.aboutBody(ctx, draw, false)), footer: foot });
  } });

  D.registerModal({
    id: 'update-check', title: '检查更新',
    open(ctx, arg) {
      const SS = S(ctx); const u = { phase: 'idle' }; let mdl, timer;
      const SRC = [['auto', '自动(优先 GitHub)'], ['github', '仅 GitHub 直连(不走 CDN)'], ['cdn', 'CDN 加速']];
      const MSG = { idle: '尚未检查更新', checking: '正在向 GitHub 核实最新构建…', 'up-to-date': '✓ 未发现更新构建', 'update-available': '发现新构建 3.7.1', running: '', completed: '更新完成,请刷新页面。' };
      const busy = () => u.phase === 'checking' || u.phase === 'running';
      function check() { u.phase = 'checking'; fill(); clearTimeout(timer); timer = setTimeout(() => { u.phase = (SS.upd++ % 2 === 0) ? 'up-to-date' : 'update-available'; fill(); }, 900); }
      function perform() { u.phase = 'running'; fill(); clearTimeout(timer); timer = setTimeout(() => { u.phase = 'completed'; fill(); }, 2200); }
      function body(el) {
        el.textContent = '';
        el.append(h('div', '', { style: { fontSize: '13px', marginBottom: '8px' } }, 'DSH Tavern ' + VERSION + (u.phase === 'update-available' ? ' → 3.7.1' : '')),
          MSG[u.phase] ? h('p', 'dm-pts', { role: 'status', style: { margin: '0 0 12px' } }, MSG[u.phase]) : null,
          h('div', 'dsh-tavern-update-actions', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' } },
            sel(SRC, SS.updSrc || 'auto', (v) => { SS.updSrc = v; }, '更新源'),
            h('button', 'dsh-tavern-btn dsh-tavern-update-button', { type: 'button', disabled: busy(), onclick: check }, u.phase === 'checking' ? '正在检查…' : u.phase === 'running' ? '正在更新…' : '检查更新'),
            h('button', 'dsh-tavern-btn dsh-tavern-update-button', { type: 'button', disabled: busy(), title: '导入离线安装包升级', onclick: () => { mdl.close(); ctx.openModal('offline-update'); } }, '离线安装包'),
            u.phase === 'update-available' ? h('button', 'dsh-tavern-btn primary dsh-tavern-update-button', { type: 'button', onclick: perform }, '进行更新') : null));
      }
      function fill() { body(mdl.body); }
      mdl = ctx.modal({ title: '检查更新', size: 'sm', body, footer: (f) => f.append(btn('关闭', () => mdl.close(), 'primary')), onClose: () => clearTimeout(timer) });
      if (arg && arg.auto) check();
    },
  });
  // 离线安装包: the button opens the file picker straight away (accept .zip); a chosen file is inspected, then 确认离线安装包升级.
  D.registerModal({ id: 'offline-update', open(ctx) {
    const fi = h('input', '', { type: 'file', accept: '.zip,application/zip,application/octet-stream', style: { display: 'none' } });
    document.body.append(fi);
    fi.addEventListener('change', () => {
      const f = fi.files && fi.files[0]; fi.remove(); if (!f) return;
      ctx.toast('校验离线安装包…');
      setTimeout(() => {
        const vm = /(\d+\.\d+\.\d+)/.exec(f.name), ver = vm ? vm[1] : '3.7.1', cur = '3.7.0';
        const cmp = ver.split('.').map(Number).reduce((a, n, i) => a || (n - Number(cur.split('.')[i])), 0), rel = cmp < 0 ? '降级' : cmp === 0 ? '同版本修复重装' : '升级';
        const m = ctx.modal({ title: '确认离线安装包升级', size: 'sm', body: (el) => el.append(
          h('p', '', null, '当前版本:v' + cur + ' · 未知'), h('p', '', null, '离线安装包版本:v' + ver + ' · 未知(' + rel + ')'),
          rel === '降级' ? h('p', 'dsh-tavern-update-status error', { role: 'alert' }, '注意:该离线安装包版本低于当前已安装版本,确认降级吗?') : null,
          h('p', '', null, '✓ 宿主兼容性检查通过'), h('p', '', null, '依赖未变化,可纯离线完成升级。'), h('p', '', null, '升级期间页面会短暂断开,人物卡、资料和对话数据会保留。')),
          footer: (ft) => ft.append(btn('确认升级', () => { m.close(); ctx.toast('更新完成,请刷新页面。'); }, 'primary'), btn('取消', () => m.close())) });
      }, 500);
    });
    fi.click();
  } });
  // result dialog with canned state: ctx.openModal('info', {title, rows:[[k,v]], note, actions:[[label,fn]]})
  D.registerModal({ id: 'info', open(ctx, arg) {
    const o = arg || {};
    const m = ctx.modal({ title: o.title || '', size: o.size || 'sm', body: (el) => { (o.rows || []).forEach(([k, v]) => el.append(h('div', '', { style: { display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '8px 0', borderBottom: '1px solid var(--dsw-alias-border-l1,#8883)', fontSize: '14px' } }, h('span', 'dm-pts', null, k), h('b', '', { style: { textAlign: 'right', wordBreak: 'break-all' } }, v)))); if (o.node) el.append(o.node); if (o.note) el.append(h('p', 'dm-pts', { style: { marginTop: '10px' } }, o.note)); },
      footer: (f) => { (o.actions || []).forEach(([l, fn]) => f.append(btn(l, () => fn(m)))); f.append(btn('关闭', () => m.close(), 'primary')); } });
  } });

  /* ---------------- error-center (a popover panel, not a dialog: ui/error-center.js TavernErrorCenter) ---------------- */
  D.registerModal({
    id: 'error-center', title: 'DSH Tavern 错误记录',
    open(ctx, arg) {
      const err = Object.assign({ source: '切换开场白', count: 2, ts: Date.now(), message: '请求 12000ms 无响应', said: '切换开场白超时,请稍后重试。', moduleFailure: false }, arg || {});
      document.querySelectorAll('.dm-err-pop').forEach((n) => n.remove());
      const pad = (n) => String(n).padStart(2, '0'), d0 = new Date(err.ts), time = pad(d0.getHours()) + ':' + pad(d0.getMinutes()) + ':' + pad(d0.getSeconds());
      const text = '[' + time + '] ' + err.source + (err.count > 1 ? '(重复 ' + err.count + ' 次)' : '') + (err.said && err.said !== err.message ? '\n' + err.said : '') + '\n' + err.message;
      let paused = false, copied = false, timer; const pop = h('section', 'dm-err-pop fk-surface', { role: 'region', 'aria-label': 'DSH Tavern 错误记录' });
      const det = h('details', 'dsh-tavern-error-details', null, h('summary', '', null, '查看详情'), err.moduleFailure ? h('pre', 'dsh-tavern-error-raw', null, '阶段:模块加载\n原因:浏览器离线') : null, h('pre', 'dsh-tavern-error-raw', null, text));
      const close = () => { clearTimeout(timer); pop.remove(); };
      const arm = () => { clearTimeout(timer); if (paused || det.open || copied) return; timer = setTimeout(close, 5000); };
      const cp = btn('复制', () => { window.DemoXfer.copy(text, ctx).then(() => { copied = true; cp.textContent = '已复制'; clearTimeout(timer); setTimeout(() => { copied = false; cp.textContent = '复制'; arm(); }, 2000); }); });
      pop.append(h('div', 'dsh-tavern-error-center-head', null, h('span', '', null, '最新错误'), cp, btn('清除', close)),
        h('div', 'dsh-tavern-error-list', null, h('article', 'dsh-tavern-error-item', null,
          h('div', 'dsh-tavern-error-meta', null, h('span', '', null, err.source), err.count > 1 ? h('span', '', null, '重复 ' + err.count + ' 次') : null, h('time', '', null, time)),
          h('div', 'dsh-tavern-error-message', null, err.said),
          err.moduleFailure ? h('div', 'dsh-tavern-error-actions', null, btn('刷新页面重试', () => window.location.reload())) : null, det)));
      pop.addEventListener('mouseenter', () => { paused = true; clearTimeout(timer); }); pop.addEventListener('mouseleave', () => { paused = false; arm(); });
      pop.addEventListener('focusin', () => { paused = true; clearTimeout(timer); }); pop.addEventListener('focusout', (e) => { if (!pop.contains(e.relatedTarget)) { paused = false; arm(); } });
      det.addEventListener('toggle', arm);
      document.body.append(pop); arm();
    },
  });
})();
