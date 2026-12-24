// Left sidebar (source: features/sidebar.js). Exposes DemoAreas.leftSidebar.render(root, ctx)
(function () {
  const h = DemoTabs.h;
  window.DemoAreas = window.DemoAreas || {};
  const svg = (d, s) => h('span', '', { html: `<svg viewBox="0 0 24 24" width="${s || 16}" height="${s || 16}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>` });
  const I = { plus: '<path d="M12 5v14M5 12h14"/>', more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="2.6"/>', chev: '<path d="M9 6l6 6-6 6"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>', panel: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M9.5 4.5v15"/>', pluscirc: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>', down: '<path d="M6 9l6 6 6-6"/>', star: '<path d="M12 4l2.4 5 5.4.7-4 3.8 1 5.4L12 16.2 7.2 18.9l1-5.4-4-3.8 5.4-.7z"/>' };
  DemoAreas.svg = svg; DemoAreas.icons = I;

  function st(ctx) { return ctx.state.side = ctx.state.side || { mode: 'play', closed: {}, menu: null, expanded: {}, active: 's1' }; }
  function renameModal(ctx, s) {
    let val = s.name; const input = h('input', 'dsh-tavern-input', { value: s.name, style: { width: '100%', fontSize: '16px', padding: '8px', boxSizing: 'border-box' } });
    input.addEventListener('input', () => { val = input.value; });
    const m = ctx.modal({ title: '重命名', size: 'sm', body: (el) => el.append(input), footer: (f) => {
      const ok = () => { if (val.trim()) { s.name = val.trim(); } m.close(); ctx.rerender(); };
      f.append(h('button', 'dsh-tavern-btn', { onclick: () => m.close() }, '取消'), h('button', 'dsh-tavern-btn primary', { onclick: ok }, '确定'));
    } });
    setTimeout(() => input.focus(), 30);
  }
  const STAMP = { s1: '12/24 09:12', s2: '12/23 21:40', s3: '12/20 18:05', s4: '12/22 23:30' };
  function row(ctx, S, s, inGroup) {
    const menuOpen = S.menu === s.id, expanded = S.expanded[s.id];
    const card = ctx.data.cards.find((c) => c.id === s.cardId) || {};
    const preview = String(card.greeting || '').replace(/[“”"]/g, '').replace(/\n+/g, ' ');
    const r = h('div', 'dsh-tavern-side-row has-preview' + (S.active === s.id ? ' active' : ''), { 'data-native-session': s.id },
      h('button', 'dsh-tavern-side-row-main', { onclick: () => { S.active = s.id; S.menu = null; ctx.state.activeSession = s.id; ctx.rerender(); ctx.closeDrawer && ctx.closeDrawer(); } },
        h('div', 'dsh-tavern-side-row-name', null, h('span', 'dsh-tavern-side-row-title', null, (STAMP[s.id] || s.time) + ' 开局')),
        h('div', 'dsh-tavern-side-row-preview' + (expanded ? ' expanded' : ''), null, preview)),
      h('button', 'dsh-tavern-side-row-expand', { type: 'button', 'aria-expanded': String(!!expanded), title: expanded ? '收起预览' : '展开预览', onclick: (e) => { e.stopPropagation(); S.expanded[s.id] = !expanded; ctx.rerender(); } }, h('span', 'dsh-tavern-side-row-expand-icon', null, svg(I.down, 12))),
      h('button', 'dsh-tavern-side-row-more', { type: 'button', title: '对话操作', 'aria-label': '对话操作', onclick: (e) => { e.stopPropagation(); S.menu = menuOpen ? null : s.id; ctx.rerender(); } }, svg(I.more, 16)));
    if (menuOpen) {
      r.append(h('div', 'fork-inline-pop dsh-tavern-side-row-menu', { role: 'menu', style: { position: 'absolute', right: '6px', top: '34px', zIndex: 20 } },
        h('button', '', { type: 'button', role: 'menuitem', onclick: () => { S.menu = null; renameModal(ctx, s); } }, '重命名'),
        h('button', '', { type: 'button', role: 'menuitem', class: 'danger', onclick: async () => { S.menu = null; if (await ctx.confirm('彻底删除这局对话?')) { ctx.data.sessions = ctx.data.sessions.filter((x) => x !== s); ctx.toast('已删除'); } ctx.rerender(); } }, '彻底删除')));
    }
    return r;
  }
  function render(root, ctx) {
    const S = st(ctx), D = ctx.data; root.textContent = '';
    const play = S.mode === 'play';
    const cardRows = [];
    if (play) {
      for (const c of D.cards) {
        const list = D.sessions.filter((s) => s.cardId === c.id); if (!list.length) continue;
        const closed = S.closed[c.id];
        cardRows.push(h('div', 'dsh-tavern-history-group', null,
          h('button', 'dsh-tavern-history-group-toggle', { type: 'button', 'aria-expanded': String(!closed), onclick: () => { S.closed[c.id] = !closed; ctx.rerender(); } },
            h('span', 'dsh-tavern-history-group-chevron', { style: { transform: closed ? '' : 'rotate(90deg)' } }, svg(I.chev, 12)),
            h('span', 'dsh-tavern-history-group-name', null, c.name), h('span', 'dsh-tavern-history-group-count', null, list.length)),
          closed ? null : h('div', 'dsh-tavern-history-group-items', null, list.map((s) => row(ctx, S, s, true)))));
      }
    } else {
      for (const c of D.cards.slice(0, 2)) cardRows.push(h('div', 'dsh-tavern-side-row', null, h('button', 'dsh-tavern-side-row-main', { onclick: () => ctx.stub('打开卡片工作台对话 · ' + c.name) },
        h('div', 'dsh-tavern-side-row-name', null, h('span', 'dsh-tavern-side-row-title', null, c.name + ' · 改卡')), h('div', 'dsh-tavern-side-row-meta', null, h('span', '', null, '已创建:' + c.name)))));
    }
    const sb = h('div', 'dsh-tavern-sidebar', null,
      h('div', 'dsh-tavern-side-top', null,
        h('div', 'dsh-tavern-side-head', null, h('div', 'dsh-tavern-side-brand dsh-tavern-lockup', { role: 'img', 'aria-label': 'DSH Tavern' }),
          h('button', 'dsh-tavern-side-icon', { title: '收起侧栏', onclick: () => ctx.toggleLeft && ctx.toggleLeft() }, svg(I.panel, 16))),
        h('div', 'dsh-tavern-mode-switch', null,
          h('button', S.mode === 'play' ? 'active' : '', { 'data-native-mode': 'play', onclick: () => { S.mode = 'play'; ctx.rerender(); } }, '游玩'),
          h('button', S.mode === 'card' ? 'active' : '', { 'data-native-mode': 'card', onclick: () => { S.mode = 'card'; ctx.rerender(); } }, '卡片')),
        h('button', 'dsh-tavern-side-new', { onclick: () => { if (play) ctx.openModal('card-picker'); else ctx.stub('新建卡片工作台对话'); } }, svg(I.pluscirc, 15), h('span', '', null, play ? '选择人物卡 · 新开游玩' : '新建卡片工作台对话'))),
      h('div', 'dsh-tavern-side-title dsh-tavern-history-heading', null, h('span', '', null, play ? '游玩历史' : '卡片历史'),
        h('button', 'dsh-tavern-history-action', { type: 'button', onclick: () => ctx.openModal('history-manager') }, '管理')),
      h('div', 'dsh-tavern-side-list', null, cardRows.length ? cardRows : h('div', 'demo-empty', null, '还没有' + (play ? '游玩对话' : '卡片工作台对话'))),
      h('div', 'demo-sbfoot'),
      h('div', 'dsh-tavern-sidebar-about-bar', null, h('span', 'dsh-tavern-sidebar-about-identity', null, 'DSH Tavern v3.7.0 · DSH 0.2.2-rc.5 · 2100d08'),
        h('button', 'dsh-tavern-sidebar-about-link', { type: 'button', onclick: () => ctx.stub('关于') }, '关于')),
      h('div', 'demo-upd-row', null,
        h('select', 'dsh-tavern-input demo-upd-sel', { 'aria-label': '更新渠道' }, h('option', '', null, '自动（优先 GitHub）'), h('option', '', null, 'GitHub'), h('option', '', null, '镜像')),
        h('button', 'demo-upd-btn', { type: 'button', onclick: () => ctx.stub('检查更新') }, '检查更新')),
      h('button', 'demo-upd-btn demo-offline', { type: 'button', onclick: () => ctx.stub('离线安装包') }, '离线安装包'),
      h('button', 'demo-settings-btn', { onclick: () => ctx.openModal('global-settings') }, svg(I.more, 16), '设置'));
    root.append(sb);
  }
  DemoAreas.leftSidebar = { render };
})();
