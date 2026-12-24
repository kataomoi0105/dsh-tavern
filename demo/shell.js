// Shell: three-column app frame, before/after toggle, responsive sheet. Builds on stub-ctx.js.
(function () {
  const D = window.DemoTabs, h = D.h;
  const TABS = [
    ['conversation-settings', '本局设置'], ['story-transcript', '故事历史'], ['status', '酒馆状态'], ['cards', '人物卡库'], ['worldbooks', '世界书库'], ['presets', '预设'],
    ['story-graph', '剧情图'], ['player-personas', '人设管理'], ['resources', '剧本库'], ['transfer', '导出与导入'], ['skills', 'Skill 库'],
    ['bubbles', '舞台设置'], ['stage-config', '舞台引擎'], ['guide-library', 'Guide 库'], ['regex-library', '正则库'], ['card-memory', '改卡记忆'],
    ['card-scripts', '卡片脚本'], ['system-prompts', '系统提示词'],
  ];
  const EXTRA = [['start', '开始'], ['stage-assets', '舞台素材'], ['files', '文件'], ['attachment-preview', '附件预览'], ['git', 'Git'], ['tasks', '任务管理'], ['side-chat', '侧边对话(beta)'], ['fate-dice', '命运之骰'], ['narrative-damper', '叙事阻尼器'], ['plot-compass', '剧情罗盘'], ['story-director', '侧边导演']];
  const TITLE = Object.fromEntries(TABS.concat(EXTRA));
  const START_GROUPS = [
    ['本局', [['status', '酒馆状态'], ['conversation-settings', '本局设置']]],
    ['资料库', [['cards', '人物卡库'], ['worldbooks', '世界书库'], ['presets', '预设'], ['player-personas', '人设管理']]],
    ['其他资料', [['guide-library', 'Guide 库'], ['card-memory', '改卡记忆'], ['regex-library', '正则库'], ['resources', '剧本库'], ['skills', 'Skill 库']]],
    ['舞台装置', [['bubbles', '舞台设置'], ['stage-assets', '舞台素材'], ['stage-config', '舞台引擎']]],
    ['插件', [['fate-dice', '命运之骰'], ['narrative-damper', '叙事阻尼器'], ['plot-compass', '剧情罗盘'], ['story-director', '侧边导演']]],
    ['其他', [['transfer', '导出与导入'], ['files', '文件'], ['card-scripts', '卡片脚本'], ['attachment-preview', '附件预览'], ['git', 'Git'], ['tasks', '任务管理'], ['side-chat', '侧边对话(beta)']]],
  ];
  const TILE_COLOR = { files: '#f59e0b', git: '#2f9e6b', tasks: '#f59e0b' };
  const ICON = {
    'fate-dice': '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 3v18M4 7.5l8 4.5 8-4.5"/>', 'narrative-damper': '<path d="M9 3h6M10 3v3l-3 4v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9l-3-4V3"/><path d="M8 12h8"/>', 'plot-compass': '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', 'story-director': '<rect x="3.5" y="8" width="17" height="11" rx="2"/><path d="M3.5 8l2-4h4l-2 4M10 8l2-4h4l-2 4"/>',
    'status': '<path d="M4 16a8 8 0 1 1 16 0M12 16l4-5"/>', 'conversation-settings': '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
    'stage-config': '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
    'player-personas': '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>', 'cards': '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>',
    'presets': '<path d="M5 7h14M5 12h14M5 17h9"/><circle cx="17" cy="17" r="2"/>', 'system-prompts': '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>', 'card-scripts': '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>',
    'resources': '<path d="M3.5 7.5a2 2 0 0 1 2-2H10l2 2.5h6.5a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>', 'skills': '<path d="M12 3l2.5 5.5L20 9.3l-4 4 1 5.7-5-2.8L7 19l1-5.7-4-4 5.5-.8z"/>',
    'worldbooks': '<path d="M12 6.3C9.6 4.2 6 3.9 3.5 4.6v13c2.5-.7 6.1-.4 8.5 1.7 2.4-2.1 6-2.4 8.5-1.7v-13c-2.5-.7-6.1-.4-8.5 1.7zM12 6.3v13"/>',
    'start': '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', 'stage-assets': '<rect x="4" y="4.5" width="16" height="4" rx="1"/><path d="M5.5 8.5V19h13V8.5M10 12.5h4"/>', 'files': '<path d="M3.5 7.5a2 2 0 0 1 2-2H10l2 2.5h6.5a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2zM3.5 11h17"/>',
    'attachment-preview': '<path d="M3.5 7.5a2 2 0 0 1 2-2H10l2 2.5h6.5a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>', 'git': '<circle cx="12" cy="12" r="2.5"/><path d="M12 3v6.5M12 14.5V21"/>', 'tasks': '<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8zM3.5 12l8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5"/>', 'side-chat': '<path d="M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-3 3v-3H4zM19 10h1a1 1 0 0 1 1 1v7l-2.5-2H12"/>',
    'story-graph': '<circle cx="12" cy="5.5" r="2.5"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/><path d="M12 8v3M12 11c0 2.2-6.5 1.8-6.5 5M12 11c0 2.2 6.5 1.8 6.5 5"/>',
    'transfer': '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/>', 'bubbles': '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-4 4v-4H6a2 2 0 0 1-2-2z"/>',
    'guide-library': '<path d="M6 3.5h11a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5zM8.5 8h7M8.5 12h7"/>', 'regex-library': '<path d="M12 5v9M8 7l8 5M16 7l-8 5"/><circle cx="12" cy="18" r="1.2"/>', 'card-memory': '<path d="M6 3.5h11a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5zM8.5 3.5v17M12.5 3.5v6.5l2-1.4 2 1.4V3.5"/>',
  };
  const icon = (id, s) => h('span', '', { html: `<svg viewBox="0 0 24 24" width="${s || 16}" height="${s || 16}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[id] || '<rect x="5" y="5" width="14" height="14" rx="3"/>'}</svg>` });
  const sv = (d, s) => h('span', '', { html: `<svg viewBox="0 0 24 24" width="${s || 16}" height="${s || 16}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>` });

  const q = new URLSearchParams(location.hash.replace(/^#/, ''));
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const wide = () => matchMedia('(min-width:1024px)').matches;

  async function boot() {
    let list = [];
    try { list = await (await fetch('areas.json')).json(); } catch (e) {}
    list = ['areas/left-sidebar.js', ...list];
    for (const src of list) await new Promise((res) => { const s = document.createElement('script'); s.src = src; s.onload = s.onerror = res; document.head.append(s); });
    start();
  }

  function start() {
    const ctx = DemoCtx.create();
    window.demoCtx = ctx;
    if (window.DemoKit && DemoKit.initSettings) DemoKit.initSettings(ctx);
    const S = { tabs: ['conversation-settings', 'status'], active: 'status', sheetH: 55 };
    const roots = {};
    const app = document.getElementById('app');
    const left = h('aside', 'demo-left'), center = h('main', 'demo-center'), right = h('aside', 'demo-right');
    const shell = h('div', 'demo-shell r-hidden-x', null, left, h('div', 'demo-grip g-l', { 'aria-hidden': 'true' }), center, h('div', 'demo-grip g-r', { 'aria-hidden': 'true' }), right, h('div', 'demo-scrim', { onclick: () => closeDrawer() }));
    app.append(shell);
    const grips = shell.querySelectorAll('.demo-grip');

    // ---- before / after, scheme
    function setAfter(v, silent) { document.body.classList.toggle('demo-after', !!v); LS('demo-after', v ? '1' : '0'); if (!silent) { renderTop(); ctx.rerender(); } }
    function setScheme(s, silent) { document.documentElement.setAttribute('data-dsh-color-scheme', s); document.body.toggleAttribute('data-ds-dark-theme', s === 'dark'); LS('demo-scheme', s); if (!silent) { renderTop(); ctx.rerender(); } }
    ctx.setColorScheme = (s) => setScheme(s);
    ctx.toggleLeft = () => { shell.classList.toggle('left-off'); left.style.display = shell.classList.contains('left-off') ? 'none' : ''; };

    // ---- left
    function renderLeft() { DemoAreas.leftSidebar.render(left, ctx); }
    function closeDrawer() { shell.classList.remove('drawer'); }
    ctx.closeDrawer = closeDrawer;

    // ---- centre
    const top = h('div', 'demo-top'), chat = h('div', 'demo-chat');
    center.append(top, chat);
    function renderChat() {
      const sess = ctx.data.sessions.find((s) => s.id === (ctx.state.side && ctx.state.side.active)) || ctx.data.sessions[0];
      ctx.state.currentSession = sess;
      chat.textContent = '';
      if (D.chat && D.chat.render) D.chat.render(chat, ctx);
      else chat.append(h('div', 'demo-ph', null, '对话区(chat.js 未加载)'));
    }
    function menu(anchor, items) {
      document.querySelectorAll('.demo-menu').forEach((m) => m.remove());
      const m = h('div', 'demo-menu'); document.body.append(m);
      items.forEach((it) => { if (it.head) return m.append(h('h6', '', null, it.head)); m.append(h('button', '', { onclick: () => { m.remove(); it.run(); } }, it.icon || '', it.label, it.na ? h('span', 'na', null, '未实现') : null)); });
      const r = anchor.getBoundingClientRect(), mw = m.offsetWidth, mh = m.offsetHeight;
      m.style.left = Math.max(8, Math.min(innerWidth - mw - 8, r.right - mw)) + 'px';
      m.style.top = (r.bottom + 6 + mh > innerHeight ? Math.max(8, r.top - mh - 6) : r.bottom + 6) + 'px';
      setTimeout(() => document.addEventListener('mousedown', function f(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('mousedown', f); } }), 0);
      return m;
    }
    function renderTop() {
      top.textContent = '';
      const after = ctx.isAfter(), dark = document.documentElement.getAttribute('data-dsh-color-scheme') === 'dark';
      const sess = ctx.state.currentSession;
      const demoBtn = h('button', 'demo-ib', { title: '这个 demo 里还没做的', 'aria-label': 'demo 菜单', onclick: (e) => {
        const items = [{ head: '这个 demo 里还没做的' }];
        if (!ctx.stubs.length) items.push({ label: '(暂无记录,点点看)', run() {} });
        [...new Set(ctx.stubs)].slice(-14).forEach((l) => items.push({ label: l, na: 1, run() {} }));
        menu(e.currentTarget, items);
      } }, sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5" />'));
      top.append(
        h('button', 'demo-ib demo-burger', { 'aria-label': '打开侧栏', onclick: () => shell.classList.add('drawer') }, sv('<path d="M4 7h16M4 12h16M4 17h16"/>', 18)),
        h('span', 'sp'),
        h('div', 'demo-seg', { role: 'group', 'aria-label': '版本' }, h('button', after ? '' : 'on', { 'aria-pressed': String(!after), onclick: () => setAfter(false) }, '原版'), h('button', after ? 'on' : '', { 'aria-pressed': String(after), onclick: () => setAfter(true) }, '改进版')),
        h('button', 'demo-ib', { title: dark ? '切换浅色' : '切换深色', 'aria-label': '明暗', onclick: () => setScheme(dark ? 'light' : 'dark') }, sv(dark ? '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>' : '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>')),
        demoBtn);
    }

    // ---- right panel
    const handle = h('div', 'demo-sheet-handle', { 'aria-label': '拖动调整高度' }, h('i'));
    const tabs = h('div', 'demo-tabs', { role: 'tablist' }), panel = h('div', 'demo-panel');
    const bar = h('div', 'demo-tabbar');
    right.append(handle, bar, panel);
    function fade() { const e = 2; tabs.classList.toggle('of-l', tabs.scrollLeft > e); tabs.classList.toggle('of-r', tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - e); const ov = bar.querySelector('.demo-ovf'); if (ov) ov.hidden = tabs.scrollWidth <= tabs.clientWidth + e; }
    tabs.addEventListener('scroll', fade, { passive: true }); addEventListener('resize', fade);
    tabs.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { tabs.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    function renderBar() {
      tabs.textContent = '';
      for (const id of S.tabs) tabs.append(h('button', 'demo-tab' + (id === S.active ? ' on' : ''), { role: 'tab', 'aria-selected': String(id === S.active), 'data-tab': id, onclick: () => activate(id) },
        icon(id, 15), TITLE[id] || id, h('span', 'x', { role: 'button', 'aria-label': '关闭 ' + (TITLE[id] || id), onclick: (e) => { e.stopPropagation(); closeTab(id); } }, '×')));
      const on = tabs.querySelector('.on'); if (on) setTimeout(() => { on.scrollIntoView({ inline: 'nearest', block: 'nearest' }); fade(); }, 0);
      setTimeout(fade, 50);
      bar.textContent = '';
      const after = ctx.isAfter();
      const full = h('button', 'demo-ib demo-btn-full', { title: '全屏', 'aria-label': '全屏', onclick: () => { shell.classList.toggle('r-full'); } }, sv('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'));
      const col = h('button', 'demo-ib', { title: '收起', 'aria-label': '收起', onclick: () => collapse() }, sv('<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M14.5 4.5v15"/>'));
      const plus = h('button', 'demo-ib', { title: '打开标签', 'aria-label': '添加标签', onclick: (e) => after ? menu(e.currentTarget, TABS.filter(([id]) => !S.tabs.includes(id)).map(([id, t]) => ({ icon: icon(id, 15), label: t, na: !D.reg.tabs[id], run: () => openTab(id) }))) : openTab('start') }, sv('<path d="M12 5v14M5 12h14"/>', 16));
      const ovf = h('button', 'demo-ib demo-ovf', { hidden: true, title: '全部标签', 'aria-label': '全部标签', onclick: (e) => menu(e.currentTarget, S.tabs.map((id) => ({ icon: icon(id, 15), label: (id === S.active ? '✓ ' : '') + (TITLE[id] || id), run: () => { activate(id); const b = tabs.querySelector('[data-tab="' + id + '"]'); if (b) b.scrollIntoView({ inline: 'center', block: 'nearest' }); } }))) }, sv('<path d="M6 9l6 6 6-6"/>'));
      if (after) bar.append(tabs, ovf, plus, full, col);
      else bar.append(tabs, ovf, plus, h('span', 'demo-bar-sp'),
        h('button', 'demo-ib demo-btn-split', { title: '分屏', 'aria-label': '分屏', 'aria-pressed': String(!!S.split), onclick: () => { S.split = !S.split; if (S.split && S.tabs.length < 2) { S.split = false; ctx.toast('先再打开一个标签,才能分屏'); } show(); renderBar(); } }, sv('<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M12 4.5v15"/>')), full, col);
    }
    D.register({ id: 'start', title: '开始', render(root, c) {
      root.textContent = '';
      root.append(h('div', 'demo-start', null, START_GROUPS.map(([g, items]) => h('div', '', null, h('h4', '', null, g),
        h('div', 'demo-start-grid', null, items.map(([id, t]) => h('button', 'demo-tile', { type: 'button', 'data-start': id, style: TILE_COLOR[id] ? { '--tc': TILE_COLOR[id] } : null, onclick: () => { if (!D.reg.tabs[id]) ctx.stub(t); openTab(id); } }, h('i', '', null, icon(id, 18)), t)))))));
    } });
    function mountInto(id, arg) {
      let r = roots[id];
      if (!r) { r = roots[id] = h('div', 'demo-tabroot', { role: 'tabpanel', 'data-demo-tab': id }); panel.append(r); }
      const def = D.reg.tabs[id];
      r.textContent = '';
      if (!def) { r.append(h('div', 'demo-unimpl', null, h('b', '', null, TITLE[id] || id), '未实现')); return; }
      def.render(r, ctx, arg);
    }
    function openTab(id, arg) {
      if (!TITLE[id] && !D.reg.tabs[id]) return;
      if (!S.tabs.includes(id)) S.tabs.push(id);
      if (S.active !== id) S.prev = S.active; S.active = id; shell.classList.remove('r-hidden', 'r-full'); if (!wide()) { shell.classList.add('sheet'); applySheet(); }
      mountInto(id, arg); renderBar(); show();
    }
    ctx._openTab = openTab;
    function show() {
      const other = S.split ? (S.tabs.includes(S.prev) && S.prev !== S.active ? S.prev : S.tabs.find((t) => t !== S.active)) : null;
      if (other && !roots[other]) mountInto(other);
      panel.classList.toggle('demo-split', !!other);
      for (const [id, r] of Object.entries(roots)) r.hidden = !S.tabs.includes(id) || !(id === S.active || id === other);
    }
    function activate(id) { if (S.active !== id) S.prev = S.active; S.active = id; if (!roots[id]) mountInto(id); show(); renderBar(); }
    function closeTab(id) {
      const i = S.tabs.indexOf(id); S.tabs.splice(i, 1);
      if (roots[id]) { roots[id].remove(); delete roots[id]; }
      if (S.active === id) S.active = S.tabs[Math.min(i, S.tabs.length - 1)] || null;
      if (S.active && !roots[S.active]) mountInto(S.active);
      if (!S.tabs.length) panel.append(roots._e = h('div', 'demo-empty', null, '点右上 ＋ 打开标签'));
      if (S.tabs.length && roots._e) { roots._e.remove(); delete roots._e; }
      show(); renderBar();
    }
    function collapse() { if (wide()) shell.classList.add('r-hidden'); else shell.classList.remove('sheet'); shell.classList.remove('r-full'); }

    D.css('.demo-panel.demo-split{display:grid;grid-template-columns:1fr 1fr;gap:1px}.demo-panel.demo-split>.demo-tabroot{min-width:0;overflow:auto;position:relative;inset:auto}.demo-panel.demo-split{overflow:hidden}.demo-panel.demo-split>.demo-tabroot[hidden]{display:none}.demo-btn-split[aria-pressed=true]{background:var(--dsw-alias-interactive-bg-active,rgba(128,128,128,.2))}');
    // ---- sheet / resize
    function applySheet() { right.style.setProperty('--sheet-h', S.sheetH + '%'); }
    let drag = null;
    handle.addEventListener('pointerdown', (e) => { drag = { y: e.clientY, h: S.sheetH }; handle.setPointerCapture(e.pointerId); right.style.transition = 'none'; });
    handle.addEventListener('pointermove', (e) => { if (!drag) return; S.sheetH = Math.max(10, Math.min(92, drag.h + (drag.y - e.clientY) / innerHeight * 100)); applySheet(); });
    const endDrag = () => { if (!drag) return; drag = null; right.style.transition = ''; if (S.sheetH < 18) { collapse(); S.sheetH = 55; } else S.sheetH = [30, 55, 92].reduce((a, b) => Math.abs(b - S.sheetH) < Math.abs(a - S.sheetH) ? b : a); applySheet(); };
    handle.addEventListener('pointerup', endDrag); handle.addEventListener('pointercancel', endDrag);
    function gripDrag(g, onmove) {
      g.addEventListener('pointerdown', (e) => { g.setPointerCapture(e.pointerId); g.classList.add('drag'); e.preventDefault(); });
      g.addEventListener('pointermove', (e) => { if (g.classList.contains('drag')) onmove(e.clientX); });
      g.addEventListener('pointerup', () => g.classList.remove('drag'));
    }
    gripDrag(grips[0], (x) => document.documentElement.style.setProperty('--demo-left-w', Math.max(220, Math.min(420, x)) + 'px'));
    gripDrag(grips[1], (x) => document.documentElement.style.setProperty('--demo-right-w', Math.max(280, Math.min(innerWidth * .6, innerWidth - x)) + 'px'));
    // sheet opener on narrow: top-bar 酒馆状态 does openTab. Close on Esc not needed.

    // ---- rerender
    const baseRerender = ctx.rerender;
    ctx.rerender = function () {
      renderLeft(); renderChat(); renderTop(); renderBar();
      for (const id of Object.keys(roots)) if (id !== '_e' && D.reg.tabs[id] && S.tabs.includes(id)) { const r = roots[id], st = r.scrollTop; try { D.reg.tabs[id].render(r, ctx, undefined); } catch (e) { console.error(id, e); } r.scrollTop = st; }
      for (const m of ctx._modals) { try { m.fill(); } catch (e) { console.error(e); } }
    };
    ctx._hooks.clear();

    // init
    const after = q.has('after') ? q.get('after') === '1' : LS('demo-after') === '1';
    const scheme = q.get('scheme') || LS('demo-scheme') || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
    setAfter(after, true); setScheme(scheme, true);
    renderLeft(); renderChat(); renderTop(); renderBar();
    for (const id of S.tabs) mountInto(id);
    activate(S.active);
    if (!wide()) { shell.classList.remove('sheet'); }
    if (q.get('tab')) openTab(q.get('tab'));
    if (q.get('drawer')) shell.classList.add('drawer');
    if (q.get('modal')) ctx.openModal(q.get('modal'));
    if (q.get('sheet')) { S.sheetH = +q.get('sheet'); applySheet(); }
    addEventListener('resize', () => { if (wide()) shell.classList.remove('drawer'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
