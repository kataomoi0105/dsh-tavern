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
      for (const c of []) cardRows.push(h('div', 'dsh-tavern-side-row', null, h('button', 'dsh-tavern-side-row-main', { onclick: () => ctx.stub('打开卡片工作台对话 · ' + c.name) },
        h('div', 'dsh-tavern-side-row-name', null, h('span', 'dsh-tavern-side-row-title', null, c.name + ' · 改卡')), h('div', 'dsh-tavern-side-row-meta', null, h('span', '', null, '已创建:' + c.name)))));
    }
    const sb = h('div', 'dsh-tavern-sidebar', null,
      h('div', 'dsh-tavern-side-top', null,
        h('div', 'dsh-tavern-side-head', null, h('div', 'dsh-tavern-side-brand dsh-tavern-lockup', { role: 'img', 'aria-label': 'DSH Tavern' }),
          h('button', 'dsh-tavern-side-icon', { title: '收起侧栏', onclick: () => ctx.toggleLeft && ctx.toggleLeft() }, svg(I.panel, 16)),
          h('button', 'demo-drawer-close', { type: 'button', onclick: () => ctx.closeDrawer && ctx.closeDrawer() }, svg('<path d="M15 6l-6 6 6 6"/>', 14), '收起')),
        h('div', 'dsh-tavern-mode-switch', null,
          h('button', S.mode === 'play' ? 'active' : '', { 'data-native-mode': 'play', onclick: () => { S.mode = 'play'; ctx.rerender(); } }, '游玩'),
          h('button', S.mode === 'card' ? 'active' : '', { 'data-native-mode': 'card', onclick: () => { S.mode = 'card'; ctx.rerender(); } }, '卡片')),
        h('button', 'dsh-tavern-side-new', { onclick: () => { if (play) ctx.openModal('card-picker'); else ctx.openModal('card-task'); } }, svg(I.pluscirc, 15), h('span', '', null, play ? '选择人物卡 · 新开游玩' : '新建卡片工作台对话'))),
      h('div', 'dsh-tavern-side-title dsh-tavern-history-heading', null, h('span', '', null, play ? '游玩历史' : '卡片历史'),
        h('button', 'dsh-tavern-history-action' + (play ? '' : ' is-dim'), { type: 'button', onclick: () => ctx.openModal('history-manager') }, '管理')),
      h('div', 'dsh-tavern-side-list', null, cardRows.length ? cardRows : h('div', 'demo-empty demo-side-empty', null, svg('<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M4 13h4l1.5 2h5L16 13h4"/>', 20), h('div', '', null, '还没有' + (play ? '游玩对话' : '卡片工作台对话')))),
      h('div', 'demo-sbfoot'),
      h('div', 'dsh-tavern-sidebar-about-bar', null, h('span', 'dsh-tavern-sidebar-about-identity', null, 'DSH Tavern v3.7.0 · DSH 0.2.2-rc.5 · 2100d08'),
        h('button', 'dsh-tavern-sidebar-about-link', { type: 'button', onclick: () => ctx.stub('关于') }, '关于')),
      ctx.isAfter()
        ? h('div', 'demo-foot-after', null,
          h('select', 'dsh-tavern-input demo-upd-sel', { 'aria-label': '更新渠道' }, h('option', '', null, '自动（优先 GitHub）'), h('option', '', null, 'GitHub'), h('option', '', null, '镜像')),
          h('div', 'demo-foot-pair', null,
            h('button', 'demo-upd-btn', { type: 'button', onclick: () => ctx.stub('检查更新') }, '检查更新'),
            h('button', 'demo-upd-btn demo-offline', { type: 'button', onclick: () => ctx.stub('离线安装包') }, '离线安装包')),
          h('button', 'demo-settings-btn', { onclick: () => ctx.openModal('global-settings') }, svg(I.gear, 16), '设置'))
        : h('div', 'demo-foot-before', null,
          h('div', 'demo-upd-row', null, h('select', 'dsh-tavern-input demo-upd-sel', { 'aria-label': '更新渠道' }, h('option', '', null, '自动（优先 GitHub）'), h('option', '', null, 'GitHub'), h('option', '', null, '镜像'))),
          h('div', 'demo-upd-row demo-upd-row2', null,
            h('button', 'demo-upd-btn', { type: 'button', onclick: () => ctx.stub('检查更新') }, '检查更新'),
            h('button', 'demo-upd-btn demo-offline', { type: 'button', onclick: () => ctx.stub('离线安装包') }, '离线安装包'),
            h('span', 'demo-foot-ver', null, 'v3.7.0 · ad50343')),
          h('button', 'demo-settings-btn', { onclick: () => ctx.openModal('global-settings') }, svg(I.more, 16), '设置')));
    root.append(sb);
  }
  DemoTabs.css(`
.demo-drawer-close{display:none}
.demo-foot-ver{font-size:11px;color:var(--dsw-alias-label-tertiary,#888);white-space:nowrap}
.demo-upd-row2{align-items:center}.demo-upd-row2 .demo-offline{margin:0;align-self:auto}
body.demo-after .demo-foot-after{display:flex;flex-direction:column;gap:8px;padding:8px 0 calc(12px + env(safe-area-inset-bottom))}
body.demo-after .demo-foot-after .demo-foot-ver{text-align:center}
body.demo-after .demo-foot-pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}
body.demo-after .demo-foot-after .demo-upd-sel,body.demo-after .demo-foot-after .demo-upd-btn,body.demo-after .demo-foot-after .demo-settings-btn{position:static;height:auto;min-height:44px;width:100%;box-sizing:border-box;font-size:14px;margin:0;border-radius:10px}
body.demo-after .demo-foot-after .demo-settings-btn{justify-content:center;border:1px solid var(--dsw-alias-border-l1)}
body.demo-after .demo-foot-after .demo-upd-btn:active,body.demo-after .demo-foot-after .demo-settings-btn:active{transform:scale(.97)}
@media(max-width:1023px){
 .demo-left .dsh-tavern-sidebar{position:relative}
 body:not(.demo-after) .demo-foot-before{position:relative;padding-bottom:6px}
 body:not(.demo-after) .demo-foot-before .demo-settings-btn{position:absolute;left:6px;bottom:16px;z-index:2;margin:0;padding:2px 10px;font-size:14px;background:transparent;pointer-events:none}
}
.demo-side-empty{display:flex;flex-direction:column;align-items:center;gap:12px;padding-top:80px;font-size:13px;color:var(--dsw-alias-label-secondary)}
.demo-side-empty>span{width:44px;height:44px;border-radius:50%;background:var(--dsw-alias-interactive-bg-active);display:flex;align-items:center;justify-content:center}
.dsh-tavern-history-action.is-dim{opacity:.4}
.demo-task-list{display:flex;flex-direction:column;padding:4px 0 8px}
.demo-task-opt{display:block;text-align:left;width:100%;border:0;background:transparent;color:inherit;padding:12px 10px;border-radius:8px;cursor:pointer}
.demo-task-opt:hover{background:var(--dsw-alias-interactive-bg-hover)}
.demo-task-opt b{display:block;font-size:14px;font-weight:600}
.demo-task-opt small{display:block;margin-top:3px;font-size:12px;line-height:1.45;color:var(--dsw-alias-label-secondary)}
.demo-task-more{display:flex;align-items:center;justify-content:space-between;color:var(--dsw-alias-label-secondary)}
@media(max-width:1023px){
 .demo-left{width:100vw!important;max-width:100vw}
 .demo-left .dsh-tavern-side-head{position:static;display:block}
 .demo-left .dsh-tavern-side-top{position:relative;padding-top:6px}
  .demo-left .dsh-tavern-side-brand{position:absolute;left:10px;top:12px;z-index:2;width:28px;height:28px;background:url(assets/logo.svg) center/contain no-repeat!important}
 .demo-left .dsh-tavern-side-head .dsh-tavern-side-icon{display:none}
 .demo-left .dsh-tavern-mode-switch{margin:0 96px 8px 48px}
 .demo-left .demo-drawer-close{display:inline-flex;align-items:center;gap:2px;position:absolute;right:10px;top:10px;height:34px;padding:0 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:transparent;color:inherit;cursor:pointer;font-size:13px;white-space:nowrap}
 .demo-left .dsh-tavern-sidebar-about-link{display:none}
}`);
  DemoTabs.registerModal({ id: 'card-task', open(ctx) {
    const opts = [['新建人物卡', '逐题问答确定角色与开场，可选 MVU 变量和前端美化，先看草图再建卡'], ['修改人物卡', '先选择人物卡，再追加修改任务提示词'], ['空白开始', '不追加任务提示词，自由使用完整卡片 Agent']];
    const m = ctx.modal({ title: '选择起始任务', size: 'md', body: (el) => {
      el.append(h('div', 'demo-task-list', null, opts.map(([t, d]) => h('button', 'demo-task-opt', { type: 'button', onclick: () => { m.close(); ctx.stub('新建卡片工作台对话 · ' + t); } }, h('b', '', null, t), h('small', '', null, d))),
        h('button', 'demo-task-opt demo-task-more', { type: 'button', onclick: () => ctx.stub('更多任务') }, h('span', '', null, '更多任务'), svg(I.chev, 14))));
    } });
  } });
  DemoAreas.leftSidebar = { render };
})();
