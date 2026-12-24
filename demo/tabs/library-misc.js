// Guide 库 (features/guide-library.js) and 正则库 (features/regex-library.js). before = 原版 DOM, after = 重新设计.
(function () {
  const { h, afterCss } = window.DemoTabs;
  const ICON = {
    plus: 'M12 5v14M5 12h14', more: 'M5 12h.01M12 12h.01M19 12h.01', close: 'M6 6l12 12M18 6L6 18', chev: 'M6 9l6 6 6-6', search: 'M11 4a7 7 0 105 11.9l4.6 4.6 1.4-1.4-4.6-4.6A7 7 0 0011 4z',
    play: 'M7 4l13 8-13 8V4z', edit: 'M4 20h4L19 9l-4-4L4 16v4z', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', up: 'M12 19V5m0 0l-5 5m5-5l5 5', down: 'M12 5v14m0 0l-5-5m5 5l5-5', copy: 'M8 8h11v12H8zM5 16V4h11', download: 'M12 3v12m0 0l-4-4m4 4l4-4M4 20h16', upload: 'M12 15V3m0 0L8 7m4-4l4 4M4 20h16', check: 'M5 12l5 5 9-10'
  };
  function ico(n) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) s.setAttribute(k, v);
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', ICON[n]); s.append(p);
    const w = h('span', 'lm-ico', { 'aria-hidden': 'true' }); w.append(s); return w;
  }
  function pop(trigger, items) {
    const a = h('span', 'ap-popover-anchor'); let p = null;
    const close = () => { if (p) { p.remove(); p = null; document.removeEventListener('mousedown', out, true); } };
    const out = (e) => { if (p && !a.contains(e.target)) close(); };
    trigger.addEventListener('click', (e) => { e.stopPropagation(); if (p) return close(); p = h('div', 'ap-popover', { role: 'menu' }, items(close)); a.append(p); document.addEventListener('mousedown', out, true); });
    a.prepend(trigger); return a;
  }
  const mi = (label, fn, danger, close) => h('button', 'ap-menu-item lm-mi' + (danger ? ' is-danger' : ''), { type: 'button', role: 'menuitem', onclick: () => { close(); fn(); } }, label);
  function dl(name, obj) { const a = h('a', null, { href: URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' })), download: name }); document.body.append(a); a.click(); a.remove(); }

  DemoTabs.css(`
.lm-ico{display:inline-flex;flex:none;width:20px;height:20px}.lm-ico svg{width:100%;height:100%}
.lm-mi{min-height:36px}
button.dsh-tavern-rx-switch{min-height:0}
body:not(.demo-after) .demo-tabroot .dsh-tavern-status-head{flex-wrap:wrap;gap:6px 8px}
body:not(.demo-after) .demo-tabroot[data-demo-tab=regex-library] .dsh-tavern-status-head,body:not(.demo-after) .demo-tabroot[data-demo-tab=guide-library] .dsh-tavern-status-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between}
body:not(.demo-after) .demo-tabroot .dsh-tavern-status-title{white-space:nowrap}
body:not(.demo-after) .dsh-tavern-guide-actions,body:not(.demo-after) .dsh-tavern-guide-heading{flex-wrap:wrap;gap:8px 6px}
body:not(.demo-after) .dsh-tavern-guide-actions button{height:auto!important;min-height:30px!important;padding:5px 12px!important;line-height:1.3;white-space:nowrap;margin:0!important}
body:not(.demo-after) .dsh-tavern-guide-actions .dsh-tavern-btn{white-space:nowrap}
`);

  // =========================== GUIDE 库 ===========================
  function guideStore(ctx) {
    const st = ctx.state.guide = ctx.state.guide || {
      items: [
        { id: 'g1', name: '雨夜悬疑基调', guides: ['保持克制的悬疑氛围:先给线索,再给答案,每轮只揭开一层。', '对白简短,多用环境声音(雨声、门铃、钟声)衬托沉默。', '不要替玩家做决定,在关键处留出选择。'] },
        { id: 'g2', name: '日常治愈文风', guides: ['语气温柔缓慢,细节取自四季与饮食。', '冲突保持低强度,以误会和小失落为主。'] },
        { id: 'g3', name: '短句快节奏', guides: ['每段不超过三句。', '优先动作与对话,少写心理独白。'] }
      ], editing: null, drafts: [], notice: '', loaded: {}
    };
    return st;
  }
  async function guideRename(ctx, st, item) {
    const inp = h('input', 'dsh-tavern-regen-input lm-in', { value: item.name, maxlength: 80 });
    const m = ctx.modal({ title: '重命名 Guide 方案', size: 'sm', body(el) { el.append(inp); setTimeout(() => inp.focus(), 20); }, footer(f) { f.append(h('button', 'dsh-tavern-btn', { onclick: () => m.close() }, '取消'), h('button', 'dsh-tavern-btn primary', { onclick: () => { const v = inp.value.trim(); if (v) { item.name = v; st.notice = '已保存到 Guide 库，已加载到游戏的指导不变。'; } m.close(); ctx.rerender(); } }, '完成')); } });
  }
  async function guideDelete(ctx, st, item) {
    if (!await ctx.confirm('删除 Guide 方案“' + item.name + '”？已加载到游戏的指导不受影响。')) return;
    st.items = st.items.filter((x) => x !== item); st.notice = '已从 Guide 库删除该方案。'; ctx.rerender();
  }
  function guideLoad(ctx, st, item) { st.loaded[item.id] = true; st.notice = '已加载到本局，保留已有指导并跳过重复内容。'; ctx.toast('已加载「' + item.name + '」到本局'); ctx.rerender(); }
  function guideBefore(root, ctx, st) {
    root.append(h('div', 'dsh-tavern-user-profile', null,
      h('div', 'dsh-tavern-status-head', null, h('div', 'dsh-tavern-status-title', null, 'Guide 库'), h('button', 'dsh-tavern-btn', { type: 'button', onclick: () => { ctx.toast('已刷新'); ctx.rerender(); } }, '刷新')),
      h('div', 'dsh-tavern-user-profile-body', null,
        h('p', 'dsh-tavern-settings-desc', null, 'Guide 会注入模型上下文，用来引导剧情走向和文风。在酒馆状态中保存本局 Guide，在这里选择方案加载。加载会追加到本局，不替换已有指导。'),
        st.notice ? h('p', null, { role: 'status' }, st.notice) : null,
        !st.items.length ? h('p', 'ap-empty', null, '还没有方案') : st.items.map((item) => {
          const ed = st.editing && st.editing.id === item.id;
          return h('section', 'dsh-tavern-guide-library', null,
            h('div', 'dsh-tavern-guide-heading', null, h('h3', null, null, item.name), h('button', 'dsh-tavern-btn', { type: 'button', disabled: !!st.editing || null, onclick: () => guideRename(ctx, st, item) }, '重命名')),
            ed ? null : h('details', null, null, h('summary', null, null, '查看指导（' + item.guides.length + ' 条）'), item.guides.map((t) => h('p', 'dsh-tavern-guide-text', null, t))),
            ed ? h('div', 'dsh-tavern-guide-editor', null,
              h('p', 'dsh-tavern-settings-desc', null, '可增加、删除或修改 Guide，点击保存修改后生效。'),
              st.drafts.map((t, i) => h('div', null, null, h('label', null, null, 'Guide ' + (i + 1), h('textarea', 'dsh-tavern-regen-input', { rows: 3, maxlength: 2000, oninput: (e) => { st.drafts[i] = e.target.value; } }, t)),
                h('button', 'dsh-tavern-btn', { type: 'button', onclick: () => { st.drafts.splice(i, 1); ctx.rerender(); } }, '删除这条 Guide'))),
              h('div', 'dsh-tavern-guide-actions', null,
                h('button', 'dsh-tavern-btn', { type: 'button', disabled: st.drafts.length >= 20 || null, onclick: () => { st.drafts.push(''); ctx.rerender(); } }, '添加 Guide'),
                h('button', 'dsh-tavern-btn', { type: 'button', onclick: () => { if (!st.drafts.length || st.drafts.some((x) => !x.trim())) return ctx.toast('Guide 不能为空'); item.guides = st.drafts.slice(); st.editing = null; st.notice = '已保存到 Guide 库，已加载到游戏的指导不变。'; ctx.rerender(); } }, '保存修改'),
                h('button', 'dsh-tavern-btn', { type: 'button', onclick: () => { st.editing = null; ctx.rerender(); } }, '取消')))
              : h('div', 'dsh-tavern-guide-actions', null,
                h('button', 'dsh-tavern-btn primary', { type: 'button', disabled: !!st.editing || null, onclick: () => guideLoad(ctx, st, item) }, '加载到本局'),
                h('button', 'dsh-tavern-btn', { type: 'button', disabled: !!st.editing || null, onclick: () => { st.editing = item; st.drafts = [...item.guides]; st.notice = ''; ctx.rerender(); } }, '修改'),
                h('button', 'dsh-tavern-btn danger', { type: 'button', disabled: !!st.editing || null, onclick: () => guideDelete(ctx, st, item) }, '删除方案')));
        }))));
  }
  afterCss(`
body.demo-after .lmx{font-family:var(--fork-font-ui);color:var(--fork-ink);background:var(--fork-surface);min-height:100%;padding:16px 16px 96px;box-sizing:border-box;max-width:860px;margin:0 auto}
body.demo-after .lmx *{box-sizing:border-box}
body.demo-after .lmx button,body.demo-after .lmx input,body.demo-after .lmx textarea,body.demo-after .lmx select{font:inherit;color:var(--fork-ink)}
body.demo-after .lmx-top{display:flex;align-items:center;gap:8px;margin-bottom:12px}
body.demo-after .lmx-top h2{flex:1;margin:0;font-size:20px;font-weight:650;color:var(--fork-ink);background:transparent}
body.demo-after .lmx-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;min-width:44px;padding:0 14px;border-radius:14px;border:1px solid var(--fork-hairline);background:var(--fork-surface-2);color:var(--fork-ink);cursor:pointer;transition:transform .12s var(--fork-ease)}
body.demo-after .lmx-btn{white-space:nowrap;flex:none}
body.demo-after .lmx-row{flex-wrap:wrap}
body.demo-after .lmx-row>h3{min-width:0;overflow-wrap:anywhere}
body.demo-after .lmx-btn:active{transform:scale(.97)}
body.demo-after .lmx-btn.primary{background:var(--fork-accent);border-color:var(--fork-accent);color:var(--fork-on-accent,#fff);font-weight:600}
body.demo-after .lmx-btn.ghost{background:transparent;border-color:transparent}
body.demo-after .lmx-btn.danger{color:var(--fork-danger,#c0392b)}
body.demo-after .lmx-card{background:var(--fork-surface-2);border:1px solid var(--fork-hairline);border-radius:14px;padding:14px;margin-bottom:12px;display:flex;flex-direction:column;gap:12px;color:var(--fork-ink)}
body.demo-after .lmx-card h3{margin:0;font-size:16px;font-weight:600;flex:1;color:var(--fork-ink);background:transparent}
body.demo-after .lmx-row{display:flex;gap:8px;align-items:center}
body.demo-after .lmx-quote{margin:0;padding:8px 12px;border-left:3px solid var(--fork-accent);background:var(--fork-surface);border-radius:0 10px 10px 0;color:var(--fork-ink);font-size:14px;line-height:1.55}
body.demo-after .lmx-more{font-size:13px;color:var(--fork-ink-2)}
body.demo-after .lmx-badge{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:11px;font-size:12px;background:var(--fork-accent-soft);color:var(--fork-ink)}
body.demo-after .lmx-in{width:100%;min-height:44px;padding:10px 12px;border-radius:10px;border:1px solid var(--fork-hairline);background:var(--fork-surface);color:var(--fork-ink);font-size:16px;font-family:inherit}
body.demo-after .lmx-in:focus{outline:2px solid var(--fork-accent);outline-offset:-1px}
body.demo-after .lmx-code{font-family:var(--dsw-font-mono,monospace);font-size:14px}
body.demo-after .lmx-lbl{font-size:13px;color:var(--fork-ink-2);margin-bottom:6px;display:block}
body.demo-after .lmx-seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:2px;padding:3px;border-radius:12px;background:var(--fork-hover);border:1px solid var(--fork-hairline)}
body.demo-after .lmx-seg button{min-width:0;padding:0 4px;white-space:nowrap;font-size:13px;min-height:40px;border:0;border-radius:9px;background:transparent;color:var(--fork-ink-2);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px}
body.demo-after .lmx-seg button[aria-pressed=true]{background:var(--fork-surface);color:var(--fork-ink);font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.18)}
body.demo-after .lmx-seg b{font-weight:600;color:inherit;font-variant-numeric:tabular-nums}
body.demo-after .lmx-chip{min-height:40px;padding:0 14px;border-radius:20px;border:1px solid var(--fork-hairline);background:var(--fork-surface-2);color:var(--fork-ink-2);cursor:pointer}
body.demo-after .lmx-chip[aria-pressed=true]{background:var(--fork-accent-soft);border-color:var(--fork-accent);color:var(--fork-ink)}
body.demo-after .lmx-chips{display:flex;flex-wrap:wrap;gap:8px}
body.demo-after .lmx-sw{position:relative;width:52px;height:32px;border-radius:16px;border:1px solid var(--fork-hairline);background:var(--fork-hover);padding:0;flex:none;cursor:pointer}
body.demo-after .lmx-sw::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:var(--fork-surface);box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .15s var(--fork-ease)}
body.demo-after .lmx-sw[aria-checked=true]{background:var(--fork-accent);border-color:var(--fork-accent)}
body.demo-after .lmx-sw[aria-checked=true]::after{transform:translateX(20px)}
body.demo-after .lmx .lmx-sw::after{left:3px;top:3px;width:24px;height:24px;transform:none}
body.demo-after .lmx .lmx-sw[aria-checked=true]::after{transform:translateX(20px)}
body.demo-after .lmx-rule{background:var(--fork-surface-2);border:1px solid var(--fork-hairline);border-radius:14px;margin-bottom:8px;color:var(--fork-ink);overflow:hidden}
body.demo-after .lmx-rule[data-on=false] .lmx-rh{opacity:.6}
body.demo-after .lmx-rh{display:flex;align-items:center;gap:10px;padding:10px 12px;min-height:60px;cursor:pointer}
body.demo-after .lmx-rh>div{flex:1;min-width:0}
body.demo-after .lmx-rh b{display:block;font-weight:600;color:var(--fork-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
body.demo-after .lmx-rh code{display:block;font-size:12px;color:var(--fork-ink-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px}
body.demo-after .lmx-rb{padding:4px 12px 14px;border-top:1px solid var(--fork-hairline);display:flex;flex-direction:column;gap:14px}
body.demo-after .lmx-rb>.lmx-seg{margin-top:10px}
body.demo-after .lmx-out{margin:0;padding:10px 12px;border-radius:10px;background:var(--fork-surface);border:1px solid var(--fork-hairline);color:var(--fork-ink);white-space:pre-wrap;font-size:14px;line-height:1.6;overflow-wrap:anywhere}
body.demo-after .lmx-out mark{background:var(--fork-accent-soft);color:var(--fork-ink);border-radius:3px;padding:0 1px}
body.demo-after .lmx-err{color:var(--fork-danger,#c0392b);font-size:13px}
body.demo-after .lmx-fab{position:fixed;right:16px;bottom:16px;z-index:20;min-height:52px;border-radius:26px;padding:0 20px;box-shadow:0 8px 24px rgba(0,0,0,.28)}
body.demo-after .lmx-empty{padding:32px 16px;text-align:center;color:var(--fork-ink-2)}
body.demo-after .lmx .ap-popover{background:var(--fork-surface);color:var(--fork-ink);border:1px solid var(--fork-hairline)}
body.demo-after .lmx .ap-popover .ap-menu-item{min-height:44px;color:var(--fork-ink);background:transparent}
body.demo-after .lmx .ap-popover .ap-menu-item.is-danger{color:var(--fork-danger,#c0392b)}
`);
  const abtn = (cls, label, fn, icon, aria) => h('button', 'lmx-btn ' + (cls || ''), { type: 'button', 'aria-label': aria || label, title: aria || label, onclick: fn }, icon ? ico(icon) : null, label || null);
  function guideAfter(root, ctx, st) {
    root.append(h('div', 'lmx', null,
      h('div', 'lmx-top', null, h('h2', null, null, 'Guide 库'), st.items.length ? h('span', 'lmx-badge', null, st.items.length + ' 个方案') : null),
      !st.items.length ? h('div', 'lmx-empty', null, '还没有方案') : st.items.map((item) => {
        const ed = st.editing && st.editing.id === item.id;
        const isLoaded = !!st.loaded[item.id];
        return h('section', 'lmx-card', null,
          h('div', 'lmx-row', null, h('h3', null, null, item.name), isLoaded ? h('span', 'lmx-badge', null, '已加载') : null, h('span', 'lmx-badge', null, item.guides.length + ' 条'),
            pop(abtn('ghost', '', () => {}, 'more', item.name + ' 操作'), (close) => [mi('重命名', () => guideRename(ctx, st, item), false, close), mi('修改', () => { st.editing = item; st.drafts = [...item.guides]; ctx.rerender(); }, false, close), mi('删除方案', () => guideDelete(ctx, st, item), true, close)])),
          ed ? h('div', 'lmx-card', { style: { margin: 0 } },
            st.drafts.map((t, i) => h('div', 'lmx-row', { style: { alignItems: 'flex-start' } }, h('textarea', 'lmx-in', { rows: 3, 'aria-label': 'Guide ' + (i + 1), oninput: (e) => { st.drafts[i] = e.target.value; } }, t), abtn('ghost danger', '', () => { st.drafts.splice(i, 1); ctx.rerender(); }, 'trash', '删除这条 Guide'))),
            abtn('', '添加 Guide', () => { st.drafts.push(''); ctx.rerender(); }, 'plus'),
            h('div', 'lmx-row', null, abtn('', '取消', () => { st.editing = null; ctx.rerender(); }), abtn('primary', '保存', () => { if (!st.drafts.length || st.drafts.some((x) => !x.trim())) return ctx.toast('Guide 不能为空'); item.guides = st.drafts.slice(); st.editing = null; ctx.toast('已保存到 Guide 库，已加载到游戏的指导不变。'); ctx.rerender(); })))
            : [h('blockquote', 'lmx-quote', null, item.guides[0]), item.guides.length > 1 ? h('div', 'lmx-more', null, '另有 ' + (item.guides.length - 1) + ' 条：' + item.guides.slice(1).map((t) => t.slice(0, 10) + '…').join(' / ')) : null,
              h('div', 'lmx-row', null, abtn('primary', '加载到本局', () => guideLoad(ctx, st, item), 'play'), abtn('', '预览全部', () => ctx.modal({ title: item.name, body: (el) => el.append(...item.guides.map((t) => h('p', null, null, t))), size: 'sm' }), 'search'))]);
      })));
  }
  DemoTabs.register({ id: 'guide-library', title: 'Guide 库', render(root, ctx) { root.textContent = ''; const st = guideStore(ctx); (ctx.isAfter() ? guideAfter : guideBefore)(root, ctx, st); } });

  // =========================== 正则库 ===========================
  const PLACEMENTS = [[1, '用户输入'], [2, 'AI 输出'], [3, '斜杠命令'], [5, '世界书'], [6, '推理']];
  const SAMPLE = ['【旁白】雨声贴着窗棂滑下去，像有人在玻璃外面数着拍子。', '「你终于来了。」她把灯芯挑亮了一点，火苗在玻璃罩里抖了抖。', '【章节】3', '<thinking>她大概会问灯塔的事，先埋一个线索，不要一次说完。</thinking>', '地点：灯塔二层', '天气：暴雨', '时间：雨夜', '1. 问她为什么把灯留给你', '2. 先检查窗台上的水痕', '<details><summary>选项</summary>1. 问她为什么把灯留给你\n2. 先检查窗台上的水痕</details>'].join('\n');
  const R = (key, name, find, rep, o) => Object.assign({ key, name, findRegex: find, replaceString: rep, placement: [2], markdownOnly: false, promptOnly: false, runOnEdit: false, minDepth: null, maxDepth: null, trimStrings: '', enabled: true }, o || {});
  function rxStore(ctx) {
    const st = ctx.state.regex = ctx.state.regex || {
      global: [
        R('g1', '隐藏思考块', '/<thinking>[\\s\\S]*?<\\/thinking>/g', '', { markdownOnly: true }),
        R('g2', '章节标题', '/【章节】(\\d+)/g', '第 $1 章', { markdownOnly: true }),
        R('g3', '地点标签', '/地点：(.+)/g', '📍 $1'),
        R('g4', '旁白加框', '/【旁白】(.+)/g', '「旁白」$1', { enabled: false })
      ],
      preset: [R('p1', '去除选项 HTML', '/<details><summary>选项<\\/summary>[\\s\\S]*?<\\/details>/g', '', { promptOnly: true, sourceEnabled: true })],
      card: [R('c1', '雨声修正', '/雨声/g', '淅沥的雨声', { markdownOnly: true, sourceEnabled: true })],
      overrides: {}, open: new Set(), drafts: {}, query: '', filter: 'all', stateFilter: 'all', selected: new Set(), chainOpen: false, chainInput: SAMPLE, chainResult: null, tests: {}, tab: 'all', playMode: true
    };
    return st;
  }
  const entryOn = (st, src, e) => (src === 'global' ? e.enabled : st.overrides[e.key] !== undefined ? st.overrides[e.key] : e.sourceEnabled !== false);
  function parseRe(str) {
    const m = /^\/([\s\S]*)\/([a-z]*)$/.exec(str.trim());
    try { return m ? new RegExp(m[1], m[2].includes('g') ? m[2] : m[2]) : new RegExp(str.trim(), 'g'); } catch (e) { return null; }
  }
  function applyRule(rule, text) {
    const re = parseRe(rule.findRegex); if (!re) return { text, matches: 0, error: '查找正则无效' };
    let n = 0;
    const out = text.replace(re, (...a) => {
      n++; const groups = typeof a[a.length - 1] === 'object' ? a[a.length - 1] : null; const m0 = a[0];
      return String(rule.replaceString || '').replace(/\{\{match\}\}/g, m0).replace(/\$<(\w+)>/g, (_, k) => (groups && groups[k]) || '').replace(/\$(\d)/g, (_, i) => (typeof a[+i] === 'string' && +i > 0 ? a[+i] : ''));
    });
    return { text: out, matches: n };
  }
  const regexLayer = (e) => (e.markdownOnly && e.promptOnly ? '显示 + 上下文' : e.markdownOnly ? '仅显示层' : e.promptOnly ? '仅上下文层' : '永久替换');
  const regexPlacement = (e) => (e.placement.length ? PLACEMENTS.filter((p) => e.placement.includes(p[0])).map((p) => p[1]).join('、') : '未选作用位置');
  function runChain(st, input, layer) {
    const items = [];
    for (const src of ['global', 'preset', 'card']) for (const e of st[src]) if (entryOn(st, src, e)) items.push({ src, e });
    let text = input; const applied = [];
    for (const it of items) {
      if (layer === 'display' && it.e.promptOnly && !it.e.markdownOnly) continue;
      if (layer === 'context' && it.e.markdownOnly && !it.e.promptOnly) continue;
      const r = applyRule(it.e, text); if (r.matches) { applied.push({ it, matches: r.matches }); text = r.text; }
    }
    return { text, applied };
  }
  const SRC_LABEL = { global: '全局', preset: '本局预设', card: '本局人物卡' };

  function rxRows(st) {
    const q = st.query.trim().toLowerCase(), out = [];
    for (const src of ['global', 'preset', 'card']) {
      if (st.filter !== 'all' && st.filter !== src) continue;
      for (const e of st[src]) {
        const on = entryOn(st, src, e);
        if (st.stateFilter === 'enabled' && !on) continue; if (st.stateFilter === 'disabled' && on) continue;
        if (q && ![e.name, e.findRegex, e.replaceString].join('\n').toLowerCase().includes(q)) continue;
        out.push({ src, e, on });
      }
    }
    return out;
  }
  function rxToggle(ctx, st, src, e) {
    if (src === 'global') { e.enabled = !e.enabled; ctx.toast(e.name + (e.enabled ? ' 已启用' : ' 已停用')); }
    else { st.overrides[e.key] = !entryOn(st, src, e); ctx.toast('本局覆盖：' + e.name + (st.overrides[e.key] ? ' 已启用' : ' 已停用')); }
    ctx.rerender();
  }
  const draftOf = (st, e) => st.drafts[e.key] || e;
  function patchDraft(ctx, st, e, p) { const d = st.drafts[e.key] = Object.assign({}, draftOf(st, e), p); return d; }
  function rxSave(ctx, st, e) {
    const d = st.drafts[e.key]; if (!d) return;
    if (!d.findRegex.trim()) return ctx.toast('查找正则不能为空');
    if (!parseRe(d.findRegex)) return ctx.toast('查找正则无效');
    Object.assign(e, d); delete st.drafts[e.key]; ctx.toast('已保存'); ctx.rerender();
  }
  async function rxDelete(ctx, st, e) {
    if (!await ctx.confirm('删除「' + e.name + '」？删除后所有存档都不再应用这条规则。')) return;
    st.global = st.global.filter((x) => x !== e); st.open.delete(e.key); delete st.drafts[e.key]; ctx.rerender();
  }
  function rxNew(ctx, st) {
    const e = R('g' + Date.now(), '未命名正则', '', '', {}); st.global.unshift(e); st.open.add(e.key); st.drafts[e.key] = Object.assign({}, e); ctx.rerender();
  }
  function rxMove(ctx, st, e, d) { const a = st.global, i = a.indexOf(e), j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; ctx.rerender(); }
  function rxDup(ctx, st, e, copyOnly) { const c = Object.assign({}, e, { key: 'g' + Date.now(), name: e.name + ' 副本', enabled: false }); delete c.sourceEnabled; st.global.push(c); ctx.toast(copyOnly ? '已复制到全局正则（默认停用）。' : '已复制一条全局正则（默认停用）。'); ctx.rerender(); }

  function rxTest(ctx, st, e, d, mkOut) {
    const t = st.tests[e.key] = st.tests[e.key] || { input: SAMPLE };
    const res = applyRule(d, t.input);
    return { t, res };
  }
  function layerSwitches(ctx, st, e, d) {
    const row = (label, on, fn) => h('label', 'dsh-tavern-rx-check', null, h('button', 'dsh-tavern-rx-switch', { type: 'button', role: 'switch', 'aria-checked': !!on, 'aria-label': label, onclick: fn }), h('span', null, null, label));
    return h('div', 'dsh-tavern-rx-layers', null,
      row('仅显示层', d.markdownOnly, () => { patchDraft(ctx, st, e, { markdownOnly: !d.markdownOnly }); ctx.rerender(); }) ,
      row('仅上下文层', d.promptOnly, () => { patchDraft(ctx, st, e, { promptOnly: !d.promptOnly }); ctx.rerender(); }),
      h('span', 'dsh-tavern-rx-hint', null, '两个都不勾＝永久替换（显示和上下文都改）；两个都勾＝两层分别替换，原始输出仍留档。'));
  }
  function rxEditorBefore(ctx, st, e) {
    const d = draftOf(st, e), dirty = !!st.drafts[e.key];
    const fld = (label, ctl, hint) => h('div', 'dsh-tavern-rx-field', null, h('span', 'dsh-tavern-rx-label', null, label), ctl, hint ? h('span', 'dsh-tavern-rx-hint', null, hint) : null);
    const inp = (key, rows, hint, label) => h(rows ? 'textarea' : 'input', rows ? 'dsh-tavern-rx-code' : 'fork-inline-input', { rows, value: d[key], spellcheck: 'false', 'aria-label': label, oninput: (ev) => { patchDraft(ctx, st, e, { [key]: ev.target.value }); const sv = document.querySelector('.rx-save-' + e.key); if (sv) sv.disabled = false; } }, rows ? d[key] : null);
    const { t, res } = rxTest(ctx, st, e, d);
    return h('div', 'dsh-tavern-rx-editor', null,
      fld('名称', inp('name', 0, '', '名称')),
      fld('查找正则', inp('findRegex', 3, '', '查找正则'), 'SillyTavern 格式，支持 /pattern/flags。'),
      !parseRe(d.findRegex || '/(?:)/') && d.findRegex ? h('p', 'dsh-tavern-rx-error', { role: 'alert' }, '查找正则无效') : null,
      fld('替换内容', inp('replaceString', 2, '', '替换内容'), '可用 $1、$<name>、{{match}}，留空表示删除。'),
      fld('作用位置', h('div', 'dsh-tavern-rx-chips', null, PLACEMENTS.map(([id, label]) => h('button', 'dsh-tavern-rx-chip' + (d.placement.includes(id) ? ' is-on' : ''), { type: 'button', 'aria-pressed': d.placement.includes(id), onclick: () => { patchDraft(ctx, st, e, { placement: d.placement.includes(id) ? d.placement.filter((x) => x !== id) : [...d.placement, id] }); ctx.rerender(); } }, label))), '通常只需要「AI 输出」；不选任何位置时这条规则不会运行。'),
      h('div', 'dsh-tavern-rx-field', null, h('span', 'dsh-tavern-rx-label', null, '作用层'), layerSwitches(ctx, st, e, d)),
      h('details', 'dsh-tavern-rx-advanced', null, h('summary', null, null, '高级选项', h('span', 'dsh-tavern-rx-hint', null, '深度、修剪、编辑时运行')),
        h('div', 'dsh-tavern-rx-advanced-body', null,
          h('label', 'dsh-tavern-rx-check', null, h('button', 'dsh-tavern-rx-switch', { type: 'button', role: 'switch', 'aria-checked': !!d.runOnEdit, 'aria-label': '编辑消息时也运行', onclick: () => { patchDraft(ctx, st, e, { runOnEdit: !d.runOnEdit }); ctx.rerender(); } }), h('span', null, null, '编辑消息时也运行')),
          h('div', 'dsh-tavern-rx-grid', null, fld('深度范围', h('div', 'dsh-tavern-rx-range', null, h('input', 'fork-inline-input', { type: 'number', min: 0, placeholder: '最小', 'aria-label': '最小深度', value: d.minDepth ?? '', onchange: (ev) => patchDraft(ctx, st, e, { minDepth: ev.target.value === '' ? null : +ev.target.value }) }), h('span', null, null, '到'), h('input', 'fork-inline-input', { type: 'number', min: 0, placeholder: '最大', 'aria-label': '最大深度', value: d.maxDepth ?? '', onchange: (ev) => patchDraft(ctx, st, e, { maxDepth: ev.target.value === '' ? null : +ev.target.value }) })), '0 = 最新一条，留空不限。'),
            fld('修剪字符串', h('input', 'fork-inline-input', { placeholder: '例如：\\n, 　', 'aria-label': '修剪字符串', value: d.trimStrings, onchange: (ev) => patchDraft(ctx, st, e, { trimStrings: ev.target.value }) }))))),
      h('div', 'dsh-tavern-rx-test', null, h('div', 'dsh-tavern-rx-test-actions', null, h('b', null, null, '试运行'), h('span', 'dsh-tavern-rx-test-meta', null, res.error || (res.matches ? '匹配 ' + res.matches + ' 处' : '没有命中'))),
        h('textarea', 'dsh-tavern-rx-code', { rows: 4, 'aria-label': '试运行文本', oninput: (ev) => { t.input = ev.target.value; const o = ev.target.closest('.dsh-tavern-rx-test').querySelector('pre'); const r = applyRule(draftOf(st, e), t.input); o.textContent = r.text || '（空）'; } }, t.input),
        h('pre', 'dsh-tavern-rx-test-out', null, res.text || '（空）')),
      h('div', 'dsh-tavern-rx-actions', null,
        h('button', 'dsh-tavern-btn danger dsh-tavern-rx-small', { type: 'button', onclick: () => rxDelete(ctx, st, e) }, '删除'),
        h('button', 'dsh-tavern-btn dsh-tavern-rx-small', { type: 'button', onclick: () => rxDup(ctx, st, e) }, '复制'),
        h('button', 'dsh-tavern-btn dsh-tavern-rx-small', { type: 'button', disabled: st.global[0] === e || null, onclick: () => rxMove(ctx, st, e, -1) }, '上移'),
        h('button', 'dsh-tavern-btn dsh-tavern-rx-small', { type: 'button', disabled: st.global[st.global.length - 1] === e || null, onclick: () => rxMove(ctx, st, e, 1) }, '下移'),
        h('span', 'dsh-tavern-rx-spacer'), h('span', 'dsh-tavern-rx-dirty', null, dirty ? '未保存' : ''),
        h('button', 'dsh-tavern-btn dsh-tavern-rx-small', { type: 'button', onclick: () => { delete st.drafts[e.key]; st.open.delete(e.key); ctx.rerender(); } }, '取消'),
        h('button', 'dsh-tavern-btn primary dsh-tavern-rx-small rx-save-' + e.key, { type: 'button', disabled: !dirty || null, onclick: () => rxSave(ctx, st, e) }, '保存')));
  }
  function rxSourceEditorBefore(ctx, st, src, e) {
    const on = entryOn(st, src, e), overridden = st.overrides[e.key] !== undefined;
    const { t, res } = rxTest(ctx, st, e, e);
    return h('div', 'dsh-tavern-rx-editor', null,
      h('p', 'dsh-tavern-rx-note', null, '来自' + SRC_LABEL[src] + '，这里的开关只影响本局，不修改来源文件。'),
      h('div', 'dsh-tavern-rx-field', null, h('span', 'dsh-tavern-rx-label', null, '查找正则'), h('pre', 'dsh-tavern-rx-code', null, e.findRegex || '（空）')),
      h('div', 'dsh-tavern-rx-field', null, h('span', 'dsh-tavern-rx-label', null, '替换内容'), h('pre', 'dsh-tavern-rx-code', null, e.replaceString || '（空）')),
      h('div', 'dsh-tavern-rx-meta', null, h('div', null, null, '作用位置：' + regexPlacement(e)), h('div', null, null, '作用层：' + regexLayer(e) + (e.runOnEdit ? ' · 编辑时运行' : '')), h('div', null, null, '深度：' + (e.minDepth ?? '0') + ' 到 ' + (e.maxDepth ?? '∞')), h('div', null, null, '来源：' + (e.sourceEnabled !== false ? '启用' : '停用') + ' · 本局：' + (on ? '启用' : '停用'))),
      h('div', 'dsh-tavern-rx-actions', null, h('button', 'dsh-tavern-btn dsh-tavern-rx-small', { type: 'button', onclick: () => rxDup(ctx, st, e, true) }, '复制到全局'),
        overridden ? h('button', 'dsh-tavern-btn dsh-tavern-rx-small', { type: 'button', onclick: () => { delete st.overrides[e.key]; ctx.toast('已恢复跟随来源设置。'); ctx.rerender(); } }, '恢复跟随来源') : null,
        h('span', 'dsh-tavern-rx-spacer'), h('span', 'dsh-tavern-rx-dirty', null, overridden ? '本局覆盖已生效' : '')),
      h('div', 'dsh-tavern-rx-test', null, h('div', 'dsh-tavern-rx-test-actions', null, h('b', null, null, '试运行'), h('span', 'dsh-tavern-rx-test-meta', null, res.matches ? '匹配 ' + res.matches + ' 处' : '没有命中')), h('pre', 'dsh-tavern-rx-test-out', null, res.text)));
  }
  function rxRowBefore(ctx, st, it) {
    const { src, e, on } = it, open = st.open.has(e.key), cur = src === 'global' ? draftOf(st, e) : e, checked = st.selected.has(src + ':' + e.key);
    const tags = [h('span', 'dsh-tavern-rx-tag', null, regexPlacement(cur)), h('span', 'dsh-tavern-rx-tag layer', null, regexLayer(cur))];
    if (cur.runOnEdit) tags.push(h('span', 'dsh-tavern-rx-tag', null, '编辑时运行'));
    if (cur.minDepth != null || cur.maxDepth != null) tags.push(h('span', 'dsh-tavern-rx-tag', null, '深度 ' + (cur.minDepth ?? 0) + '–' + (cur.maxDepth ?? '∞')));
    if (src !== 'global' && st.overrides[e.key] !== undefined) tags.push(h('span', 'dsh-tavern-rx-tag override', null, '本局覆盖'));
    else if (src !== 'global' && e.sourceEnabled === false) tags.push(h('span', 'dsh-tavern-rx-tag off', null, '来源已停用'));
    if (src === 'global' && st.drafts[e.key]) tags.push(h('span', 'dsh-tavern-rx-tag dirty', null, '未保存'));
    return h('article', 'dsh-tavern-rx-row' + (open ? ' is-open' : '') + (on ? '' : ' is-disabled') + (checked ? ' is-selected' : '') + ' src-' + src, null,
      h('div', 'dsh-tavern-rx-row-head', { role: 'button', tabindex: 0, 'aria-expanded': open, onclick: (ev) => { if (ev.target.closest('[data-stop],button')) return; open ? st.open.delete(e.key) : st.open.add(e.key); ctx.rerender(); } },
        h('label', 'dsh-tavern-rx-select', { 'data-stop': '' }, h('button', 'demo-sw-rx', { type: 'button', role: 'switch', 'aria-checked': checked, 'aria-label': '选择 ' + e.name, onclick: () => { checked ? st.selected.delete(src + ':' + e.key) : st.selected.add(src + ':' + e.key); ctx.rerender(); } })),
        h('div', 'dsh-tavern-rx-row-main', null, h('div', 'dsh-tavern-rx-row-title', null, h('b', null, null, cur.name || '未命名正则')),
          h('div', 'dsh-tavern-rx-row-preview', null, h('code', null, null, cur.findRegex || '（空）'), ' → ', h('code', null, null, cur.replaceString || '（删除匹配）')), h('div', 'dsh-tavern-rx-tags', null, tags)),
        h('button', 'dsh-tavern-rx-switch', { type: 'button', role: 'switch', 'aria-checked': !!on, 'aria-label': e.name + (on ? ' 已启用' : ' 已停用'), onclick: (ev) => { ev.stopPropagation(); rxToggle(ctx, st, src, e); } }),
        h('span', 'dsh-tavern-rx-caret', { 'aria-hidden': 'true' })),
      open ? (src === 'global' ? rxEditorBefore(ctx, st, e) : rxSourceEditorBefore(ctx, st, src, e)) : null);
  }
  function rxExportAll(st) { dl('regex-global.json', st.global.map(({ key, ...r }) => r)); }
  function rxBefore(root, ctx, st) {
    const rows = rxRows(st), all = ['global', 'preset', 'card'].flatMap((s) => st[s].map((e) => ({ s, e, on: entryOn(st, s, e) })));
    const counts = { all: all.length, global: st.global.length, preset: st.preset.length, card: st.card.length };
    const sc = { all: all.length, enabled: all.filter((x) => x.on).length, disabled: all.filter((x) => !x.on).length };
    const sel = st.selected.size;
    const bulk = (on) => { for (const k of st.selected) { const [s, key] = k.split(':'); const e = st[s].find((x) => x.key === key); if (!e) continue; if (s === 'global') e.enabled = on; else st.overrides[key] = on; } ctx.toast((on ? '已启用全部' : '已停用全部') + '选中的正则'); ctx.rerender(); };
    const group = (src, title, sub, empty) => {
      const list = rows.filter((r) => r.src === src);
      return h('section', 'dsh-tavern-rx-group', null, h('div', 'dsh-tavern-rx-group-head', null, h('div', 'dsh-tavern-rx-group-title', null, h('span', 'dsh-tavern-rx-dot ' + src), h('b', null, null, title), h('span', 'dsh-tavern-rx-count', null, list.length), sub ? h('span', 'dsh-tavern-rx-group-sub', null, sub) : null)),
        list.length ? list.map((it) => rxRowBefore(ctx, st, it)) : h('p', 'dsh-tavern-rx-empty', null, empty));
    };
    const lastChain = st.chainResult;
    root.append(h('div', 'dsh-tavern-user-profile dsh-tavern-rx', null,
      h('div', 'dsh-tavern-status-head dsh-tavern-rx-head', null, h('div', 'dsh-tavern-status-title', null, '正则库'),
        h('div', 'dsh-tavern-rx-head-actions dsh-tavern-library-head-actions', null,
          h('button', 'dsh-tavern-btn dsh-tavern-rx-small', { type: 'button', onclick: () => { ctx.toast('已刷新'); ctx.rerender(); } }, '刷新'),
          h('button', 'dsh-tavern-btn dsh-tavern-rx-small', { type: 'button', onclick: () => ctx.stub('导入正则 JSON 文件') }, '导入'),
          h('button', 'dsh-tavern-btn dsh-tavern-rx-small', { type: 'button', onclick: () => rxExportAll(st) }, '导出'),
          h('button', 'dsh-tavern-btn primary dsh-tavern-rx-small', { type: 'button', onclick: () => rxNew(ctx, st) }, '新建'))),
      h('div', 'dsh-tavern-user-profile-body dsh-tavern-rx-body', null,
        h('p', 'dsh-tavern-settings-desc', null, '管理会作用于正文的正则。执行顺序：全局 → 预设 → 人物卡。全局改动立即生效；预设和人物卡只显示本局来源，开关只影响本局，不修改来源文件。'),
        h('div', 'dsh-tavern-rx-stats', null, h('span', null, null, counts.all + ' 条'), h('span', null, null, sc.enabled + ' 条启用'), h('span', null, null, '预设 默认叙事预设'), h('span', null, null, '人物卡 雾港侦探社')),
        h('details', 'dsh-tavern-rx-chain', { open: st.chainOpen || null, ontoggle: (ev) => { st.chainOpen = ev.target.open; } }, h('summary', null, null, '全链路试运行', h('span', 'dsh-tavern-rx-hint', null, '全局 → 预设 → 人物卡')),
          h('div', 'dsh-tavern-rx-chain-body', null,
            h('textarea', 'dsh-tavern-rx-code', { rows: 5, 'aria-label': '全链路试运行文本', oninput: (ev) => { st.chainInput = ev.target.value; } }, st.chainInput),
            h('div', 'dsh-tavern-rx-chain-tools', null, h('button', 'dsh-tavern-btn', { type: 'button', onclick: () => { st.chainOpen = true; st.chainResult = runChain(st, st.chainInput, 'all'); ctx.rerender(); } }, '运行'), lastChain ? h('span', 'dsh-tavern-rx-test-meta', null, lastChain.applied.length + ' 条命中') : null),
            lastChain ? [h('div', 'dsh-tavern-rx-steps', null, lastChain.applied.map((a) => h('div', 'dsh-tavern-rx-step', null, h('span', 'dsh-tavern-rx-dot ' + a.it.src), h('span', 'dsh-tavern-rx-step-name', null, SRC_LABEL[a.it.src] + ' · ' + a.it.e.name), h('span', 'dsh-tavern-rx-step-n', null, a.matches + ' 处')))), h('pre', 'dsh-tavern-rx-test-out', null, lastChain.text || '（空）')] : null)),
        h('div', 'dsh-tavern-rx-toolbar', null,
          h('input', 'dsh-tavern-rx-search', { type: 'search', 'aria-label': '搜索正则', placeholder: '搜索名称、查找规则或替换内容', value: st.query, oninput: (ev) => { st.query = ev.target.value; ctx.rerender(); const i = root.querySelector('.dsh-tavern-rx-search'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } }),
          h('div', 'dsh-tavern-rx-filters', null, [['all', '全部'], ['global', '全局'], ['preset', '预设'], ['card', '人物卡']].map(([k, t]) => h('button', 'dsh-tavern-rx-filter' + (st.filter === k ? ' is-on' : ''), { type: 'button', onclick: () => { st.filter = k; ctx.rerender(); } }, t, h('span', 'dsh-tavern-rx-filter-count', null, counts[k])))),
          h('div', 'dsh-tavern-rx-state-filters', { role: 'group', 'aria-label': '按启用状态筛选' }, h('span', 'dsh-tavern-rx-state-label', null, '状态'), [['all', '全部'], ['enabled', '已启用'], ['disabled', '已停用']].map(([k, t]) => h('button', 'dsh-tavern-rx-filter dsh-tavern-rx-state-filter' + (st.stateFilter === k ? ' is-on' : ''), { type: 'button', 'aria-pressed': st.stateFilter === k, onclick: () => { st.stateFilter = k; ctx.rerender(); } }, t, h('span', 'dsh-tavern-rx-filter-count', null, sc[k]))))),
        h('div', 'dsh-tavern-rx-bulk', { role: 'group', 'aria-label': '批量操作' }, h('span', 'dsh-tavern-rx-bulk-count', null, sel ? '已选 ' + sel + ' 条' : '未选择'),
          h('button', 'dsh-tavern-btn dsh-tavern-rx-small', { type: 'button', onclick: () => { rows.forEach((r) => st.selected.add(r.src + ':' + r.e.key)); ctx.rerender(); } }, '全选当前'),
          sel ? [h('button', 'dsh-tavern-btn dsh-tavern-rx-small', { type: 'button', onclick: () => { st.selected.clear(); ctx.rerender(); } }, '清除'), h('span', 'dsh-tavern-rx-spacer'), h('button', 'dsh-tavern-btn dsh-tavern-rx-small', { type: 'button', onclick: () => bulk(true) }, '启用'), h('button', 'dsh-tavern-btn dsh-tavern-rx-small', { type: 'button', onclick: () => bulk(false) }, '停用'),
            h('button', 'dsh-tavern-btn dsh-tavern-rx-small', { type: 'button', onclick: () => dl('regex-selected.json', [...st.selected].map((k) => { const [s, key] = k.split(':'); return st[s].find((x) => x.key === key); }).filter(Boolean)) }, '导出'),
            h('button', 'dsh-tavern-btn danger dsh-tavern-rx-small', { type: 'button', title: '只删除选中的全局正则；预设/人物卡规则来自来源文件', onclick: async () => { const keys = [...st.selected].filter((k) => k.startsWith('global:')).map((k) => k.slice(7)); if (!keys.length) return ctx.toast('只能删除全局正则'); if (!await ctx.confirm('删除选中的 ' + keys.length + ' 条全局正则？')) return; st.global = st.global.filter((x) => !keys.includes(x.key)); st.selected.clear(); ctx.rerender(); } }, '删除')] : null),
        (st.filter === 'all' || st.filter === 'global') ? group('global', '全局正则', '所有存档生效 · 最先执行 · tavern-extension-settings.json › regex', st.query || st.stateFilter !== 'all' ? '没有匹配的全局正则。' : '暂无全局正则。点「新建」写一条，或从酒馆导入。') : null,
        (st.filter === 'all' || st.filter === 'preset') ? group('preset', '本局预设', '默认叙事预设', '本局没有载入预设，或预设没有正则。') : null,
        (st.filter === 'all' || st.filter === 'card') ? group('card', '本局人物卡', '雾港侦探社', '本局没有绑定人物卡，或人物卡没有正则。') : null,
        h('p', 'dsh-tavern-rx-footer', null, '预设/人物卡的正则来自本局快照；开关只影响本局，要修改来源文件请到预设编辑器或人物卡工作台。'))));
  }
  DemoTabs.css(`
.dsh-tavern-rx-editor,.dsh-tavern-rx-field{min-width:0;max-width:100%;box-sizing:border-box}
.dsh-tavern-rx-editor input,.dsh-tavern-rx-editor textarea,.dsh-tavern-rx-editor select{max-width:100%;min-width:0;box-sizing:border-box}
.dsh-tavern-rx-code{white-space:pre-wrap;word-break:break-all;max-width:100%;box-sizing:border-box}
.demo-sw-rx{width:18px;height:18px;border-radius:4px;border:1.5px solid var(--fork-ink-3);background:transparent;padding:0;min-height:0!important;cursor:pointer}
.demo-sw-rx[aria-checked=true]{background:var(--fork-accent);border-color:var(--fork-accent)}
button.dsh-tavern-rx-switch{position:relative;width:36px;height:22px;border-radius:11px;border:0;background:var(--fork-hover);padding:0;flex:none;cursor:pointer}
button.dsh-tavern-rx-switch::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:var(--fork-surface);box-shadow:0 1px 2px rgba(0,0,0,.35);transition:transform .15s}
button.dsh-tavern-rx-switch[aria-checked=true]{background:var(--fork-accent)}button.dsh-tavern-rx-switch[aria-checked=true]::after{transform:translateX(14px)}
.dsh-tavern-rx-check{display:flex;align-items:center;gap:8px}
.lm-in{width:100%}
`);

  // ---- AFTER regex
  function rxAfter(root, ctx, st) {
    const all = ['global', 'preset', 'card'].flatMap((s) => st[s].map((e) => ({ s, e, on: entryOn(st, s, e) })));
    const counts = { all: all.length, global: st.global.length, preset: st.preset.length, card: st.card.length };
    const rows = rxRows(st);
    const sw = (on, fn, label) => h('button', 'lmx-sw', { type: 'button', role: 'switch', 'aria-checked': !!on, 'aria-label': label, onclick: (ev) => { ev.stopPropagation(); fn(); } });
    const seg = (opts, val, fn, aria) => h('div', 'lmx-seg', { role: 'group', 'aria-label': aria }, opts.map(([k, t, n]) => h('button', null, { type: 'button', 'aria-pressed': val === k, onclick: () => fn(k) }, t, n != null ? h('b', null, null, n) : null)));
    const highlight = (text, re) => { const frag = document.createDocumentFragment(); if (!re) { frag.append(text); return frag; } let last = 0, m; re.lastIndex = 0; let guard = 0; while ((m = re.exec(text)) && guard++ < 200) { if (m[0] === '') { re.lastIndex++; continue; } frag.append(text.slice(last, m.index), h('mark', null, null, m[0])); last = m.index + m[0].length; if (!re.global) break; } frag.append(text.slice(last)); return frag; };
    const ruleCard = (it) => {
      const { src, e, on } = it, open = st.open.has(e.key), d = src === 'global' ? draftOf(st, e) : e, dirty = !!st.drafts[e.key];
      const t = (st.tests[e.key] = st.tests[e.key] || { input: SAMPLE }), res = applyRule(d, t.input), re = parseRe(d.findRegex || '');
      const layerKey = d.markdownOnly && d.promptOnly ? 'both' : d.markdownOnly ? 'display' : d.promptOnly ? 'context' : 'perm';
      const body = open ? h('div', 'lmx-rb', null,
        src !== 'global' ? h('div', 'lmx-more', null, '来自' + SRC_LABEL[src] + ' · 开关只影响本局') : null,
        h('div', null, null, h('span', 'lmx-lbl', null, '名称'), src === 'global' ? h('input', 'lmx-in', { value: d.name, 'aria-label': '名称', oninput: (ev) => { patchDraft(ctx, st, e, { name: ev.target.value }); } }) : h('div', null, null, d.name)),
        h('div', null, null, h('span', 'lmx-lbl', null, '查找正则'), src === 'global' ? h('textarea', 'lmx-in lmx-code', { rows: 2, spellcheck: 'false', 'aria-label': '查找正则', oninput: (ev) => { patchDraft(ctx, st, e, { findRegex: ev.target.value }); const r = applyRule(draftOf(st, e), t.input); const out = ev.target.closest('.lmx-rb').querySelector('.lmx-out'); out.textContent = ''; out.append(highlight(r.text, null)); } }, d.findRegex) : h('pre', 'lmx-out lmx-code', null, d.findRegex),
          !re && d.findRegex ? h('div', 'lmx-err', { role: 'alert' }, '查找正则无效') : null),
        h('div', null, null, h('span', 'lmx-lbl', null, '替换为（留空＝删除）'), src === 'global' ? h('input', 'lmx-in lmx-code', { value: d.replaceString, placeholder: '$1、$<name>、{{match}}', 'aria-label': '替换内容', oninput: (ev) => { patchDraft(ctx, st, e, { replaceString: ev.target.value }); } }) : h('pre', 'lmx-out lmx-code', null, d.replaceString || '（删除匹配）')),
        h('div', null, null, h('span', 'lmx-lbl', null, '作用位置'), h('div', 'lmx-chips', null, PLACEMENTS.map(([id, label]) => h('button', 'lmx-chip', { type: 'button', 'aria-pressed': d.placement.includes(id), disabled: src !== 'global' || null, onclick: () => { patchDraft(ctx, st, e, { placement: d.placement.includes(id) ? d.placement.filter((x) => x !== id) : [...d.placement, id] }); ctx.rerender(); } }, label)))),
        h('div', null, null, h('span', 'lmx-lbl', null, '改哪一层'), seg([['perm', '全部'], ['display', '仅显示'], ['context', '仅模型'], ['both', '两层']], layerKey, (k) => { if (src !== 'global') return; patchDraft(ctx, st, e, { markdownOnly: k === 'display' || k === 'both', promptOnly: k === 'context' || k === 'both' }); ctx.rerender(); }, '作用层')),
        h('details', null, null, h('summary', 'lmx-lbl', { style: { cursor: 'pointer', minHeight: '44px', display: 'flex', alignItems: 'center' } }, '更多选项'),
          h('div', 'lmx-rb', { style: { border: 0, padding: '0' } },
            h('div', 'lmx-row', null, h('span', null, { style: { flex: 1 } }, '编辑消息时也运行'), sw(d.runOnEdit, () => { if (src !== 'global') return; patchDraft(ctx, st, e, { runOnEdit: !d.runOnEdit }); ctx.rerender(); }, '编辑消息时也运行')),
            h('div', 'lmx-row', null, h('input', 'lmx-in', { type: 'number', min: 0, placeholder: '最小深度', 'aria-label': '最小深度', value: d.minDepth ?? '', disabled: src !== 'global' || null, onchange: (ev) => patchDraft(ctx, st, e, { minDepth: ev.target.value === '' ? null : +ev.target.value }) }), h('span', null, null, '到'), h('input', 'lmx-in', { type: 'number', min: 0, placeholder: '最大深度', 'aria-label': '最大深度', value: d.maxDepth ?? '', disabled: src !== 'global' || null, onchange: (ev) => patchDraft(ctx, st, e, { maxDepth: ev.target.value === '' ? null : +ev.target.value }) })))),
        h('div', null, null, h('span', 'lmx-lbl', null, '试运行 · ' + (res.error || (res.matches ? '命中 ' + res.matches + ' 处' : '没有命中'))),
          h('textarea', 'lmx-in', { rows: 3, 'aria-label': '试运行文本', oninput: (ev) => { t.input = ev.target.value; const r = applyRule(draftOf(st, e), t.input); const out = ev.target.nextSibling; out.textContent = r.text; } }, t.input), h('pre', 'lmx-out', { style: { marginTop: '8px' } }, res.text)),
        h('div', 'lmx-row', { style: { flexWrap: 'wrap' } },
          src === 'global' ? [abtn('danger', '删除', () => rxDelete(ctx, st, e), 'trash'), abtn('', '复制', () => rxDup(ctx, st, e), 'copy')] : [abtn('', '复制到全局', () => rxDup(ctx, st, e, true), 'copy'), st.overrides[e.key] !== undefined ? abtn('', '恢复跟随来源', () => { delete st.overrides[e.key]; ctx.rerender(); }) : null],
          h('span', null, { style: { flex: 1 } }),
          src === 'global' ? [dirty ? abtn('', '放弃', () => { delete st.drafts[e.key]; ctx.rerender(); }) : null, abtn('primary', '保存', () => rxSave(ctx, st, e))] : null)) : null;
      return h('article', 'lmx-rule', { 'data-on': on }, h('div', 'lmx-rh', { role: 'button', tabindex: 0, 'aria-expanded': open, onclick: (ev) => { if (ev.target.closest('.lmx-sw')) return; open ? st.open.delete(e.key) : st.open.add(e.key); ctx.rerender(); } },
        h('div', null, null, h('b', null, null, d.name || '未命名正则', dirty ? h('span', 'lmx-badge', { style: { marginLeft: '8px' } }, '未保存') : null), h('code', null, null, (d.findRegex || '（空）') + ' → ' + (d.replaceString || '（删除）')),
          h('div', 'lmx-row', { style: { marginTop: '6px', flexWrap: 'wrap', gap: '6px' } }, h('span', 'lmx-badge', null, regexLayer(d)), h('span', 'lmx-badge', null, regexPlacement(d)), src !== 'global' ? h('span', 'lmx-badge', null, SRC_LABEL[src]) : null, st.overrides[e.key] !== undefined ? h('span', 'lmx-badge', null, '本局覆盖') : null)),
        sw(on, () => rxToggle(ctx, st, src, e), e.name + (on ? ' 已启用' : ' 已停用'))), body);
    };
    const lastChain = st.chainResult;
    root.append(h('div', 'lmx', null,
      h('div', 'lmx-top', null, h('h2', null, null, '正则库'), pop(abtn('ghost', '', () => {}, 'more', '更多'), (close) => [mi('导入', () => ctx.stub('导入正则 JSON 文件'), false, close), mi('导出全局', () => rxExportAll(st), false, close), mi('刷新', () => { ctx.toast('已刷新'); ctx.rerender(); }, false, close)])),
      h('div', 'lmx-top', null, h('label', null, { style: { position: 'relative', display: 'flex', flex: 1, alignItems: 'center' } }, h('span', null, { style: { position: 'absolute', left: '12px', color: 'var(--fork-ink-3)' } }, ico('search')), h('input', 'lmx-in', { type: 'search', placeholder: '搜索名称、查找规则或替换内容', 'aria-label': '搜索正则', style: { paddingLeft: '40px' }, value: st.query, oninput: (ev) => { st.query = ev.target.value; ctx.rerender(); const i = root.querySelector('input[type=search]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } }))),
      seg([['all', '全部', counts.all], ['global', '全局', counts.global], ['preset', '预设', counts.preset], ['card', '人物卡', counts.card]], st.filter, (k) => { st.filter = k; ctx.rerender(); }, '来源'),
      h('div', 'lmx-chips', { style: { margin: '12px 0' }, role: 'group', 'aria-label': '按启用状态筛选' }, [['all', '全部'], ['enabled', '已启用'], ['disabled', '已停用']].map(([k, t]) => h('button', 'lmx-chip', { type: 'button', 'aria-pressed': st.stateFilter === k, onclick: () => { st.stateFilter = k; ctx.rerender(); } }, t))),
      rows.length ? rows.map(ruleCard) : h('div', 'lmx-empty', null, '没有匹配的正则'),
      h('section', 'lmx-card', { style: { marginTop: '16px' } }, h('div', 'lmx-row', null, h('h3', null, null, '全链路试运行'), h('span', 'lmx-badge', null, '全局 → 预设 → 人物卡')),
        h('textarea', 'lmx-in', { rows: 4, 'aria-label': '全链路试运行文本', oninput: (ev) => { st.chainInput = ev.target.value; } }, st.chainInput),
        abtn('primary', '运行', () => { st.chainResult = runChain(st, st.chainInput, 'all'); ctx.rerender(); }, 'play'),
        lastChain ? [h('div', 'lmx-chips', null, lastChain.applied.map((a) => h('span', 'lmx-badge', null, a.it.e.name + ' ×' + a.matches))), h('pre', 'lmx-out', null, lastChain.text)] : null),
      h('button', 'lmx-btn primary lmx-fab', { type: 'button', onclick: () => rxNew(ctx, st) }, ico('plus'), '新建')));
  }
  DemoTabs.register({ id: 'regex-library', title: '正则库', render(root, ctx) { root.textContent = ''; const st = rxStore(ctx); (ctx.isAfter() ? rxAfter : rxBefore)(root, ctx, st); } });
})();
