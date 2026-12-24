// 卡片脚本 (id: card-scripts) and 改卡记忆 (id: card-memory).
// Source: src/client/card-scripts.js, card-script-patches.js, card-memory.js.
(function () {
  const D = window.DemoTabs, h = D.h;
  const cardOf = (ctx) => { const id = ctx.state.currentCardId || 'c2'; return ctx.data.cards.find((c) => c.id === id) || ctx.data.cards[0]; };
  const helpTip = (text) => { const b = h('button', 'fork-help-tip-button', { type: 'button', 'aria-label': '卡片脚本说明', onclick: (e) => { e.stopPropagation(); const p = h('div', 'fork-help-tip-body', { style: { position: 'fixed', zIndex: 8000, maxWidth: '280px', padding: '8px 10px', fontSize: '13px', lineHeight: 1.5, background: 'var(--dsh-ui-surface-raised,var(--dsh-ui-surface,#fff))', color: 'var(--dsh-ui-text,#222)', border: '1px solid var(--dsh-ui-border,#ccc)', borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,.25)' } }, ...text.map((t) => h('div', '', null, t))); const r = b.getBoundingClientRect(); p.style.top = r.bottom + 6 + 'px'; p.style.left = Math.max(8, Math.min(r.left, innerWidth - 300)) + 'px'; document.body.append(p); setTimeout(() => document.addEventListener('mousedown', function f() { p.remove(); document.removeEventListener('mousedown', f); }), 0); } }, '?'); return h('span', 'fork-help-tip', null, b); };
  const chev = () => { const t = document.createElement('template'); t.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'; return t.content.firstChild; };
  const iconSvg = (audio, on) => { const t = document.createElement('template'); t.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (audio ? 'M4 9v6h4l5 4V5L8 9H4z' + (on ? 'M16 9a4 4 0 0 1 0 6' : 'M17 9l4 6M21 9l-4 6') : 'M6 4h9l4 4v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8 12h8M8 16h5') + '"/></svg>'; return t.content.firstChild; };
  const sw = (checked, disabled, label, title, onChange) => { const i = h('input', '', { type: 'checkbox', role: 'switch', 'aria-label': label, checked: checked || null, disabled: disabled || null, onchange: (e) => onChange(e.target.checked) }); i.checked = checked; return h('label', 'dsh-tavern-settings-switch', { title }, i, h('span', 'dsh-tavern-settings-track', { 'aria-hidden': 'true' })); };

  /* ---------- 卡片脚本 ---------- */
  const SCRIPTS = {
    c2: [
      { id: 'sc1', name: 'MVU 变量框架', enabled: true, muted: false, audio: false, code: '// MVU init\nregisterVariables({ 舰体: 100, 燃料: 80, 好感度: 35 });\neventOn("message_received", updateVariables);' },
      { id: 'sc2', name: '状态栏', enabled: true, muted: false, audio: false, code: 'renderStatusBar({\n  fields: ["舰体", "燃料", "时间"],\n  position: "top-right"\n});' },
      { id: 'sc3', name: '舰桥 BGM 播放器', enabled: true, muted: false, audio: true, code: 'const bgm = new Audio("bgm/bridge.ogg");\nbgm.loop = true;\nbgm.play();' },
      { id: 'sc4', name: '旧版调试面板', enabled: false, muted: false, audio: false, code: '// disabled in card\nshowDebug();' }
    ]
  };
  D.css(`.fork-scripts-tab{padding:12px 16px;color:var(--dsh-ui-text,inherit)}.fork-scripts-head{display:flex;align-items:center;gap:8px;margin-bottom:8px}.fork-scripts-head span{color:var(--dsh-ui-text-secondary,#666);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fork-scripts-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.fork-scripts-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 10px;border:1px solid var(--dsh-ui-border,rgba(0,0,0,.14));border-radius:10px;background:var(--dsh-ui-surface,transparent);color:var(--dsh-ui-text,inherit)}
.fork-scripts-row.is-off .fork-scripts-name b{opacity:.6}.fork-scripts-name{flex:1;min-width:0;display:flex;flex-direction:column}.fork-scripts-open{display:inline-flex;align-items:center;gap:6px;background:none;border:0;color:inherit;font:inherit;padding:0;cursor:pointer;text-align:left}
.fork-scripts-name small{color:var(--dsh-ui-text-secondary,#666);font-size:12px}.fork-scripts-source{flex:0 0 100%}
.dsh-tavern-script-code pre{margin:0;padding:8px 10px;overflow:auto;font-family:var(--dsh-ui-font-mono,monospace);font-size:12px;background:var(--dsh-ui-surface-sunken,rgba(127,127,127,.1));color:var(--dsh-ui-text,inherit);border-radius:8px}
.dsh-tavern-script-code-scroll{display:flex;gap:8px}.dsh-tavern-script-code-lines{white-space:pre;font-family:var(--dsh-ui-font-mono,monospace);font-size:12px;text-align:right;color:var(--dsh-ui-text-muted,#888);padding:8px 0}
.dsh-tavern-script-code-count{margin-left:8px;color:var(--dsh-ui-text-secondary,#666);font-size:12px}`);
  D.afterCss(`body.demo-after .fork-scripts-tab{max-width:720px;margin:0 auto;padding:16px}
body.demo-after .fork-scripts-row{padding:6px 12px;min-height:56px;border-radius:14px}
body.demo-after .fork-scripts-open{min-height:44px}
body.demo-after .fork-scripts-row .dsh-tavern-settings-switch{flex:none;position:relative}
body.demo-after .fork-scripts-row .dsh-tavern-settings-switch::before{content:"";position:absolute;inset:-10px -4px}
body.demo-after .fork-scripts-row.is-off{background:var(--dsh-ui-surface-sunken,rgba(127,127,127,.08))}
body.demo-after .fork-scripts-state{display:inline-flex;align-items:center;gap:6px;font-size:12px}
body.demo-after .fork-scripts-state::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--dsh-ui-success,#2e9e5b)}
body.demo-after .fork-scripts-row.is-off .fork-scripts-state::before{background:var(--dsh-ui-text-muted,#999)}`);

  D.register({
    id: 'card-scripts', title: '卡片脚本',
    render(root, ctx) {
      root.textContent = '';
      const S = ctx.state.cardScripts = ctx.state.cardScripts || { open: {}, muted: {} };
      const after = ctx.isAfter();
      const card = cardOf(ctx), list = SCRIPTS[card.id] || [];
      const wrap = h('div', 'fork-scripts-tab');
      root.append(wrap);
      wrap.append(h('header', 'fork-scripts-head', null, h('strong', '', null, '卡片脚本'), h('span', '', { title: card.name }, card.name),
        helpTip(['人物卡自带的脚本(酒馆助手脚本),比如 MVU 变量、状态栏、BGM 播放器。', '关掉某个脚本只影响这台电脑上玩这张卡,不会修改卡片;刷新游戏画面后生效。卡片自己标为关闭的脚本不能在这里打开。'])));
      if (!list.length) { wrap.append(h('p', 'fork-bubble-hint', null, '这张卡没有脚本。')); return; }
      wrap.append(h('ul', 'fork-scripts-list', null, list.map((s) => {
        const muted = S.muted[s.id] !== undefined ? S.muted[s.id] : s.muted, running = s.enabled && !muted, open = !!S.open[s.id];
        const status = !s.enabled ? '卡片里已关闭' : muted ? '本机已停用' : s.audio ? '运行中 · 会播放声音' : '运行中';
        const lines = s.code.split('\n');
        return h('li', 'fork-scripts-row' + (running ? '' : ' is-off'), null,
          h('span', 'fork-scripts-icon', { 'aria-hidden': 'true' }, iconSvg(s.audio, running)),
          h('span', 'fork-scripts-name', null,
            h('button', 'fork-scripts-open', { type: 'button', title: open ? '收起代码' : '查看代码', 'aria-expanded': String(open), 'aria-label': s.name + (open ? ' · 收起代码' : ' · 查看代码'), onclick: () => { S.open[s.id] = !open; ctx.rerender(); } }, h('b', '', null, s.name), chev()),
            h('small', after ? 'fork-scripts-state' : '', null, status)),
          sw(running, !s.enabled, s.name + ' 运行', !s.enabled ? '卡片里已关闭' : running ? '停用这个脚本' : '恢复运行', () => { S.muted[s.id] = !muted; ctx.toast(muted ? '已恢复运行(刷新游戏画面后生效)' : '已在本机停用(刷新游戏画面后生效)'); ctx.rerender(); }),
          open ? h('div', 'fork-scripts-source', null, h('div', 'dsh-tavern-script-code', null, h('div', 'dsh-tavern-script-code-scroll', { tabindex: '0', role: 'region', 'aria-label': s.name + ' 代码' }, h('div', 'dsh-tavern-script-code-lines', { 'aria-hidden': 'true' }, lines.map((_, i) => i + 1).join('\n')), h('pre', '', null, h('code', '', null, s.code))))) : null);
      })));
    }
  });

  /* ---------- 改卡记忆 ---------- */
  const STATUS = { unverified: '待验证', 'static-validated': '静态校验通过', 'runtime-verified': '运行实测通过', 'user-confirmed': '用户确认' };
  function mem(ctx) {
    const M = ctx.state.cardMemory = ctx.state.cardMemory || {
      query: '', draft: null, openId: null,
      preferences: ['世界书条目写成短句,不要超过 80 字。', '改动开场白前先问我。'],
      experiences: [
        { id: 'e1', scope: 'card', title: '状态栏不显示变量', record: { problem: 'MVU 状态栏一直显示 undefined。', attempts: '重装了脚本,没有用。', solution: '变量名与 stat_data.yaml 不一致,改成同名后正常。', evidence: '刷新后状态栏数值正确', status: 'runtime-verified' } },
        { id: 'e2', scope: 'shared', title: '正则把 HTML 吞掉', record: { problem: '替换后的 <b> 标签被转义。', attempts: '', solution: '把 markdownOnly 关闭。', evidence: '', status: 'unverified' } }
      ]
    };
    return M;
  }
  D.css(`.dsh-tavern-card-memory{padding:12px 16px;color:var(--dsh-ui-text,inherit)}.dsh-tavern-memory-actions{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0}
.dsh-tavern-card-memory .dsh-tavern-memory-actions input{flex:1;min-width:140px;font-size:16px;padding:6px 10px;border-radius:8px;border:1px solid var(--dsh-ui-border,rgba(0,0,0,.2));background:var(--dsh-ui-surface-lowest,#fff);color:var(--dsh-ui-text,#222)}
.dsh-tavern-memory-entry{border:1px solid var(--dsh-ui-border,rgba(0,0,0,.14));border-radius:10px;padding:8px 10px;margin:6px 0;background:var(--dsh-ui-surface,transparent);color:var(--dsh-ui-text,inherit)}
.dsh-tavern-memory-field{display:flex;flex-direction:column;gap:4px;margin:6px 0;font-size:13px}.dsh-tavern-memory-field textarea,.dsh-tavern-memory-field select{font:inherit;font-size:16px;padding:6px 8px;border-radius:8px;border:1px solid var(--dsh-ui-border,rgba(0,0,0,.2));background:var(--dsh-ui-surface-lowest,#fff);color:var(--dsh-ui-text,#222)}
.dsh-tavern-card-memory summary{cursor:pointer;min-height:32px}`);
  D.afterCss(`body.demo-after .dsh-tavern-card-memory{max-width:720px;margin:0 auto;padding:16px}
body.demo-after .dm-head{display:flex;align-items:center;gap:8px;margin-bottom:8px}
body.demo-after .dm-sec{display:flex;align-items:center;justify-content:space-between;margin:20px 0 6px}
body.demo-after .dm-sec h4{margin:0;font-size:15px}
body.demo-after .dsh-tavern-card-memory .dsh-tavern-memory-actions input{min-height:44px;border-radius:12px;padding:0 12px}
body.demo-after .dm-btn{white-space:nowrap;min-height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--dsh-ui-border,rgba(0,0,0,.14));background:var(--dsh-ui-surface,#fff);color:var(--dsh-ui-text,#222);font:inherit;cursor:pointer;transition:transform .12s}
body.demo-after .dm-btn:active{transform:scale(.97)}
body.demo-after .dm-btn.is-primary{background:var(--dsh-ui-accent,#b5502f);color:var(--dsh-ui-on-accent,#fff);border-color:transparent}
body.demo-after .dm-btn.is-danger{color:var(--dsh-ui-error,#c0392b)}
body.demo-after .dm-pill{display:inline-flex;font-size:12px;padding:2px 10px;border-radius:999px;background:var(--dsh-ui-accent-soft,rgba(181,80,47,.12));color:var(--dsh-ui-text,#222)}
body.demo-after .dsh-tavern-memory-entry{border-radius:14px;padding:12px}
body.demo-after .dm-empty{padding:24px;text-align:center;color:var(--dsh-ui-text-secondary,#666);border:1px dashed var(--dsh-ui-border,rgba(0,0,0,.2));border-radius:14px}`);

  D.register({
    id: 'card-memory', title: '改卡记忆',
    render(root, ctx) {
      root.textContent = '';
      const M = mem(ctx), after = ctx.isAfter(), rr = () => ctx.rerender();
      const btn = (label, fn, o) => h('button', after ? 'dm-btn' + (o && o.primary ? ' is-primary' : '') + (o && o.danger ? ' is-danger' : '') : 'dsh-tavern-btn', { type: o && o.type || 'button', onclick: fn }, label);
      const wrap = h('div', 'dsh-tavern-card-memory');
      root.append(wrap);
      wrap.append(h('div', 'dsh-tavern-status-head' + (after ? ' dm-head' : ''), null, h('div', 'dsh-tavern-status-title', null, '改卡记忆'), after ? null : h('div', 'dsh-tavern-question-sub', null, '记录改卡偏好和错误修复经验,卡片 Agent 改卡时会自动参考。')));
      const q = M.query.trim().toLowerCase();
      const inp = h('input', '', { 'aria-label': '检索改卡记忆', placeholder: '输入错误或关键词', value: M.query, oninput: (e) => { M.query = e.target.value; }, onkeydown: (e) => { if (e.key === 'Enter') rr(); } });
      wrap.append(h('div', 'dsh-tavern-memory-actions', null, inp, btn('检索 / 刷新', rr)));
      const prefEdit = (old) => {
        let ta; const m = ctx.modal({ title: old ? '修改改卡偏好' : '添加改卡偏好', size: 'sm', body: (el) => { ta = h('textarea', '', { maxlength: 1000, rows: 4, style: { width: '100%', boxSizing: 'border-box', font: 'inherit', fontSize: '16px' } }); ta.value = old || ''; el.append(ta); }, footer: (f) => f.append(h('button', 'dsh-tavern-btn', { onclick: () => m.close() }, '取消'), h('button', 'dsh-tavern-btn primary', { onclick: () => { const v = ta.value.trim(); if (!v) return; const i = M.preferences.indexOf(old); if (i >= 0) M.preferences[i] = v; else M.preferences.push(v); m.close(); rr(); } }, '确定')) });
      };
      wrap.append(after ? h('div', 'dm-sec', null, h('h4', '', null, '改卡偏好'), btn('添加偏好', () => prefEdit(), { primary: true })) : h('h4', '', null, '改卡偏好'));
      if (after && !M.preferences.length) wrap.append(h('div', 'dm-empty', null, '还没有偏好'));
      M.preferences.forEach((p) => wrap.append(h('div', 'dsh-tavern-memory-entry', null, h('p', '', null, p), h('div', 'dsh-tavern-memory-actions', null, btn('修改', () => prefEdit(p)),
        btn('移除', async () => { if (await ctx.confirm('移除这条改卡偏好?\n之后改卡不再参考它。')) { M.preferences = M.preferences.filter((x) => x !== p); rr(); } }, { danger: true })))));
      if (!after) wrap.append(btn('添加偏好', () => prefEdit()));
      wrap.append(after ? h('div', 'dm-sec', null, h('h4', '', null, '错误与修复经验')) : h('h4', '', null, '错误与修复经验'));
      if (!after) wrap.append(h('p', '', null, '显示当前卡片和通用经验的检索结果。待验证记录不代表已有可靠解决方案。'));
      const shown = M.experiences.filter((e) => !q || (e.title + JSON.stringify(e.record)).toLowerCase().includes(q));
      if (!shown.length) wrap.append(h(after ? 'div' : 'div', after ? 'dm-empty' : 'fork-empty', null, '没有匹配的经验'));
      shown.forEach((e) => {
        const r = e.record;
        const d = h('details', 'dsh-tavern-memory-entry', { open: M.openId === e.id || null, ontoggle: (ev) => { M.openId = ev.target.open ? e.id : null; } },
          h('summary', '', null, e.title + ' · ' + (e.scope === 'shared' ? '通用' : '当前卡片'), after ? h('span', 'dm-pill', { style: { marginLeft: '8px' } }, STATUS[r.status]) : null),
          after ? null : h('p', '', null, STATUS[r.status]),
          [['问题', 'problem'], ['尝试', 'attempts'], ['修复方法', 'solution'], ['验证依据', 'evidence']].map(([l, k]) => r[k] ? h('p', '', null, h('strong', '', null, l + '：'), r[k]) : null),
          h('div', 'dsh-tavern-memory-actions', null, btn('修改', () => { M.draft = Object.assign({}, r, { id: e.id, scope: e.scope, title: e.title }); rr(); }),
            btn('删除', async () => { if (await ctx.confirm('删除这条改卡经验?\n删除后不再检索或用于改卡,底层记录仍保留。')) { M.experiences = M.experiences.filter((x) => x.id !== e.id); rr(); } }, { danger: true })));
        wrap.append(d);
      });
      if (M.draft) {
        const dr = M.draft, f = (label, key) => h('label', 'dsh-tavern-memory-field', null, label, h('textarea', '', { maxlength: key === 'title' ? 160 : 2000, rows: key === 'title' ? 1 : 3, oninput: (e) => { dr[key] = e.target.value; } }, dr[key] || ''));
        wrap.append(h('form', 'dsh-tavern-memory-entry', { onsubmit: (ev) => { ev.preventDefault(); const x = M.experiences.find((y) => y.id === dr.id); const rec = { problem: dr.problem, attempts: dr.attempts, solution: dr.solution, evidence: dr.evidence, status: dr.status || 'unverified' }; if (x) { x.title = dr.title; x.record = rec; } else M.experiences.unshift({ id: 'e' + Date.now(), scope: 'card', title: dr.title || '未命名', record: rec }); M.draft = null; rr(); } },
          f('标题', 'title'), f('问题', 'problem'), f('失败或修复尝试', 'attempts'), f('修复方法', 'solution'), f('验证依据', 'evidence'),
          h('label', 'dsh-tavern-memory-field', null, '验证状态', h('select', '', { onchange: (ev) => { dr.status = ev.target.value; } }, Object.entries(STATUS).map(([v, l]) => h('option', '', { value: v, selected: (dr.status || 'unverified') === v }, l)))),
          h('div', 'dsh-tavern-memory-actions', null, btn('保存', null, { type: 'submit', primary: true }), btn('取消', () => { M.draft = null; rr(); }))));
      }
    }
  });
})();
