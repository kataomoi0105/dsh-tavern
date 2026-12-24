// 人物卡库 tab (id: cards). Source: tavern-plugin/src/client/features/card-library.js, card-list.js, card-actions.js,
// card-organization.js, card-plugins.js, plugin-extensions.js (TavernCardGrid).
(function () {
  const D = window.DemoTabs, h = D.h;

  function pickFile(accept, cb, asUrl) {
    const i = h('input', '', { type: 'file', accept, style: { display: 'none' } });
    i.onchange = () => { const f = i.files && i.files[0]; i.remove(); if (!f) return; const r = new FileReader(); r.onload = () => cb(f, asUrl ? r.result : '', asUrl ? '' : r.result); asUrl ? r.readAsDataURL(f) : r.readAsText(f); };
    document.body.append(i); i.click();
  }
  /* ---------- icons ---------- */
  const IC = {
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.35-4.35',
    filter: 'M3.5 5h17l-6.6 7.4v5.2l-3.8 1.9v-7.1L3.5 5z',
    sort: 'M4 6h9M4 12h6M4 18h3M17 5v14m0 0l-3-3m3 3l3-3',
    sortR: 'M4 6h3M4 12h6M4 18h9M17 19V5m0 0l-3 3m3-3l3 3',
    minus: 'M5 12h14', plus: 'M12 5v14M5 12h14',
    select: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
    close: 'M6 6l12 12M18 6L6 18', more: 'M5 12h.01M12 12h.01M19 12h.01', check: 'M5 12.5l4.5 4.5L19 7.5',
    download: 'M12 4v11m0 0l-4-4m4 4l4-4M4 19h16',
    folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z',
    link: 'M10 14a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L10.5 6.43M14 10a5 5 0 0 0-7.07 0L4.81 12.12a5 5 0 0 0 7.07 7.07l1.62-1.62',
    trash: 'M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-8 0l1 12a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-12',
    edit: 'M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z',
    star: 'M12 3.5l2.65 5.37 5.93.86-4.29 4.18 1.01 5.9L12 17.02l-5.3 2.79 1.01-5.9-4.29-4.18 5.93-.86L12 3.5z',
    chevDown: 'M6 9l6 6 6-6', chevRight: 'M9 6l6 6-6 6', chevLeft: 'M15 6l-6 6 6 6', chevUp: 'M6 15l6-6 6 6',
    script: 'M6 4h9l4 4v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm8 0v4h4M8 12h8M8 16h5',
    play: 'M7 4.5v15l12-7.5z', upload: 'M12 16V5m0 0l-4 4m4-4l4 4M5 19h14', globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
    grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01', open: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
    warn: 'M12 4l9 16H3L12 4zM12 10v4M12 17h.01', stage: 'M3 6h18v12H3zM3 18l4-5 4 3 4-6 6 8'
  };
  function ic(name, size, cls) {
    const t = document.createElement('template');
    const fill = name === 'starOn' ? 'currentColor' : 'none';
    const p = IC[name === 'starOn' ? 'star' : name] || '';
    t.innerHTML = `<svg class="${cls || 'dsh-card-ui-icon'}" viewBox="0 0 24 24" width="${size || 15}" height="${size || 15}" fill="${fill}" stroke="currentColor" stroke-width="${name === 'more' ? 2.4 : 1.75}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    return t.content.firstChild;
  }
  const glyph = (n) => ic(n, 16, 'ap-glyph');

  /* ---------- local data ---------- */
  const SCRIPT_LIB = [
    { path: 'scripts/白鹭号·跃迁序章.json', title: '白鹭号·跃迁序章', chunkCount: 12 },
    { path: 'scripts/雾港旧案·连载.json', title: '雾港旧案·连载', chunkCount: 30 },
    { path: 'scripts/山茶屋·四季短篇.json', title: '山茶屋·四季短篇', chunkCount: 8 }
  ];
  const SEED = {
    c1: { mes_example: '<START>\n{{user}}: 请问你们能找人吗?\n{{char}}: “能。但要先说好价钱。”', system_prompt: '', post_history_instructions: '', creator_notes: '建议搭配「雾港地理志」使用。', script: null, style: '', packs: [], plugins: [], graph: null,
      ext: { regex: [{ name: '去除旁白括号', findRegex: '\\(.*?\\)', replaceString: '', placement: [2], promptOnly: false, markdownOnly: true, runOnEdit: false, enabled: true }], helper: [], mvu: [], other: [] }, starred: true, importedAt: 3, lastPlayedAt: 3 },
    c2: { mes_example: '<START>\n{{char}}: “副舰长,跃迁坐标已校准。”', system_prompt: '你是白鹭号的舰载 AI 与全体船员。', post_history_instructions: '保持第三人称限知视角。', creator_notes: '含 MVU 变量与状态栏脚本。', script: SCRIPT_LIB[0], style: '', graph: { title: '白鹭号主线', nodes: [{ id: 'n1', title: '跃迁前夜', isEntry: true, worldbook: true }, { id: 'n2', title: '失联信号', worldbook: true }, { id: 'n3', title: '白鹭归航', isTerminal: true }], globalWorldbooks: ['w3'] },
      packs: [{ id: 'pk1', name: '白鹭号舰桥素材', note: '立绘 12 · 背景 6', missing: false }, { id: 'pk2', name: '星海 BGM 合集', note: '', missing: true }],
      plugins: [{ folder: 'status-bar', name: '舰体状态栏', purpose: '在舞台右上显示舰体与燃料', enabled: true }],
      ext: { regex: [{ name: '舰内通讯高亮', findRegex: '\\[通讯\\](.*)', replaceString: '<b>$1</b>', placement: [2, 3], promptOnly: false, markdownOnly: false, runOnEdit: true, enabled: true }],
        helper: [{ name: 'MVU 变量框架', type: 'script', content: '// MVU init\nregisterVariables({ 舰体: 100, 燃料: 80 });', chars: 48, buttonCount: 0, enabled: true, dataText: '', info: '' }, { name: '状态栏', type: 'script', content: 'renderStatusBar();', chars: 18, buttonCount: 2, enabled: true, dataText: '', info: '' }],
        mvu: [{ kindLabel: '变量表', name: 'stat_data.yaml', enabled: true }], other: [{ name: 'depth_prompt', type: 'object', chars: 120, text: '舰长日志片段……' }] }, starred: false, importedAt: 2, lastPlayedAt: 2 },
    c3: { mes_example: '', system_prompt: '', post_history_instructions: '', creator_notes: '', script: null, style: 'global', packs: null, plugins: [], graph: null, ext: { regex: [], helper: [], mvu: [], other: [] }, starred: false, importedAt: 1, lastPlayedAt: 0 }
  };
  const X = {};
  function ext(c) {
    if (!X[c.id]) { const s = SEED[c.id] || { mes_example: '', system_prompt: '', post_history_instructions: '', creator_notes: '', script: null, style: '', packs: null, plugins: [], graph: null, ext: { regex: [], helper: [], mvu: [], other: [] }, importedAt: Date.now(), lastPlayedAt: 0 }; X[c.id] = JSON.parse(JSON.stringify(s)); }
    if (c.starred !== undefined && X[c.id].starred === undefined) X[c.id].starred = c.starred;
    return X[c.id];
  }
  const FIELD = {
    description: { get: (c) => c.desc || '', set: (c, v) => { c.desc = v; }, label: '角色描述' },
    personality: { get: (c) => c.personality || '', set: (c, v) => { c.personality = v; }, label: '性格' },
    scenario: { get: (c) => c.scenario || '', set: (c, v) => { c.scenario = v; }, label: '场景设定' },
    mes_example: { get: (c) => ext(c).mes_example, set: (c, v) => { ext(c).mes_example = v; }, label: '对话示例' },
    system_prompt: { get: (c) => ext(c).system_prompt, set: (c, v) => { ext(c).system_prompt = v; }, label: '系统提示' },
    post_history_instructions: { get: (c) => ext(c).post_history_instructions, set: (c, v) => { ext(c).post_history_instructions = v; }, label: '历史后指令' },
    creator_notes: { get: (c) => ext(c).creator_notes, set: (c, v) => { ext(c).creator_notes = v; }, label: '创作者备注' },
    first_mes: { get: (c) => c.greeting || '', set: (c, v) => { c.greeting = v; }, label: '开场白' }
  };

  /* ---------- state ---------- */
  function st(ctx) {
    const S = ctx.state.cards = ctx.state.cards || {};
    if (!S.init) Object.assign(S, { init: true, query: '', sort: 'auto', reversed: false, filter: { starred: false, untagged: false, tags: [], match: 'any' }, columns: window.innerWidth < 520 ? 2 : 3, managing: false, sel: [], openId: null, folds: {}, secFolded: {}, drafts: {}, editing: null, extraTags: [], note: '', style: {} });
    return S;
  }
  const byId = (ctx, id) => ctx.data.cards.find((c) => c.id === id);
  const wbById = (ctx, id) => ctx.data.worldbooks.find((w) => w.id === id);
  const initial = (c) => (String(c.name || '?').trim().slice(0, 1) || '?');
  function allTags(ctx, S) { const s = new Set(S.extraTags); ctx.data.cards.forEach((c) => (c.tags || []).forEach((t) => s.add(t))); return [...s]; }
  function visibleCards(ctx, S) {
    const q = S.query.trim().toLowerCase(), f = S.filter;
    let list = ctx.data.cards.filter((c) => {
      if (q && !String(c.name || '').toLowerCase().includes(q)) return false;
      const tests = [];
      if (f.starred) tests.push(!!ext(c).starred);
      if (f.untagged) tests.push(!(c.tags || []).length);
      f.tags.forEach((t) => tests.push((c.tags || []).includes(t)));
      if (!tests.length) return true;
      return f.match === 'all' ? tests.every(Boolean) : f.match === 'none' ? !tests.some(Boolean) : tests.some(Boolean);
    });
    if (S.sort === 'played') list.sort((a, b) => ext(b).lastPlayedAt - ext(a).lastPlayedAt);
    else if (S.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
    else if (S.sort === 'imported') list.sort((a, b) => ext(b).importedAt - ext(a).importedAt);
    return S.reversed ? list.reverse() : list;
  }
  const filterActive = (f) => f.starred || f.untagged || f.tags.length > 0;
  const SORTS = [['auto', '自动'], ['played', '最近游玩'], ['name', '名字'], ['imported', '导入时间']];

  /* ---------- popup menus ---------- */
  let openPop = null;
  function closePop() { if (openPop) { openPop.remove(); openPop = null; } document.removeEventListener('mousedown', outside, true); document.removeEventListener('keydown', escKey, true); }
  function outside(e) { if (openPop && !openPop.contains(e.target)) closePop(); }
  function escKey(e) { if (e.key === 'Escape') closePop(); }
  // build(el, close) fills el. anchor: element or {x,y}
  function popup(anchor, cls, build) {
    closePop();
    const el = h('div', 'fork-inline-pop ' + cls, { role: 'menu' });
    el.style.cssText = 'position:fixed;z-index:8000;visibility:hidden';
    document.body.append(el); openPop = el;
    build(el, closePop);
    const r = anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { left: anchor.x, right: anchor.x, top: anchor.y, bottom: anchor.y };
    const w = el.offsetWidth, hh = el.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    let left = Math.min(Math.max(8, r.right - w), vw - w - 8), top = r.bottom + 4;
    if (top + hh > vh - 8) top = Math.max(8, r.top - hh - 4);
    if (anchor.x != null) left = Math.min(r.left, vw - w - 8);
    el.style.left = left + 'px'; el.style.top = top + 'px'; el.style.visibility = '';
    setTimeout(() => { document.addEventListener('mousedown', outside, true); document.addEventListener('keydown', escKey, true); }, 0);
    return el;
  }
  function optBtn(label, onClick, o) {
    o = o || {};
    return h('button', 'fork-inline-option ap-menu-item' + (o.danger ? ' is-danger' : ''), { type: 'button', role: o.role || 'menuitem', 'aria-checked': o.checked == null ? null : String(o.checked), disabled: o.disabled, onclick: onClick },
      o.mark !== undefined ? h('span', 'dsh-tavern-card-tag-mark', { 'aria-hidden': 'true' }, o.mark) : null, h('span', 'dsh-tavern-card-menu-label', null, label), o.note ? h('span', 'fork-inline-option-note', null, o.note) : null, o.more ? h('span', 'dsh-tavern-card-menu-more', { 'aria-hidden': 'true' }, '›') : null);
  }
  function helpTip(text, label) {
    const w = h('span', 'fork-help-tip');
    const b = h('button', 'fork-help-tip-button', { type: 'button', 'aria-label': label || '说明', onclick: (e) => { e.stopPropagation(); popup(b, 'fork-help-tip-body dsh-demo-help', (el) => { el.textContent = text; }); } }, '?');
    w.append(b); return w;
  }

  /* ---------- shared bits ---------- */
  function prompt(ctx, title, value, ok, opts) {
    opts = opts || {};
    let input;
    const m = ctx.modal({ title, size: 'sm', body: (el) => { input = h('input', 'dsh-card-ui-input demo-cards-input', { type: 'text', value: value || '', maxlength: opts.max || 120, placeholder: opts.placeholder || '', onkeydown: (e) => { if (e.key === 'Enter') go(); } }); el.append(input); if (opts.note) el.append(h('p', 'dsh-tavern-question-sub', null, opts.note)); setTimeout(() => input.focus(), 30); }, footer: (f) => { f.append(h('button', 'dsh-tavern-btn', { onclick: () => m.close() }, '取消'), h('button', 'dsh-tavern-btn primary', { onclick: go }, '确定')); } });
    function go() { const v = input.value.trim(); if (!v && !opts.allowEmpty) return; m.close(); ok(v); }
  }
  function say(ctx, S, msg) { S.note = msg; ctx.toast(msg); }

  function cardActions(ctx, S) {
    const rr = () => ctx.rerender();
    return {
      rename(c) { prompt(ctx, '重命名人物卡', c.name, (v) => { c.name = v || c.name; rr(); }, { allowEmpty: true, note: '留空恢复默认名称。' }); },
      duplicate(c) {
        const n = JSON.parse(JSON.stringify(c)); n.id = 'c' + Date.now(); n.name = c.name + ' (1)'; n.sessions = 0; ctx.data.cards.push(n);
        X[n.id] = JSON.parse(JSON.stringify(ext(c))); X[n.id].importedAt = Date.now() / 1000 + 100; say(ctx, S, '已另存副本,原卡未改动'); rr(); return n;
      },
      async remove(c) {
        if (!await ctx.confirm('从人物卡库删除“' + c.name + '”?\n人物卡文件会被删除,不能撤销。')) return;
        if (c.sessions) { const all = await ctx.confirm('这张人物卡还有 ' + c.sessions + ' 个游玩记录,要一起彻底删除吗?\n选“确定”一起彻底删除,选“取消”保留游玩记录。'); S.note = all ? '游玩记录删除 ' + c.sessions + ' 个' : ''; }
        const i = ctx.data.cards.indexOf(c); if (i >= 0) ctx.data.cards.splice(i, 1);
        if (S.openId === c.id) S.openId = null; S.sel = S.sel.filter((x) => x !== c.id); rr();
      },
      star(c) { ext(c).starred = !ext(c).starred; rr(); },
      exportCard(c) { DemoXfer.exportCard(ctx, c); },
      cover(c) { pickFile('image/*', (f, url) => { c.cover = 'center/cover url(' + url + ')'; ctx.toast('已把「' + f.name + '」设为「' + c.name + '」的封面(仅本次演示内存)'); rr(); }, true); },
      update(c) { pickFile('.json,.png,.dsh', (f) => { ext(c).updated = f.name; ctx.toast('已用「' + f.name + '」替换「' + c.name + '」(演示:未真正解析文件,不改动内容)'); rr(); }); },
      select(c) { S.managing = true; S.sel = [c.id]; S.openId = null; rr(); }
    };
  }

  // The ⋯ menu of one card: grid tile menu, or the detail header's (detail = true).
  function cardMenu(ctx, S, A, c, anchor, detail) {
    function tagsPage(el, close) {
      el.textContent = '';
      el.append(h('div', 'dsh-tavern-card-tag-title', null, h('button', 'dsh-card-ui-icon-btn', { type: 'button', 'aria-label': '返回', onclick: (e) => { e.stopPropagation(); main(el, close); } }, ic('chevLeft', 14)), h('span', '', null, '标签')));
      allTags(ctx, S).forEach((t) => {
        const on = (c.tags || []).includes(t);
        el.append(optBtn(t, (e) => { e.stopPropagation(); c.tags = c.tags || []; if (on) c.tags = c.tags.filter((x) => x !== t); else c.tags.push(t); ctx.rerender(); tagsPage(el, close); }, { role: 'menuitemcheckbox', checked: on, mark: on ? '✓' : '' }));
      });
      const inp = h('input', 'dsh-card-ui-input dsh-tavern-card-tag-new', { placeholder: '新建标签,回车添加', maxlength: 40, 'aria-label': '新建标签', onclick: (e) => e.stopPropagation(), onkeydown: (e) => { if (e.key !== 'Enter' || !inp.value.trim()) return; e.preventDefault(); const t = inp.value.trim(); if (!S.extraTags.includes(t)) S.extraTags.push(t); c.tags = c.tags || []; if (!c.tags.includes(t)) c.tags.push(t); ctx.rerender(); tagsPage(el, close); } });
      el.append(inp);
    }
    function main(el, close) {
      el.textContent = '';
      const it = (label, fn, o) => optBtn(label, () => { close(); fn(); }, o);
      if (detail) {
        el.append(it('导出…', () => A.exportCard(c)), it('管理存档…', () => ctx.openTab('sessions', c.id)), it('另存副本', () => A.duplicate(c)), it(ext(c).starred ? '取消收藏' : '收藏', () => A.star(c)), it('更新', () => A.update(c)), it('删除', () => A.remove(c), { danger: true }));
      } else {
        el.append(it('导出', () => A.exportCard(c)), it('另存副本', () => A.duplicate(c)), it('重命名', () => A.rename(c)), it('上传封面…', () => A.cover(c)),
          optBtn('标签', (e) => { e.stopPropagation(); tagsPage(el, close); }, { more: true }),
          it(ext(c).starred ? '取消收藏' : '收藏', () => A.star(c)), it('选择', () => A.select(c)), it('更新', () => A.update(c)), it('删除', () => A.remove(c), { danger: true }));
      }
    }
    popup(anchor, 'dsh-card-native-menu', main);
  }

  /* ---------- LIST ---------- */
  function renderList(root, ctx, S, A) {
    const after = ctx.isAfter();
    const list = visibleCards(ctx, S);
    const tags = allTags(ctx, S);
    const wrap = h('div', 'dsh-tavern-library dsh-tavern-card-library' + (after ? ' dc-list' : ''));
    root.append(wrap);
    wrap.append(h('div', 'dsh-tavern-status-head', null, h('div', 'dsh-tavern-status-title', null, '人物卡库'), after ? h('span', 'dc-count', null, list.length + ' 张') : null, h('div', 'dsh-tavern-library-head-actions')));
    if (S.note) wrap.append(h('div', 'dsh-tavern-question-sub dsh-tavern-card-import-hint', { role: 'status' }, S.note));

    const rr = () => ctx.rerender();
    const importBtn = (cls) => h('button', cls || 'dsh-card-ui-btn is-ghost is-sm dsh-card-ui-icon-btn', { type: 'button', 'aria-label': '导入人物卡', title: '导入人物卡', onclick: (e) => popup(e.currentTarget, 'dsh-tavern-card-import-pop dsh-card-native-menu', (el, close) => {
      el.append(optBtn('选择本地文件…', () => { close(); DemoXfer.importCard(ctx); }));
      el.append(optBtn('从网址导入…', (ev) => {
        ev.stopPropagation(); el.textContent = '';
        const u = h('input', 'dsh-card-ui-input', { type: 'url', placeholder: '粘贴卡片网址', 'aria-label': '卡片网址', onkeydown: (k) => { if (k.key === 'Enter' && u.value.trim()) { close(); ctx.stub('从网址导入人物卡需要联网下载,演示环境没有网络'); } } });
        el.append(h('div', 'dsh-tavern-card-import-url', null, u, h('button', 'dsh-card-ui-btn is-primary is-sm', { type: 'button', onclick: () => { if (u.value.trim()) { close(); ctx.stub('从网址导入人物卡需要联网下载,演示环境没有网络'); } } }, '导入'))); u.focus();
      }));
    }) }, cls ? [ic('download', 16), h('span', '', null, '导入')] : ic('download', 15));

    function filterPop(anchor) {
      popup(anchor, 'dsh-tavern-card-filter-pop dsh-card-native-menu', function build(el) {
        el.textContent = '';
        const f = S.filter, redo = () => { rr(); build(el); };
        const opt = (label, on, fn) => optBtn(label, (e) => { e.stopPropagation(); fn(); redo(); }, { role: 'menuitemcheckbox', checked: on, mark: on ? '✓' : '' });
        el.append(optBtn('全部', (e) => { e.stopPropagation(); S.filter = { starred: false, untagged: false, tags: [], match: 'any' }; redo(); }, { mark: filterActive(f) ? '' : '✓' }));
        el.append(opt('收藏', f.starred, () => { f.starred = !f.starred; }), opt('未打标签', f.untagged, () => { f.untagged = !f.untagged; if (f.untagged) f.tags = []; }));
        tags.forEach((t) => el.append(opt(t, f.tags.includes(t), () => { f.tags = f.tags.includes(t) ? f.tags.filter((x) => x !== t) : f.tags.concat(t); if (f.tags.length) f.untagged = false; })));
        el.append(h('div', 'dsh-tavern-card-menu-divider'));
        const ticked = (f.starred ? 1 : 0) + (f.untagged ? 1 : 0) + f.tags.length;
        [['any', '满足任一条件(或)', 1], ['all', '满足全部条件(且)', 2], ['none', '不满足所选条件(非)', 1]].forEach(([v, l, need]) => el.append(optBtn(l, (e) => { e.stopPropagation(); if (ticked < need) return; f.match = v; redo(); }, { role: 'menuitemradio', checked: f.match === v, disabled: ticked < need, mark: f.match === v ? '✓' : '' })));
        el.append(optBtn('新建标签', (e) => { e.stopPropagation(); closePop(); prompt(ctx, '新建标签', '', (v) => { if (!S.extraTags.includes(v)) S.extraTags.push(v); rr(); }, { max: 40 }); }, { mark: '＋' }));
        if (tags.length) el.append(optBtn('管理标签', (e) => { e.stopPropagation(); closePop(); manageTags(); }, { mark: '' }));
      });
    }
    function manageTags() {
      const m = ctx.modal({ title: '管理标签', size: 'sm', body: function draw(el) {
        el.textContent = '';
        const cur = allTags(ctx, S);
        if (!cur.length) { el.append(h('div', 'fork-empty', null, '还没有标签')); return; }
        el.append(h('div', 'dsh-tavern-group-manager-list', null, cur.map((t) => h('div', 'dsh-tavern-group-manager-row', { style: { display: 'flex', gap: '8px', alignItems: 'center', padding: '4px 0' } }, h('span', '', { style: { flex: 1 } }, t),
          h('button', 'dsh-card-ui-btn is-ghost is-sm', { type: 'button', 'aria-label': '重命名标签:' + t, onclick: () => prompt(ctx, '重命名标签', t, (v) => { if (v === t) return; ctx.data.cards.forEach((c) => { if ((c.tags || []).includes(t)) c.tags = c.tags.map((x) => x === t ? v : x).filter((x, i, a) => a.indexOf(x) === i); }); S.extraTags = S.extraTags.map((x) => x === t ? v : x); S.filter.tags = S.filter.tags.map((x) => x === t ? v : x); rr(); draw(el); }, { max: 40 }) }, '重命名'),
          h('button', 'dsh-card-ui-btn is-ghost is-sm is-danger', { type: 'button', 'aria-label': '删除标签:' + t, onclick: async () => { if (!await ctx.confirm('删除标签“' + t + '”?\n只去掉这个标签,人物卡不受影响。')) return; ctx.data.cards.forEach((c) => { c.tags = (c.tags || []).filter((x) => x !== t); }); S.extraTags = S.extraTags.filter((x) => x !== t); S.filter.tags = S.filter.tags.filter((x) => x !== t); rr(); draw(el); } }, '删除')))));
      }, footer: (f) => f.append(h('button', 'dsh-tavern-btn', { onclick: () => m.close() }, '关闭')) });
    }
    function sortPop(anchor) {
      popup(anchor, 'dsh-card-native-menu', function build(el, close) {
        el.textContent = '';
        SORTS.forEach(([v, l]) => el.append(optBtn(l, (e) => { e.stopPropagation(); if (S.sort === v) S.reversed = !S.reversed; else { S.sort = v; S.reversed = false; } rr(); build(el, close); }, { role: 'menuitemradio', checked: S.sort === v, mark: S.sort === v ? '✓' : '', note: S.sort === v ? (S.reversed ? '倒序' : '正序') : '' })));
      });
    }
    const searchBox = (cls) => {
      const inp = h('input', 'dsh-tavern-card-search-input', { type: 'search', 'aria-label': '搜索人物卡', placeholder: '搜索', value: S.query, oninput: (e) => { S.query = e.target.value; const pos = e.target.selectionStart; rr(); const n = root.querySelector('.dsh-tavern-card-search-input'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (_) {} } } });
      return h('label', 'dsh-tavern-card-search' + (cls ? ' ' + cls : ''), null, h('span', 'dsh-tavern-card-search-icon', { 'aria-hidden': 'true' }, ic('search', 14)), inp,
        S.query ? h('button', 'dsh-tavern-card-search-clear', { type: 'button', 'aria-label': '清空', onclick: (e) => { e.preventDefault(); S.query = ''; rr(); } }, ic('close', 12)) : null);
    };

    if (!after) {
      const rw0 = root.clientWidth || window.innerWidth, fit = rw0 >= 520 ? 6 : rw0 >= 330 ? 3 : 2;
      if (S.columns > fit) S.columns = fit;
      wrap.append(h('div', 'dsh-tavern-card-org-wrap', null, h('div', 'dsh-tavern-card-organization', null, searchBox(), h('div', 'dsh-tavern-card-org-controls', null,
        fit > 2 ? h('span', 'dsh-tavern-card-columns', { role: 'group', 'aria-label': '每行张数' },
          h('button', 'dsh-card-ui-btn is-ghost is-sm dsh-card-ui-icon-btn', { type: 'button', 'aria-label': '每行少一张', disabled: S.columns <= 2, onclick: () => { S.columns--; rr(); } }, ic('minus', 14)),
          h('output', '', { title: '每行 ' + S.columns + ' 张' }, String(S.columns)),
          h('button', 'dsh-card-ui-btn is-ghost is-sm dsh-card-ui-icon-btn', { type: 'button', 'aria-label': '每行多一张', disabled: S.columns >= fit, onclick: () => { S.columns++; rr(); } }, ic('plus', 14))) : null,
        h('button', 'dsh-card-ui-btn is-ghost is-sm dsh-card-ui-icon-btn dsh-tavern-card-filter-btn' + (filterActive(S.filter) ? ' is-active' : ''), { type: 'button', 'aria-label': '按标签筛选', title: '按标签筛选', onclick: (e) => filterPop(e.currentTarget) }, ic('filter', 15), filterActive(S.filter) ? h('span', 'dsh-tavern-card-filter-label', null, S.filter.tags.length ? S.filter.tags.join(S.filter.match === 'all' ? ' 且 ' : ' 或 ') : S.filter.starred ? '收藏' : '未打标签') : null),
        h('button', 'dsh-card-ui-btn is-ghost is-sm dsh-card-ui-icon-btn', { type: 'button', 'aria-label': '排序:' + SORTS.find((s) => s[0] === S.sort)[1], title: '排序:' + SORTS.find((s) => s[0] === S.sort)[1], onclick: (e) => sortPop(e.currentTarget) }, ic(S.reversed ? 'sortR' : 'sort', 15)),
        h('button', 'dsh-card-ui-btn is-ghost is-sm dsh-card-ui-icon-btn' + (S.managing ? ' is-active' : ''), { type: 'button', 'aria-label': '多选', title: '多选(也可以 Ctrl+点卡片)', onclick: () => { S.managing = !S.managing; S.sel = []; rr(); } }, ic('select', 15)),
        importBtn())),
        (tags.length || ctx.data.cards.some((c) => ext(c).starred) || filterActive(S.filter)) ? h('div', 'dsh-tavern-card-pills', { role: 'group', 'aria-label': '按标签筛选', style: { display: 'flex', gap: '6px', flexWrap: 'wrap', padding: '8px 0 0' } },
          [['全部', !filterActive(S.filter), () => { S.filter = { starred: false, untagged: false, tags: [], match: 'any' }; rr(); }],
            ...(ctx.data.cards.some((c) => ext(c).starred) || S.filter.starred ? [['★ 收藏', S.filter.starred, () => { S.filter.starred = !S.filter.starred; rr(); }]] : []),
            ...tags.map((t) => [t, S.filter.tags.includes(t), () => { const f = S.filter; f.tags = f.tags.includes(t) ? f.tags.filter((x) => x !== t) : f.tags.concat(t); f.untagged = false; rr(); }]),
            ...(tags.length ? [['未打标签', S.filter.untagged, () => { S.filter.untagged = !S.filter.untagged; if (S.filter.untagged) S.filter.tags = []; rr(); }]] : [])]
            .map(([l, on, fn]) => h('button', 'dsh-card-ui-btn is-sm ' + (on ? 'is-primary' : 'is-ghost'), { type: 'button', 'aria-pressed': String(on), onclick: fn, style: { borderRadius: '999px' } }, l))) : null));
    } else {
      const chip = (label, on, fn, extra) => h('button', 'dc-chip' + (on ? ' is-on' : ''), { type: 'button', 'aria-pressed': String(on), onclick: fn }, extra || null, label);
      wrap.append(h('div', 'dc-bar', null,
        h('div', 'dc-bar-row', null, searchBox('dc-search'), importBtn('dc-btn')),
        h('div', 'dc-chips', { role: 'group', 'aria-label': '筛选' },
          chip('全部', !filterActive(S.filter), () => { S.filter = { starred: false, untagged: false, tags: [], match: 'any' }; rr(); }),
          chip('收藏', S.filter.starred, () => { S.filter.starred = !S.filter.starred; rr(); }, ic('star', 13)),
          tags.map((t) => chip(t, S.filter.tags.includes(t), () => { const f = S.filter; f.tags = f.tags.includes(t) ? f.tags.filter((x) => x !== t) : f.tags.concat(t); f.untagged = false; rr(); })),
          chip('未打标签', S.filter.untagged, () => { S.filter.untagged = !S.filter.untagged; if (S.filter.untagged) S.filter.tags = []; rr(); })),
        h('div', 'dc-bar-row dc-bar-sub', null,
          h('label', 'dc-sort', null, h('span', '', null, '排序'), h('select', '', { 'aria-label': '排序', onchange: (e) => { S.sort = e.target.value; S.reversed = false; rr(); } }, SORTS.map(([v, l]) => h('option', '', { value: v, selected: S.sort === v }, l)))),
          h('button', 'dc-btn dc-btn-quiet', { type: 'button', 'aria-label': S.reversed ? '倒序' : '正序', 'aria-pressed': String(S.reversed), onclick: () => { S.reversed = !S.reversed; rr(); } }, ic(S.reversed ? 'sortR' : 'sort', 16), h('span', '', null, S.reversed ? '倒序' : '正序')),
          h('button', 'dc-btn dc-btn-quiet' + (S.managing ? ' is-on' : ''), { type: 'button', 'aria-pressed': String(S.managing), onclick: () => { S.managing = !S.managing; S.sel = []; rr(); } }, ic('select', 16), h('span', '', null, S.managing ? '完成' : '多选')))));
    }

    const body = h('div', 'dsh-tavern-resource-body');
    wrap.append(body);
    if (!list.length) {
      body.append(h('div', 'dsh-tavern-card-grid-empty fork-empty', null, h('p', '', null, S.query || filterActive(S.filter) ? '没有匹配的人物卡' : '还没有人物卡'),
        S.query || filterActive(S.filter) ? h('button', 'dsh-card-ui-btn is-ghost is-sm', { type: 'button', onclick: () => { S.query = ''; S.filter = { starred: false, untagged: false, tags: [], match: 'any' }; rr(); } }, '清除搜索和筛选') : null));
    } else if (!after) {
      const cols = Math.max(1, S.columns), buckets = Array.from({ length: cols }, () => []);
      list.forEach((c, i) => buckets[i % cols].push(c));
      body.append(h('div', 'dsh-tavern-card-grid-container', null, h('div', 'dsh-tavern-card-grid dsh-tavern-card-masonry' + (cols >= 5 ? ' dense' : ''), { style: { '--dsh-tavern-card-grid-cols': String(cols) } },
        buckets.map((b) => h('div', 'dsh-tavern-card-masonry-col', null, b.map((c) => gridItem(ctx, S, A, c)))))));
    } else {
      body.append(h('div', 'dc-grid', null, list.map((c) => tile(ctx, S, A, c))));
    }
    if (S.managing) wrap.append(batchDock(ctx, S, A, list, after));
  }

  function toggleSel(S, id) { S.sel = S.sel.includes(id) ? S.sel.filter((x) => x !== id) : S.sel.concat(id); }
  function openCard(ctx, S, c, e) {
    if (S.managing) { toggleSel(S, c.id); ctx.rerender(); return; }
    if (e && (e.ctrlKey || e.metaKey || e.shiftKey)) { S.managing = true; S.sel = [c.id]; ctx.rerender(); return; }
    S.openId = c.id; ctx.rerender();
  }
  function gridItem(ctx, S, A, c) {
    const x = ext(c), sel = S.sel.includes(c.id);
    const item = h('div', 'dsh-tavern-card-grid-item has-corner' + (S.managing ? ' picking' : '') + (sel ? ' selected' : '') + (x.starred ? ' starred' : ''), { style: { '--dsh-tavern-card-corner-n': '2' }, oncontextmenu: (e) => { if (S.managing) return; e.preventDefault(); cardMenu(ctx, S, A, c, { x: e.clientX, y: e.clientY }); } });
    item.append(h('button', 'dsh-tavern-card-grid-open is-placeholder', { type: 'button', title: c.name + '\n' + (x.script ? '剧本:' + x.script.title : '自由故事') + ((c.tags || []).length ? '\n标签:' + c.tags.join('、') : ''), 'aria-label': c.name, 'aria-pressed': S.managing ? String(sel) : null, onclick: (e) => openCard(ctx, S, c, e) },
      h('span', 'dsh-tavern-card-media is-placeholder', { 'aria-hidden': 'true' }, h('span', 'dsh-tavern-card-grid-cover placeholder', { style: { aspectRatio: '3/4', display: 'flex' } }, h('span', 'dsh-tavern-card-placeholder-glyph', null, initial(c)))),
      h('span', 'dsh-tavern-card-overlay', null, h('span', 'dsh-tavern-card-grid-name', null, c.name), x.script ? h('span', 'dsh-tavern-card-script-tag', { style: { display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11px', opacity: .8 } }, ic('script', 11), h('span', '', null, x.script.title)) : null)));
    const gt = c.tags || [];
    if (x.starred && !S.managing || gt.length) item.append(h('div', 'dsh-tavern-card-grid-band', { style: { position: 'absolute', top: '6px', left: '6px', display: 'flex', gap: '4px', alignItems: 'center', maxWidth: '55%', overflow: 'hidden', fontSize: '11px', pointerEvents: 'none' } }, x.starred && !S.managing ? h('span', 'dsh-tavern-card-star-badge', { 'aria-hidden': 'true', style: { color: '#e0a82e' } }, ic('starOn', 12)) : null, gt.length ? h('span', 'dc-gtag', { style: { display: 'inline-block', width: 'auto', background: 'rgba(255,255,255,.85)', color: '#333', borderRadius: '6px', padding: '1px 5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, gt[0] + (gt.length > 1 ? ' +' + (gt.length - 1) : '')) : null));
    if (S.managing) item.append(h('span', 'dsh-tavern-card-grid-check', { 'aria-hidden': 'true' }, sel ? ic('check', 13) : null));
    else item.append(h('span', 'dsh-tavern-card-grid-corner', null,
      h('button', 'dsh-card-ui-btn is-ghost is-sm dsh-card-ui-icon-btn dsh-tavern-card-corner-btn' + (x.starred ? ' is-starred' : ''), { type: 'button', 'aria-label': x.starred ? '取消收藏' : '收藏', title: x.starred ? '取消收藏' : '收藏', onclick: (e) => { e.stopPropagation(); A.star(c); } }, ic(x.starred ? 'starOn' : 'star', 14)),
      h('button', 'dsh-card-ui-btn is-ghost is-sm dsh-card-ui-icon-btn dsh-tavern-card-grid-more dsh-tavern-card-corner-btn', { type: 'button', 'aria-label': c.name + ' 操作', title: '操作', 'aria-haspopup': 'menu', onclick: (e) => { e.stopPropagation(); cardMenu(ctx, S, A, c, e.currentTarget); } }, ic('more', 15))));
    return item;
  }
  // after: a tile with the name below the cover, always visible buttons, no hover-only actions.
  function tile(ctx, S, A, c) {
    const x = ext(c), sel = S.sel.includes(c.id);
    return h('article', 'dc-tile' + (sel ? ' is-sel' : ''), null,
      h('div', 'dc-cwrap', null, h('button', 'dc-cover', { type: 'button', 'aria-label': S.managing ? (sel ? '取消选择 ' : '选择 ') + c.name : '打开 ' + c.name, 'aria-pressed': S.managing ? String(sel) : null, style: { background: c.cover }, onclick: (e) => openCard(ctx, S, c, e) },
        h('span', 'dc-initial', null, initial(c)),
        S.managing ? h('span', 'dc-check', null, sel ? ic('check', 16) : null) : null,
        x.script ? h('span', 'dc-badge', null, ic('script', 12), x.script.title) : null),
        S.managing ? null : h('div', 'dc-acts', null, [
          h('button', 'dc-ib' + (x.starred ? ' is-on' : ''), { type: 'button', 'aria-label': x.starred ? '取消收藏' : '收藏', 'aria-pressed': String(!!x.starred), onclick: () => A.star(c) }, ic(x.starred ? 'starOn' : 'star', 18)),
          h('button', 'dc-ib', { type: 'button', 'aria-label': c.name + ' 操作', 'aria-haspopup': 'menu', onclick: (e) => cardMenu(ctx, S, A, c, e.currentTarget) }, ic('more', 18))])),
      h('div', 'dc-foot', null,
        h('button', 'dc-meta', { type: 'button', onclick: (e) => openCard(ctx, S, c, e) }, h('b', '', null, c.name), h('small', '', null, (c.sessions ? c.sessions + ' 局' : '未游玩') + ((c.tags || []).length ? ' · ' + c.tags.join(' / ') : '')))));
  }
  function batchDock(ctx, S, A, list, after) {
    const picked = ctx.data.cards.filter((c) => S.sel.includes(c.id));
    const allSel = list.length && list.every((c) => S.sel.includes(c.id));
    const exit = () => { S.managing = false; S.sel = []; ctx.rerender(); };
    const tagBtn = h('button', 'dsh-card-ui-btn is-ghost is-sm', { type: 'button', disabled: !picked.length, onclick: (e) => popup(e.currentTarget, 'dsh-tavern-card-tag-pop dsh-card-native-menu', function build(el) {
      el.textContent = '';
      allTags(ctx, S).forEach((t) => { const n = picked.filter((c) => (c.tags || []).includes(t)).length, on = n === picked.length ? true : n ? 'mixed' : false;
        el.append(optBtn(t, (ev) => { ev.stopPropagation(); picked.forEach((c) => { c.tags = c.tags || []; if (on === true) c.tags = c.tags.filter((x) => x !== t); else if (!c.tags.includes(t)) c.tags.push(t); }); ctx.rerender(); build(el); }, { role: 'menuitemcheckbox', checked: on, mark: on === true ? '✓' : on === 'mixed' ? '–' : '' })); });
    }) }, '标签', ic('chevDown', 13));
    const starBtn = h('button', 'dsh-card-ui-btn is-ghost is-sm', { type: 'button', disabled: !picked.length, onclick: () => { const all = picked.every((c) => ext(c).starred); picked.forEach((c) => { ext(c).starred = !all; }); ctx.rerender(); } }, picked.length && picked.every((c) => ext(c).starred) ? '取消收藏' : '收藏');
    return h('div', 'dsh-tavern-card-batch-dock' + (after ? ' dc-dock' : ''), null,
      h('div', 'dsh-tavern-card-batch', { role: 'toolbar', 'aria-label': '多选' },
        h('button', 'dsh-card-ui-btn is-ghost is-sm dsh-card-ui-icon-btn dsh-tavern-card-batch-exit', { type: 'button', 'aria-label': '退出多选', onclick: exit }, ic('close', 14)),
        h('span', 'dsh-tavern-card-batch-count', null, picked.length ? '已选 ' + picked.length + ' 张' : '点卡片选择'),
        h('span', 'dsh-tavern-card-batch-sep', { 'aria-hidden': 'true' }),
        h('button', 'dsh-card-ui-btn is-ghost is-sm', { type: 'button', disabled: !list.length, onclick: () => { S.sel = allSel ? S.sel.filter((id) => !list.some((c) => c.id === id)) : [...new Set(S.sel.concat(list.map((c) => c.id)))]; ctx.rerender(); } }, allSel ? '取消全选' : '全选'),
        tagBtn, starBtn,
        h('button', 'dsh-card-ui-btn is-ghost is-sm is-danger', { type: 'button', disabled: !picked.length, onclick: async () => {
          if (!await ctx.confirm('删除所选的 ' + picked.length + ' 张人物卡?\n' + picked.slice(0, 20).map((c) => '• ' + c.name).join('\n') + '\n\n此操作不可撤销。')) return;
          picked.forEach((c) => { const i = ctx.data.cards.indexOf(c); if (i >= 0) ctx.data.cards.splice(i, 1); });
          S.note = '已删除 ' + picked.length + ' 张。'; S.sel = []; ctx.rerender(); } }, ic('trash', 14), '删除')));
  }

  /* ---------- DETAIL ---------- */
  function section(ctx, S, o) {
    const folded = S.secFolded[o.key] === undefined ? !!o.defaultFolded : S.secFolded[o.key];
    const sec = h('section', 'ap-section' + (o.id ? '' : ''), { 'data-level': '1', 'data-folded': folded || null, id: o.id || null });
    const body = h('div', 'ap-section-body', { hidden: folded || null });
    const btn = h('button', 'ap-section-toggle', { type: 'button', 'aria-expanded': String(!folded), onclick: () => { S.secFolded[o.key] = !folded; ctx.rerender(); } },
      h('span', 'ap-section-title', null, o.title), o.meta !== undefined && o.meta !== '' ? h('span', 'ap-section-meta', null, o.meta) : null, h('span', 'ap-section-chevron', { 'aria-hidden': 'true' }, ic('chevDown', 16, 'ap-glyph')));
    sec.append(h('header', 'ap-section-head', null, h('h3', '', null, btn, o.help ? helpTip(o.help, o.title + ' 说明') : null), o.action || null), body);
    [].concat(o.body).forEach((b) => b && body.append(b));
    return sec;
  }
  function fieldRow(label, valueEl, help) {
    return h('div', 'fork-inline-field', { 'data-kind': 'menu', 'data-wide': '' }, h('span', 'fork-inline-label', null, h('span', 'fork-inline-label-text', null, label), help ? helpTip(help, label + '说明') : null), h('span', 'fork-inline-value', null, valueEl));
  }
  function menuField(label, text, optionsFn, help, disabled) {
    const b = h('button', 'fork-inline-trigger', { type: 'button', disabled, 'aria-haspopup': 'menu', onclick: (e) => popup(e.currentTarget, 'dsh-card-native-menu', (el, close) => optionsFn(el, close)) }, h('span', 'fork-inline-text', null, text), ic('chevDown', 14, 'fork-inline-glyph'));
    return fieldRow(label, b, help);
  }

  function renderDetail(root, ctx, S, A, c) {
    const after = ctx.isAfter(), x = ext(c), rr = () => ctx.rerender();
    const wrap = h('div', 'fork-tab-scroll dsh-card-detail-scroll' + (after ? ' dc-detail' : ''));
    root.append(wrap);
    const sect = h('section', 'ap-ui dsh-card-detail', { 'aria-label': c.name });
    wrap.append(sect);
    const back = () => { if (flushDrafts(true)) return; S.openId = null; S.drafts = {}; rr(); };

    /* drafts: before = save when a field is left; after = floating save bar */
    const bar = h('div', 'dc-savebar dsh-tavern-card-save', { role: 'status', hidden: true });
    function refreshBar() { const n = Object.keys(S.drafts).length; bar.hidden = !n; bar.textContent = ''; if (n) bar.append(h('span', 'dc-save-n', null, '有 ' + n + ' 处未保存'), h('button', 'dc-btn dc-btn-quiet', { type: 'button', onclick: () => { S.drafts = {}; rr(); } }, '放弃'), h('button', 'dc-btn dc-btn-primary', { type: 'button', onclick: () => { commitAll(); } }, '保存')); }
    function commitAll() { Object.entries(S.drafts).forEach(([k, v]) => commit(k, v)); S.drafts = {}; ctx.toast('已保存'); rr(); }
    function commit(key, v) {
      if (key.startsWith('alt-')) { const i = Number(key.slice(4)); if (v.trim()) c.alt[i] = v; else c.alt.splice(i, 1); }
      else FIELD[key].set(c, v);
    }
    function flushDrafts(ask) { if (!Object.keys(S.drafts).length) return false; if (ask && after) { ctx.confirm('有未保存的修改,放弃并返回?').then((ok) => { if (ok) { S.drafts = {}; S.openId = null; rr(); } }); return true; } commitAll(); return false; }

    // one long text (CardTextFold)
    function fold(key, label, value, onCommitValue) {
      const open = S.folds[key] === true, editing = S.editing === key || (after && open);
      const draft = S.drafts[key];
      const shown = draft !== undefined ? draft : value;
      const preview = String(shown || '').replace(/\s+/g, ' ').trim();
      const wrapEl = h('div', 'dsh-card-fold', { 'data-open': open || null });
      const row = h('div', 'dsh-card-fold-row', null,
        h('button', 'dsh-card-fold-head', { type: 'button', 'aria-expanded': String(open), onclick: () => { S.folds[key] = !open; if (open && S.editing === key) S.editing = null; rr(); } }, glyph('chevRight'), h('span', 'dsh-card-fold-label', null, label), h('span', 'dsh-card-fold-preview', null, open ? '' : preview)),
        open && !editing ? h('button', 'ap-icon-button dsh-card-fold-edit', { type: 'button', 'aria-label': '编辑' + label, title: '编辑', onclick: () => { S.editing = key; rr(); setTimeout(() => { const t = root.querySelector('[data-edit="' + key + '"]'); if (t) t.focus(); }, 0); } }, glyph('edit')) : null);
      wrapEl.append(row);
      if (open) {
        const bodyEl = h('div', 'dsh-card-fold-body');
        if (editing) {
          const ta = h('textarea', 'fork-inline-input dc-ta', { 'data-edit': key, rows: Math.max(3, String(shown || '').split('\n').length + 1), 'aria-label': label, maxlength: 20000 });
          ta.value = shown || '';
          ta.addEventListener('input', () => { S.drafts[key] = ta.value; if (after) refreshBar(); ta.rows = Math.max(3, ta.value.split('\n').length + 1); });
          if (!after) ta.addEventListener('blur', () => { setTimeout(() => { if (S.drafts[key] !== undefined) { onCommitValue(S.drafts[key]); delete S.drafts[key]; } S.editing = null; rr(); }, 0); });
          bodyEl.append(ta);
        } else bodyEl.append(h('div', 'dsh-card-fold-text', { ondblclick: () => { S.editing = key; rr(); setTimeout(() => { const t = root.querySelector('[data-edit="' + key + '"]'); if (t) t.focus(); }, 0); } }, value));
        wrapEl.append(bodyEl);
      }
      return wrapEl;
    }
    const emptyChip = (key, label) => h('div', 'fork-inline-field', { 'data-kind': 'text', 'data-multiline': '', 'data-wide': '' }, h('button', 'fork-inline-chip-add', { type: 'button', title: label, onclick: () => { S.folds[key] = true; S.editing = key; S.drafts[key] = ''; rr(); setTimeout(() => { const t = root.querySelector('[data-edit="' + key + '"]'); if (t) t.focus(); }, 0); } }, ic('plus', 12, 'fork-inline-glyph'), h('span', '', null, label)));
    function F(name) {
      const f = FIELD[name], v = f.get(c);
      return v.trim() || S.drafts[name] !== undefined ? fold(name, f.label, v, (nv) => { f.set(c, nv); }) : emptyChip(name, f.label);
    }

    /* header */
    const worldBooks = (c.worldbooks || []).map((id) => wbById(ctx, id)).filter(Boolean);
    const counts = [worldBooks.length ? worldBooks.length + ' 本世界书' : '', x.graph ? '剧情图 ' + x.graph.nodes.length + ' 阶段' : '', x.packs && x.packs.length ? x.packs.length + ' 个素材包' : '', (1 + c.alt.length) + ' 个开场白'].filter(Boolean).join(' · ');
    const play = h('button', 'ap-primary dsh-card-play' + (after ? ' dc-play' : ''), { type: 'button', onclick: () => ctx.openModal('opening-setup', c.id) }, glyph('play'), h('span', '', null, after ? '新开游玩' : '开始游玩'));
    const more = h('button', 'ap-icon-button dsh-card-more', { type: 'button', 'aria-label': '更多操作', title: '更多操作', 'aria-haspopup': 'menu', onclick: (e) => cardMenu(ctx, S, A, c, e.currentTarget, true) }, glyph('more'));
    const tagEls = (c.tags || []).map((t) => h('span', 'dsh-tavern-card-detail-tag dsh-card-ui-tag', null, t));
    const tagEdit = h('button', 'dsh-card-ui-btn is-ghost is-sm dsh-tavern-card-tag-add', { type: 'button', 'aria-label': (c.tags || []).length ? '修改标签' : '添加标签', title: (c.tags || []).length ? '修改标签' : '添加标签', onclick: (e) => popup(e.currentTarget, 'dsh-tavern-card-tag-pop', function build(el) {
      el.textContent = '';
      allTags(ctx, S).forEach((t) => { const on = (c.tags || []).includes(t); el.append(optBtn(t, (ev) => { ev.stopPropagation(); c.tags = c.tags || []; if (on) c.tags = c.tags.filter((q) => q !== t); else c.tags.push(t); rr(); build(el); }, { role: 'menuitemcheckbox', checked: on, mark: on ? '✓' : '' })); });
      const inp = h('input', 'dsh-card-ui-input dsh-tavern-card-tag-new', { placeholder: '新建标签,回车添加', 'aria-label': '新建标签', maxlength: 40, onclick: (ev) => ev.stopPropagation(), onkeydown: (ev) => { if (ev.key !== 'Enter' || !inp.value.trim()) return; ev.preventDefault(); const t = inp.value.trim(); if (!S.extraTags.includes(t)) S.extraTags.push(t); c.tags = c.tags || []; if (!c.tags.includes(t)) c.tags.push(t); rr(); build(el); } });
      el.append(inp);
    }) }, ic('plus', 13), after || (c.tags || []).length ? null : h('span', '', null, '#添加标签'));
    const head = h('header', 'dsh-card-head', null,
      h('div', 'dsh-card-banner', { 'data-empty': 'true', style: { background: c.cover, opacity: .55 } }),
      h('div', 'dsh-card-title-row', null,
        h('button', 'ap-icon-button dsh-card-back', { type: 'button', 'aria-label': '返回人物卡库', title: '返回人物卡库', onclick: back }, glyph('chevLeft')),
        h('h2', 'dsh-card-name', { title: c.name + '.json' }, h('span', 'dsh-card-name-text', null, c.name), h('button', 'ap-icon-button dsh-card-rename', { type: 'button', 'aria-label': '重命名', title: '重命名', onclick: () => A.rename(c) }, glyph('edit'))),
        more),
      h('div', 'dsh-card-hero', null,
        h('div', 'dsh-card-cover-wrap', null, h('span', 'dsh-card-cover is-empty', { 'aria-hidden': 'true', style: { background: c.cover } }, h('span', '', null, c.name)),
          h('button', 'dsh-card-cover-upload', { type: 'button', 'aria-label': '上传封面或人物卡', title: '上传封面或人物卡', onclick: () => A.cover(c) }, glyph('upload'))),
        h('div', 'dsh-card-side', null, h('span', 'dsh-tavern-card-detail-tags', null, tagEls, tagEdit), h('div', 'dsh-card-counts', null, counts)),
        after ? null : play));

    /* 基本信息 */
    const scriptOptions = (el, close) => {
      if (x.script) el.append(optBtn('未绑定', () => { close(); ctx.confirm('解除剧本《' + x.script.title + '》绑定?\n已有剧本会话保留,新会话将按自由故事推进。').then((ok) => { if (ok) { x.script = null; rr(); } }); }));
      SCRIPT_LIB.forEach((s) => el.append(optBtn(s.title, () => { close(); x.script = s; rr(); }, { note: x.script && x.script.path === s.path ? s.chunkCount + ' 段' : '', role: 'menuitemradio', checked: !!(x.script && x.script.path === s.path) })));
      el.append(optBtn('导入新剧本…', () => { close(); pickFile('.txt,.md', (f, url, text) => { const t = f.name.replace(/\.[^.]+$/, ''); const sc = { title: t, path: 'scripts/' + f.name, chunkCount: Math.max(1, Math.ceil(text.length / 1500)) }; SCRIPT_LIB.push(sc); x.script = sc; ctx.toast('已导入并绑定剧本「' + t + '」(' + sc.chunkCount + ' 段)'); rr(); }); }));
    };
    const scriptField = x.script ? menuField('剧本', x.script.title, scriptOptions, '绑定后,新开的游玩按剧本分段推进;更换或解绑会影响用这张卡的剧本对话。')
      : h('div', 'fork-inline-field', { 'data-kind': 'menu', 'data-wide': '' }, h('button', 'fork-inline-chip-add', { type: 'button', title: '剧本', onclick: (e) => popup(e.currentTarget, 'dsh-card-native-menu', scriptOptions) }, ic('plus', 12, 'fork-inline-glyph'), h('span', '', null, '剧本')));
    const styleVal = x.style, styleText = styleVal === 'global' ? '沿用全局默认' : styleVal ? (SCRIPT_LIB.find((s) => s.path === styleVal) || {}).title || styleVal : '无参考';
    const styleField = menuField('文风参考', styleText, (el, close) => {
      el.append(optBtn('无参考', () => { close(); x.style = ''; rr(); }), optBtn('沿用全局默认', () => { close(); x.style = 'global'; rr(); }, { note: '当前:雾港旧案·连载' }));
      SCRIPT_LIB.forEach((s) => el.append(optBtn(s.title, () => { close(); x.style = s.path; rr(); })));
    }, '默认无参考;也可为此卡选一本小说,或手动选择沿用全局默认。');
    const textFields = ['description', 'personality', 'scenario', 'mes_example', 'system_prompt', 'post_history_instructions', 'creator_notes'].map(F);
    const basicBody = h('div', 'fork-inline-grid dsh-card-fields', { role: 'group', 'aria-label': '基本信息', 'data-columns': '1' }, after ? (x.script ? textFields.concat(scriptField, styleField) : [scriptField].concat(textFields, styleField)) : (() => {
      const all = [scriptField].concat(textFields), isChip = (e) => e && e.querySelector && e.querySelector(':scope > .fork-inline-chip-add');
      const full = all.filter((e) => !isChip(e)), chips = all.filter(isChip);
      return full.concat(styleField, chips.length ? h('div', '', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px', padding: '8px 0 0 24px' } }, chips.map((e) => { e.style.cssText = 'display:block;padding:0;margin:0;width:auto;min-height:0;grid-column:auto'; return e; })) : null);
    })());
    const basic = section(ctx, S, { key: 'basic', id: 'dc-sec-basic', title: '基本信息', body: basicBody });

    /* 世界书 */
    const move = (from, to) => { const a = c.worldbooks; if (to < 0 || to >= a.length || from === to) return; const [m] = a.splice(from, 1); a.splice(to, 0, m); rr(); };
    let dragFrom = -1;
    const wbList = worldBooks.length ? h('ul', 'dsh-tavern-worldbook-list', { role: 'listbox', 'aria-label': '已绑定的世界书' }, worldBooks.map((w, i) => {
      const where = after ? (w.global ? '通用' : (w.cards || []).length + ' 张卡') : ((w.cards || []).length === 1 && w.cards[0] === c.id ? '本卡自带' : w.global ? '通用' : (w.cards || []).length + ' 张卡');
      const li = h('li', 'dsh-tavern-worldbook-row', { role: 'option', 'aria-selected': 'false', tabindex: '0', draggable: worldBooks.length > 1 ? 'true' : null,
        ondragstart: (e) => { dragFrom = i; e.dataTransfer && (e.dataTransfer.effectAllowed = 'move'); li.classList.add('dragging'); }, ondragend: () => li.classList.remove('dragging'),
        ondragover: (e) => { if (dragFrom >= 0) { e.preventDefault(); } }, ondrop: (e) => { e.preventDefault(); if (dragFrom >= 0) { const f = dragFrom; dragFrom = -1; move(f, i); } } },
        h('div', 'dsh-card-fold-row', null,
          worldBooks.length > 1 ? h('span', 'dsh-tavern-worldbook-grip', { 'aria-hidden': 'true', title: '拖动排序' }, ic('grip', 14, 'ap-glyph')) : null,
          h('button', 'dsh-card-fold-head dsh-card-book-link', { type: 'button', title: '在世界书里打开「' + w.name + '」', onclick: () => ctx.openTab('worldbooks', w.id) }, glyph('globe'), h('span', 'dsh-card-book-name', null, w.name), h('span', 'dsh-card-fold-preview', null, where), glyph('open')),
          i === 0 ? h('span', 'fork-help-tip', null, h('button', 'fork-help-tip-face dsh-tavern-worldbook-primary', { type: 'button', 'aria-label': '主书', onclick: (e) => { e.stopPropagation(); popup(e.currentTarget, 'fork-help-tip-body dsh-demo-help', (el) => { el.textContent = '主书:游戏里新建的人物写进这本。' + (worldBooks.length > 1 ? '拖动别的书到第一位,就换成它当主书。' : ''); }); } }, '主书')) : null,
          after && worldBooks.length > 1 ? [h('button', 'ap-icon-button dsh-card-row-icon', { type: 'button', disabled: i === 0, 'aria-label': '上移 ' + w.name, onclick: () => move(i, i - 1) }, ic('chevUp', 16, 'ap-glyph')), h('button', 'ap-icon-button dsh-card-row-icon', { type: 'button', disabled: i === worldBooks.length - 1, 'aria-label': '下移 ' + w.name, onclick: () => move(i, i + 1) }, ic('chevDown', 16, 'ap-glyph'))] : null,
          h('button', 'ap-icon-button dsh-card-row-icon', { type: 'button', title: '解绑', 'aria-label': '解绑「' + w.name + '」', onclick: async () => { if (await ctx.confirm('「' + w.name + '」不再用于这张人物卡,世界书本身不会删除。')) { c.worldbooks = c.worldbooks.filter((q) => q !== w.id); w.cards = (w.cards || []).filter((q) => q !== c.id); rr(); } } }, glyph('close'))));
      return li;
    })) : null;
    const choices = ctx.data.worldbooks.filter((w) => !(c.worldbooks || []).includes(w.id));
    const addBtn = h('button', 'dsh-tavern-worldbook-add-row', { type: 'button', 'aria-label': '绑定世界书', title: '绑定世界书', 'aria-haspopup': 'menu', onclick: (e) => popup(e.currentTarget, 'dsh-tavern-worldbook-add-pop', function build(el, close) {
      el.textContent = '';
      if (!choices.length) { el.append(h('div', 'fork-empty', null, '没有可以绑定的世界书')); return; }
      choices.forEach((w) => el.append(optBtn(w.name, () => { close(); c.worldbooks.push(w.id); w.cards = (w.cards || []).concat(c.id); rr(); }, { note: w.global ? '通用' : (w.cards || []).length + ' 张卡' })));
    }) }, ic('plus', 14, 'fork-inline-glyph'), after ? h('span', '', null, '绑定世界书') : null);
    const wbSec = section(ctx, S, { key: 'wb', id: 'dc-sec-wb', title: '世界书', meta: worldBooks.length, help: '绑定多本时,书里设定互相矛盾,AI 可能会混淆。', body: h('div', 'dsh-tavern-worldbook', null, wbList, addBtn) });

    /* 剧情图 */
    const g = x.graph;
    const graphSec = g ? section(ctx, S, { key: 'graph', id: 'dc-sec-graph', title: '剧情图', meta: g.nodes.length + ' 阶段 · ' + ((g.globalWorldbooks || []).length + g.nodes.filter((n) => n.worldbook).length) + ' 本世界书', help: '本卡使用多阶段剧情图与分阶段世界书,点击右侧按钮在独立的「剧情图」面板中查看完整图谱与世界书内容。',
      body: h('div', 'dsh-sg-summary-card', null, h('div', 'dsh-sg-summary-top', null, h('div', '', null, h('strong', '', null, g.title), h('div', '', { style: { fontSize: '12px', opacity: .75, marginTop: '2px' } }, '全局 ' + (g.globalWorldbooks || []).length + ' 本世界书 · ' + g.nodes.length + ' 个剧情阶段(' + g.nodes.filter((n) => n.worldbook).length + ' 本阶段世界书)')),
        h('button', 'dsh-tavern-btn', { type: 'button', onclick: () => ctx.openTab('story-graph', c.id) }, '打开剧情图面板 ↗')),
        h('div', 'dsh-sg-summary-nodes', null, g.nodes.map((n) => h('span', 'dsh-sg-summary-pill', null, n.title + (n.isEntry ? '(入口)' : n.isTerminal ? '(终局)' : ''))))) }) : null;

    /* 素材包 */
    const packSec = x.packs ? section(ctx, S, { key: 'packs', id: 'dc-sec-packs', title: '素材包', meta: x.packs.length || undefined, help: '这张卡在舞台上用的素材包,在舞台设置里增减。',
      body: x.packs.length ? h('ul', 'dsh-card-packs', { 'aria-label': '素材包' }, x.packs.map((p) => h('li', 'dsh-card-fold-row' + (p.missing ? ' is-missing' : ''), null,
        h('button', 'dsh-card-fold-head', { type: 'button', disabled: p.missing || null, title: p.missing ? '本机没有这个素材包' : '在舞台素材里打开', onclick: () => ctx.openTab('assets', p.id) }, glyph('stage'), h('span', 'dsh-card-book-name', null, p.name), h('span', 'dsh-card-fold-preview', null, p.missing ? '本机没有这个素材包' : p.note))))) : h('div', 'dsh-tavern-worldbook-empty', null, '还没有绑定素材包') }) : null;

    /* 开场白 */
    const alts = c.alt.map((t, i) => fold('alt-' + i, '备选 ' + (i + 1), t, (v) => commit('alt-' + i, v)));
    const greetings = [F('first_mes')].concat(alts, [emptyAlt()]);
    function emptyAlt() { return h('div', 'fork-inline-field', { 'data-kind': 'text', 'data-wide': '' }, h('button', 'fork-inline-chip-add', { type: 'button', onclick: () => { c.alt.push('(新的备选开场白)'); S.folds['alt-' + (c.alt.length - 1)] = true; S.editing = 'alt-' + (c.alt.length - 1); rr(); } }, ic('plus', 12, 'fork-inline-glyph'), h('span', '', null, '备选开场白'))); }
    const greetSec = section(ctx, S, { key: 'greet', id: 'dc-sec-greet', title: '开场白', meta: 1 + c.alt.length, body: h('div', 'fork-inline-grid dsh-card-fields', { role: 'group', 'aria-label': '开场白', 'data-columns': '1' }, greetings) });

    /* 卡内插件 */
    const plugins = x.plugins || [];
    const anyOn = plugins.some((p) => p.enabled);
    const pluginSec = plugins.length ? section(ctx, S, { key: 'plug', id: 'dc-sec-plug', title: '卡内插件', meta: plugins.length, help: '只在这张卡的游戏里生效。插件运行在你的电脑上,只启用信任的作者发布的插件。',
      action: h('button', 'dsh-tavern-btn', { type: 'button', onclick: () => { plugins.forEach((p) => { p.enabled = !anyOn; }); rr(); } }, anyOn ? '停用' : '启用'),
      body: h('ul', 'dsh-card-plugins', { 'aria-label': '卡内插件' }, plugins.map((p) => h('li', 'dsh-card-plugin-row', null,
        h('span', 'dsh-card-plugin-text', null, h('span', 'dsh-card-book-name', null, p.name), p.purpose ? h('span', 'dsh-card-plugin-purpose', null, p.purpose) : null),
        h('span', 'dsh-card-plugin-state' + (p.enabled ? '' : ' off'), null, p.enabled ? '已启用' : '未启用'),
        h('button', 'dsh-tavern-btn', { type: 'button', title: '上传插件的新版本', onclick: () => pickFile('.js,.zip,.json', (f) => ctx.toast('「' + p.name + '」已用「' + f.name + '」比对:演示不解析插件,未发现破坏性变更')) }, '更新…')))) }) : null;

    /* 扩展内容 */
    const E = x.ext, total = E.regex.length + E.helper.length + E.other.length + E.mvu.length;
    const stTitle = (t, n) => n ? h('div', 'dsh-tavern-preset-section-title', null, t + ' · ' + n) : null;
    const tag = (t) => t ? h('span', 'dsh-tavern-prompt-tag', null, t) : null;
    const prow = (role, cls, title, snippet, tags, state, bodyEl) => h('details', 'dsh-tavern-prompt-row ' + cls, null, h('summary', 'dsh-tavern-prompt-head', null, h('span', 'dsh-tavern-prompt-role', null, role), h('span', 'dsh-tavern-prompt-title', null, h('b', '', null, title), h('span', '', null, snippet), h('span', 'dsh-tavern-prompt-tags', null, tags.map(tag))), state), bodyEl);
    const st2 = (on) => h('span', 'dsh-tavern-prompt-state' + (on ? '' : ' off'), null, on ? '已启用' : '已关闭');
    const extPanel = h('div', 'dsh-tavern-card-extensions', null,
      stTitle('正则脚本', E.regex.length), E.regex.map((r) => prow('REGEX', 'role-regex', r.name, r.findRegex, ['位置 ' + r.placement.join(', '), r.promptOnly ? '仅提示词' : '', r.markdownOnly ? '仅 Markdown' : '', r.runOnEdit ? '编辑时运行' : ''], st2(r.enabled),
        h('div', 'dsh-tavern-regex-body', null, h('div', 'dsh-tavern-regex-label', null, '查找正则'), h('pre', 'dsh-tavern-regex-code', null, r.findRegex || '(空)'), h('div', 'dsh-tavern-regex-label', null, '替换内容'), h('pre', 'dsh-tavern-regex-code', null, r.replaceString || '(空)'), h('div', 'dsh-tavern-regex-meta', null, 'placement: [' + r.placement.join(', ') + ']\npromptOnly: ' + r.promptOnly + '\nmarkdownOnly: ' + r.markdownOnly + '\nrunOnEdit: ' + r.runOnEdit)))),
      stTitle('Tavern Helper 脚本', E.helper.length), E.helper.map((s) => prow('SCRIPT', 'role-script', s.name, s.content.replace(/\s+/g, ' ').slice(0, 80), [s.type, s.buttonCount ? s.buttonCount + ' 个按钮' : '', s.chars + ' 字'], st2(s.enabled),
        h('div', 'dsh-tavern-regex-body', null, h('div', 'dsh-tavern-regex-label', null, '脚本内容'), h('pre', 'dsh-tavern-regex-code', null, s.content)))),
      stTitle('MVU 相关资源', E.mvu.length), E.mvu.length ? h('div', 'dsh-tavern-mvu-list', null, E.mvu.map((m) => h('div', 'dsh-tavern-mvu-row', null, h('span', 'dsh-tavern-mvu-kind', null, m.kindLabel), h('span', 'dsh-tavern-mvu-name', { title: m.name }, m.name), h('span', 'dsh-tavern-mvu-state', null, m.enabled ? '已启用' : '已关闭')))) : null,
      stTitle('其他扩展', E.other.length), E.other.map((o) => h('details', 'dsh-tavern-prompt-row role-extension', null, h('summary', 'dsh-tavern-prompt-head', null, h('span', 'dsh-tavern-prompt-role', null, 'EXT'), h('span', 'dsh-tavern-prompt-title', null, h('b', '', null, o.name), h('span', '', null, o.type + ' · ' + o.chars + ' 字')), h('span', 'dsh-tavern-mvu-state', null, '只读')), h('pre', 'dsh-tavern-prompt-content', null, o.text))),
      total === 0 ? h('div', 'dsh-tavern-worldbook-empty', null, '这张人物卡没有可展示的扩展内容') : null);
    const extSec = total ? section(ctx, S, { key: 'ext', id: 'dc-sec-ext', title: '扩展内容', meta: total, defaultFolded: true, help: '只读:卡里的正则、脚本和其他扩展,这里不执行。', body: extPanel }) : null;

    /* assemble (source order) */
    sect.append(head);
    if (after) {
      const secs = [['dc-sec-basic', '基本'], ['dc-sec-wb', '世界书'], graphSec && ['dc-sec-graph', '剧情图'], packSec && ['dc-sec-packs', '素材包'], ['dc-sec-greet', '开场白'], pluginSec && ['dc-sec-plug', '插件'], extSec && ['dc-sec-ext', '扩展']].filter(Boolean);
      sect.append(h('nav', 'dc-jump', { 'aria-label': '章节' }, secs.map(([id, l]) => h('button', 'dc-chip', { type: 'button', onclick: () => { const t = root.querySelector('#' + id); if (t) { const k = id.replace('dc-sec-', ''); if (S.secFolded[k] || (id === 'dc-sec-ext' && S.secFolded.ext === undefined)) { S.secFolded[k] = false; rr(); setTimeout(() => { const t2 = root.querySelector('#' + id); t2 && t2.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 0); } else t.scrollIntoView({ block: 'start', behavior: 'smooth' }); } } }, l))));
    }
    [basic, wbSec, graphSec, packSec, greetSec, pluginSec, extSec].forEach((s) => s && sect.append(s));
    if (after) sect.append(h('div', 'dc-playbar', null, play, h('button', 'dc-ib dc-ib-lg', { type: 'button', 'aria-label': '更多操作', 'aria-haspopup': 'menu', onclick: (e) => cardMenu(ctx, S, A, c, e.currentTarget, true) }, ic('more', 20))));
    sect.append(bar); refreshBar();
    sect.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented && e.target === sect) back(); });
  }

  /* ---------- tab ---------- */
  D.register({
    id: 'cards', title: '人物卡库',
    render(root, ctx, arg) {
      const S = st(ctx);
      if (typeof arg === 'string' && arg && S.lastArg !== arg) { S.openId = arg; S.lastArg = arg; }
      closePop();
      if (!S.colAuto) { const rw = root.clientWidth || window.innerWidth; S.colAuto = true; S.columns = rw < 560 ? 2 : 3; }
      root.textContent = '';
      root.classList.add('demo-cards');
      const A = cardActions(ctx, S);
      const c = S.openId && byId(ctx, S.openId);
      if (S.openId && !c) S.openId = null;
      if (c) renderDetail(root, ctx, S, A, c); else renderList(root, ctx, S, A);
    }
  });

  /* ---------- CSS ---------- */
  D.css(`
.demo-cards{min-height:0;height:100%;overflow:auto;position:relative}
.demo-cards .fork-inline-pop{background:var(--dsh-ui-surface-raised,var(--dsh-ui-surface,#fff));color:var(--dsh-ui-text,#222);border:1px solid var(--dsh-ui-border,rgba(0,0,0,.14));border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.22);padding:4px;min-width:170px;max-width:min(320px,92vw);max-height:70vh;overflow:auto}
.fork-inline-pop{background:var(--dsh-ui-surface-raised,var(--dsh-ui-surface,#fff));color:var(--dsh-ui-text,#222);border:1px solid var(--dsh-ui-border,rgba(0,0,0,.14));border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.22);padding:4px;min-width:170px;max-width:min(320px,92vw);max-height:70vh;overflow:auto}
.fork-inline-pop .fork-inline-option{display:flex;align-items:center;gap:8px;width:100%;text-align:left;background:transparent;color:inherit;border:0;border-radius:6px;padding:7px 10px;font:inherit;cursor:pointer}
.fork-inline-pop .fork-inline-option:hover,.fork-inline-pop .fork-inline-option:focus-visible{background:var(--dsh-ui-hover,rgba(127,127,127,.15))}
.fork-inline-pop .fork-inline-option.is-danger{color:var(--dsh-ui-error,#c0392b)}
.fork-inline-pop .dsh-tavern-card-menu-label{flex:1}
.dsh-demo-help{padding:8px 10px;font-size:13px;line-height:1.5;max-width:260px}
.demo-cards-input{width:100%;box-sizing:border-box;font-size:16px}
body:not(.demo-after) .demo-cards .dsh-tavern-card-search{position:relative;display:flex;align-items:center;gap:6px;padding:0 8px}body:not(.demo-after) .demo-cards .dsh-tavern-card-search-icon{position:static;flex:none;display:inline-flex}body:not(.demo-after) .demo-cards .dsh-tavern-card-search-input{flex:1;min-width:0;padding-left:0;border:0;background:transparent;outline:0}
.demo-cards .dc-ta{width:100%;box-sizing:border-box;font:inherit;font-size:16px;line-height:1.55;min-height:80px;resize:vertical;background:var(--dsh-ui-surface-lowest,#fff);color:var(--dsh-ui-text,#222);border:1px solid var(--dsh-ui-border,rgba(0,0,0,.2));border-radius:8px;padding:8px 10px}
.demo-cards .dsh-card-cover.is-empty{color:#fff}.demo-cards .dsh-tavern-card-placeholder-glyph{color:#fff;font-size:40px;font-weight:700;margin:auto;text-shadow:0 2px 8px rgba(0,0,0,.35)}
.demo-cards .dsh-tavern-worldbook-row.dragging{opacity:.45}
.demo-cards .dc-savebar{position:sticky;bottom:12px;margin:12px auto 0;width:max-content;max-width:94%;display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:14px;background:var(--dsh-ui-surface-raised,var(--dsh-ui-surface,#fff));color:var(--dsh-ui-text,#222);border:1px solid var(--dsh-ui-border,rgba(0,0,0,.2));box-shadow:0 8px 24px rgba(0,0,0,.25);z-index:20}
.demo-cards .dc-savebar[hidden]{display:none}
body:not(.demo-after) .demo-cards .dsh-tavern-card-grid-item{position:relative;border-radius:10px;overflow:hidden;background:var(--dsh-ui-surface,#faf7f4);border:1px solid var(--dsh-ui-border,rgba(0,0,0,.12))}
body:not(.demo-after) .demo-cards .dsh-tavern-card-grid-cover.placeholder{background:linear-gradient(180deg,#f1dfd8,#f8f0ec 80%)!important}
body:not(.demo-after) .demo-cards .dsh-tavern-card-placeholder-glyph{margin-top:34px!important;color:#8a7b73;font-family:Georgia,'Times New Roman',serif;font-size:44px;text-shadow:none}
body:not(.demo-after) .demo-cards .dsh-tavern-card-overlay{background:none!important;color:var(--dsh-ui-text,#222)}
body:not(.demo-after) .demo-cards .dsh-tavern-card-grid-name{color:var(--dsh-ui-text,#222);text-shadow:none;font-weight:700;font-size:12px}
body:not(.demo-after) .demo-cards .dsh-tavern-card-grid-corner{opacity:1!important;visibility:visible!important;display:flex!important;gap:2px;position:absolute;top:6px;right:6px;padding:2px;border-radius:8px;background:var(--dsh-ui-surface,#fff);box-shadow:0 1px 3px rgba(0,0,0,.15)}
body:not(.demo-after) .demo-cards .dsh-tavern-card-corner-btn{width:24px;height:24px;min-width:0;padding:0;color:var(--dsh-ui-text,#222)}
body:not(.demo-after) .demo-cards .dsh-tavern-library-head-actions{display:none}
html[data-dsh-color-scheme=dark] body:not(.demo-after) .demo-cards .dsh-tavern-card-grid-cover.placeholder{background:linear-gradient(180deg,#4a3a34,#2b2523 80%)!important}
html[data-dsh-color-scheme=dark] body:not(.demo-after) .demo-cards .dsh-tavern-card-placeholder-glyph{color:#d9c8bf}
html[data-dsh-color-scheme=dark] body:not(.demo-after) .demo-cards .dsh-tavern-card-grid-name,html[data-dsh-color-scheme=dark] body:not(.demo-after) .demo-cards .dsh-tavern-card-script-tag{color:#f2ece8!important}
body:not(.demo-after) .demo-cards .dsh-tavern-library-head,body:not(.demo-after) .demo-cards .dsh-tavern-library-toolbar{flex-wrap:wrap;min-width:0}
body:not(.demo-after) .demo-cards .dsh-tavern-card-organization{flex-wrap:wrap;gap:6px}body:not(.demo-after) .demo-cards .dsh-tavern-card-search{flex:1 1 110px;min-width:110px}
`);

  D.afterCss(`
body.demo-after .demo-cards{--dc-bg:var(--dsh-ui-surface,#fff);--dc-fg:var(--dsh-ui-text,#222);--dc-mut:var(--dsh-ui-text-secondary,#666);--dc-line:var(--dsh-ui-border,rgba(0,0,0,.14));--dc-acc:var(--dsh-ui-accent,#b5502f);--dc-onacc:var(--dsh-ui-on-accent,#fff);--dc-soft:var(--dsh-ui-accent-soft,rgba(181,80,47,.12));--dc-sunk:var(--dsh-ui-surface-sunken,rgba(127,127,127,.1))}
body.demo-after .dc-list{padding:0 16px 96px;max-width:1100px;margin:0 auto}
body.demo-after .dc-list .dsh-tavern-status-head{display:flex;align-items:baseline;gap:8px;padding:16px 0 8px}
body.demo-after .dc-count{color:var(--dc-mut);font-size:13px}
body.demo-after .dc-bar{position:sticky;top:0;z-index:10;background:var(--dc-bg);padding:8px 0 10px;display:flex;flex-direction:column;gap:8px;border-bottom:1px solid var(--dc-line)}
body.demo-after .dc-bar-row{display:flex;gap:8px;align-items:center}
body.demo-after .dc-search{flex:1;min-width:0;display:flex;align-items:center;gap:8px;min-height:44px;padding:0 12px;border:1px solid var(--dc-line);border-radius:12px;background:var(--dsh-ui-surface-lowest,var(--dc-bg));color:var(--dc-fg)}
body.demo-after .dc-search input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:inherit;font:inherit;font-size:16px;min-height:42px}
body.demo-after .dc-search button{border:0;background:transparent;color:var(--dc-mut);min-width:32px;min-height:32px;cursor:pointer}
body.demo-after .dc-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--dc-line);background:var(--dc-bg);color:var(--dc-fg);font:inherit;font-size:14px;cursor:pointer;transition:transform .12s}
body.demo-after .dc-btn:active,body.demo-after .dc-ib:active,body.demo-after .dc-chip:active,body.demo-after .dc-play:active{transform:scale(.97)}
body.demo-after .dc-btn-quiet{border-color:transparent;background:var(--dc-sunk)}
body.demo-after .dc-btn.is-on,body.demo-after .dc-btn-quiet.is-on{background:var(--dc-acc);color:var(--dc-onacc);border-color:var(--dc-acc)}
body.demo-after .dc-btn-primary{background:var(--dc-acc);color:var(--dc-onacc);border-color:var(--dc-acc)}
body.demo-after .dc-chips,body.demo-after .dc-jump{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px 0}
body.demo-after .dc-chip{flex:none;display:inline-flex;align-items:center;gap:4px;min-height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--dc-line);background:var(--dc-bg);color:var(--dc-fg);font:inherit;font-size:14px;cursor:pointer;transition:transform .12s}
body.demo-after .dc-chip.is-on{background:var(--dc-acc);border-color:var(--dc-acc);color:var(--dc-onacc)}
body.demo-after .dc-bar-sub{justify-content:space-between;flex-wrap:wrap}
body.demo-after .dc-bar,body.demo-after .dc-list,body.demo-after .dc-bar-row{min-width:0;max-width:100%;box-sizing:border-box}
body.demo-after .dc-bar-row:first-child{flex-wrap:wrap}
body.demo-after .dc-bar-row .dc-search{flex:1 1 140px}
body.demo-after .dc-btn{white-space:nowrap}
body.demo-after .dc-sort{display:flex;align-items:center;gap:6px;color:var(--dc-mut);font-size:13px}
body.demo-after .dc-sort select{min-height:44px;font:inherit;font-size:16px;border:1px solid var(--dc-line);border-radius:12px;background:var(--dc-bg);color:var(--dc-fg);padding:0 10px}
body.demo-after .dc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:16px 12px;padding-top:16px}
body.demo-after .dc-tile{display:flex;flex-direction:column;gap:6px;min-width:0}
body.demo-after .dc-cover{position:relative;display:flex;align-items:center;justify-content:center;aspect-ratio:3/4;width:100%;border:0;border-radius:14px;cursor:pointer;color:#fff;overflow:hidden;padding:0;transition:transform .15s}
body.demo-after .dc-cover:active{transform:scale(.97)}
body.demo-after .dc-tile.is-sel .dc-cover{outline:3px solid var(--dc-acc);outline-offset:2px}
body.demo-after .dc-initial{font-size:44px;font-weight:700;text-shadow:0 2px 10px rgba(0,0,0,.35)}
body.demo-after .dc-badge{position:absolute;left:8px;bottom:8px;display:inline-flex;gap:4px;align-items:center;font-size:12px;padding:3px 8px;border-radius:999px;background:rgba(20,20,20,.72);color:#fff}
body.demo-after .dc-check{position:absolute;right:8px;top:8px;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(20,20,20,.6);color:#fff;border:2px solid #fff}
body.demo-after .dc-tile.is-sel .dc-check{background:var(--dc-acc)}
body.demo-after .dc-foot{display:flex;align-items:center;gap:2px;min-width:0}
body.demo-after .dc-meta{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;text-align:left;background:transparent;border:0;padding:4px 0;color:var(--dc-fg);font:inherit;cursor:pointer}
body.demo-after .dc-meta b{font-size:15px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
body.demo-after .dc-meta small{font-size:12px;color:var(--dc-mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
body.demo-after .dc-cwrap{position:relative}body.demo-after .dc-acts{position:absolute;top:6px;right:6px;display:flex;gap:4px}body.demo-after .dc-acts .dc-ib{background:rgba(20,20,20,.62);color:#fff;border-radius:50%}body.demo-after .dc-acts .dc-ib.is-on{color:#ffd36b}body.demo-after .dc-ib{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:40px;min-height:40px;border:0;border-radius:10px;background:transparent;color:var(--dc-mut);cursor:pointer;transition:transform .12s}
body.demo-after .dc-ib.is-on{color:var(--dc-acc)}
@media(pointer:coarse){body.demo-after .dc-ib{min-width:44px;min-height:44px}}
body.demo-after .dc-ib-lg{min-width:48px;min-height:48px;border:1px solid var(--dc-line);background:var(--dc-bg);color:var(--dc-fg)}
body.demo-after .dc-dock{position:sticky;bottom:12px;z-index:15}
body.demo-after .dc-dock .dsh-tavern-card-batch{background:var(--dc-bg);color:var(--dc-fg);border:1px solid var(--dc-line);border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.25);padding:6px;flex-wrap:wrap}
body.demo-after .dc-dock .dsh-card-ui-btn{min-height:44px;color:inherit}
/* detail */
body.demo-after .dc-detail{padding-bottom:96px}
body.demo-after .dc-detail .dsh-card-detail{max-width:860px;margin:0 auto;padding:0 12px}
body.demo-after .dc-jump{position:sticky;top:0;z-index:9;background:var(--dc-bg);padding:8px 0;margin:0 -12px;padding-left:12px;padding-right:12px;border-bottom:1px solid var(--dc-line)}
body.demo-after .dc-detail .ap-section{background:var(--dc-bg);color:var(--dc-fg);border:1px solid var(--dc-line);border-radius:14px;margin:12px 0;padding:4px 12px}
body.demo-after .dc-detail .ap-section-toggle{min-height:48px}
body.demo-after .dc-detail .dsh-card-fold-head{min-height:48px}
body.demo-after .dc-detail .dsh-card-row-icon,body.demo-after .dc-detail .ap-icon-button,body.demo-after .dc-detail .dsh-card-fold-edit{min-width:44px;min-height:44px}
body.demo-after .dc-detail .dsh-tavern-worldbook-add-row{min-height:48px;width:100%;display:flex;align-items:center;justify-content:center;gap:6px;border:1px dashed var(--dc-line);border-radius:12px;background:transparent;color:var(--dc-fg);font:inherit;cursor:pointer}
body.demo-after .dc-detail .fork-inline-chip-add{min-height:44px;color:var(--dc-fg)}
body.demo-after .dc-detail .fork-inline-trigger{min-height:44px}
body.demo-after .dc-playbar{position:sticky;bottom:0;z-index:12;display:flex;gap:8px;align-items:center;padding:10px 12px;margin:0 -12px;background:var(--dc-bg);border-top:1px solid var(--dc-line)}
body.demo-after .dc-play{flex:1;min-height:48px;border-radius:12px;font-size:16px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:8px;background:var(--dc-acc);color:var(--dc-onacc);border:0;cursor:pointer;transition:transform .12s}
body.demo-after .dc-play .ap-glyph{fill:currentColor}
body.demo-after .dc-detail .dc-savebar{bottom:72px}
body.demo-after .dc-detail .dc-save-n{font-size:13px;color:var(--dc-fg)}
body.demo-after .dc-jump{width:100%;box-sizing:border-box;min-width:0;grid-column:1/-1;margin:8px 0;height:auto!important;min-height:48px;flex:none;align-items:center;padding:4px 0}
body.demo-after .dc-jump{border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;outline:0!important}
body.demo-after .dc-jump .dc-chip{flex:none;min-height:40px}
@media(min-width:1024px){body.demo-after .dc-playbar{margin:16px -12px 0}body.demo-after .dc-play{flex:1}}
`);
})();
