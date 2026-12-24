// status / conversation-settings / story-graph / transfer tabs. Vanilla DOM.
(function () {
  const rawH = DemoTabs.h;
  const isObj = x => x && typeof x === 'object' && !x.nodeType && !Array.isArray(x);
  function h(tag, ...args) {
    let cls = null, attrs = null, kids;
    if (isObj(args[0])) { attrs = args[0]; cls = attrs.class || null; kids = args.slice(1); }
    else { cls = args[0] == null ? null : args[0]; if (args.length > 1 && (args[1] === null || isObj(args[1]))) { attrs = args[1]; kids = args.slice(2); } else kids = args.slice(1); }
    if (attrs && attrs.class) { attrs = Object.assign({}, attrs); delete attrs.class; }
    return rawH(tag, cls, attrs, ...kids);
  }
  const D = () => window.DEMO_DATA;

  DemoTabs.css(`
:root{--dsh-ui-accent:var(--dsw-alias-brand-primary)}
.dm-sw{appearance:none;border:0;width:40px;height:24px;border-radius:12px;background:var(--dsw-alias-border-l1);position:relative;cursor:pointer;flex:none;padding:0;transition:background .15s}
.dm-sw::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .15s}
.dm-sw[aria-checked=true]{background:var(--dsw-alias-brand-primary)}.dm-sw[aria-checked=true]::after{transform:translateX(16px)}
.dm-swl{position:relative;display:inline-block;width:40px;height:24px;flex:none}.dm-swi{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:1}
.dm-swt{position:absolute;inset:0;border-radius:12px;background:var(--dsw-alias-border-l1);transition:background .15s;pointer-events:none}.dm-swt::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .15s}
.dm-swi:checked+.dm-swt{background:var(--dsw-alias-brand-primary)}.dm-swi:checked+.dm-swt::after{transform:translateX(16px)}.dm-swi:focus-visible+.dm-swt{outline:2px solid var(--dsw-focus-ring-color);outline-offset:2px}
.dm-help{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;margin-left:6px;border-radius:50%;border:1px solid var(--dsw-alias-border-l1);font-size:12px;cursor:pointer;vertical-align:middle;position:relative}
.dm-help::after{content:"";position:absolute;inset:-12px}
.dsh-session-settings .dsh-tavern-settings-copy{flex:1;min-width:0}.dsh-session-settings .dsh-tavern-settings-control{flex:none;max-width:60%}
.dm-pad{padding:12px}.dm-row{display:flex;align-items:center;gap:8px;justify-content:space-between;padding:8px 0}
.dm-sel{font:inherit;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:4px 8px;max-width:48vw;min-height:32px}
.dm-sg-vp{overflow:auto}
.dm-ejs{width:100%;min-height:60px;font:12px/1.5 ui-monospace,monospace;box-sizing:border-box;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:8px}
.dm-out{white-space:pre-wrap;font:12px/1.5 ui-monospace,monospace;opacity:.85;margin:6px 0}
.dm-mvu-bar{display:flex;flex-wrap:wrap;gap:8px 14px;padding:10px 12px;border-radius:10px;background:linear-gradient(135deg,#2c3550,#4a5d82);color:#fff;font-size:13px}
.dm-mvu-bar b{color:#ffd98a}
`);

  // ---------- shared story-graph mock ----------
  const NODE_W = 166, NODE_H = 68, COL_GAP = 26, ROW_GAP = 46, PAD = 18;
  const mkE = id => [{ uid: id.length * 10 + id.charCodeAt(id.length - 1), kind: 'constant', title: id, keys: [], enabled: true, body: '演示世界书 ' + id }];
  const G = {
    title: '雾庄疑云（演示）', cardName: '雾庄疑云',
    nodes: [
      { id: 's1', title: '阶段一：雨夜入庄', col: .5, row: 0, next: ['s2a', 's2b'], isEntry: true, conds: [], entries: mkE('s1') },
      { id: 's2a', title: '阶段二A：潜入书房', col: 0, row: 1, next: ['s3'], conds: [{ id: 'c1', text: '玩家决定潜入书房' }], entries: mkE('s2a') },
      { id: 's2b', title: '阶段二B：管家坦白', col: 1, row: 1, next: ['s3'], conds: [{ id: 'c2', text: '玩家向管家摊牌' }], entries: mkE('s2b') },
      { id: 's3', title: '阶段三：密室对质', col: .5, row: 2, next: [], isTerminal: true, conds: [{ id: 'c3', text: 'A 线或 B 线完成' }], entries: mkE('s3') },
    ],
    globalBooks: [{ name: '全局世界书', entries: [{ uid: 90, kind: 'constant', title: 'g1', keys: [], enabled: true, body: '演示全局世界书 g1' }] }],
    visited: ['s1'], current: 's1', candidates: { s2a: { conditions: [{ id: 'c1', satisfied: false }] }, s2b: { conditions: [{ id: 'c2', satisfied: false }] } },
  };
  const nodeById = Object.fromEntries(G.nodes.map(n => [n.id, n]));
  const pos = n => ({ x: PAD + n.col * (NODE_W + COL_GAP), y: PAD + n.row * (NODE_H + ROW_GAP), row: n.row });
  const GW = PAD * 2 + 2 * NODE_W + COL_GAP, GH = PAD * 2 + 3 * NODE_H + 2 * ROW_GAP;
  function edgePath(a, b) {
    const f = pos(a), t = pos(b), x1 = f.x + NODE_W / 2, y1 = f.y + NODE_H, x2 = t.x + NODE_W / 2, y2 = t.y, dy = Math.max(24, (y2 - y1) * .55);
    return `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`;
  }
  const KIND = { initvar: ['[initvar]', 'is-initvar'], mvu_update: ['[mvu_update]', 'is-mvu'], constant: ['常驻', ''], keyword: ['关键词', ''], normal: ['普通', ''] };

  // ================= STATUS =================
  function st(ctx) {
    const s = ctx.state.status = ctx.state.status || {
      guides: [{ id: 1, text: '多写环境声音,少写心理描写。' }], draft: '', settle: 'done', updateShown: true,
      mvu: JSON.parse(JSON.stringify(ctx.data.variables)), mvuOpen: false, mvuTab: 'fields', mvuJson: '', folded: {}, scriptCursor: 3, 
    };
    return s;
  }
  function agentDialog(ctx, o) {
    const log = h('div', null, { style: { display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '55vh', overflow: 'auto' } });
    const bub = (me, t) => h('div', null, { style: { alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '88%', padding: '10px 12px', borderRadius: '14px', background: me ? 'var(--dsh-ui-accent, #7a5af8)' : 'rgba(127,127,127,.16)', color: me ? '#fff' : 'inherit', fontSize: '14px', lineHeight: 1.55, whiteSpace: 'pre-wrap' } }, t);
    const trace = h('div', null, { style: { fontSize: '12px', opacity: .8, display: 'flex', flexDirection: 'column', gap: '4px', padding: '8px 10px', border: '1px dashed rgba(127,127,127,.5)', borderRadius: '10px' } });
    log.append(bub(true, o.ask), trace);
    let applyBtn = null, alive = true;
    const m = ctx.modal({ title: o.title, size: 'md', onClose: () => { alive = false; }, body: (el) => el.append(log),
      footer: (f) => { applyBtn = h('button', 'dsh-tavern-btn primary', { type: 'button', disabled: true, onclick: () => { ctx.toast(o.applied); m.close(); } }, o.applyLabel); f.append(h('button', 'dsh-tavern-btn', { type: 'button', onclick: () => m.close() }, '关闭'), applyBtn); } });
    o.steps.forEach((t, i) => setTimeout(() => { if (alive) trace.append(h('div', null, null, '✓ ' + t)); }, 350 * (i + 1)));
    setTimeout(() => { if (!alive) return; log.append(bub(false, o.reply)); applyBtn.disabled = false; log.scrollTop = 9e4; }, 350 * (o.steps.length + 1) + 200);
  }
  function section(ctx, key, title, extra, body) {
    const s = st(ctx), A = ctx.isAfter();
    const folded = A && s.folded[key];
    const head = h('header', A ? { onclick: () => { s.folded[key] = !s.folded[key]; ctx.rerender(); }, style: { cursor: 'pointer' } } : null, h('h3', null, title), extra || null,
      A ? h('span', { class: 'dm-chev', 'aria-hidden': true }, folded ? '▸' : '▾') : null);
    return h('section', 'fork-status-section', null, head, folded ? null : body);
  }
  function renderStatus(root, ctx) {
    root.textContent = '';
    const s = st(ctx), A = ctx.isAfter(), d = ctx.data;
    const busy = s.settle === 'running';  // real: settle state shows in the tab icon; error => alert with 重试
    const card = d.cards[0];
    const links = h('nav', 'dsh-tavern-status-resource-links', { 'aria-label': '本局资料' },
      h('button', { type: 'button', onclick: () => ctx.openTab('cards', card.id) }, '打开人物卡 ↗'),
      h('button', { type: 'button', onclick: () => ctx.openTab('worldbooks', card.worldbooks[0]) }, '打开世界书 ↗'));
    const settleDot = h('span', { class: 'dm-settle', 'data-state': s.settle, title: busy ? '正在更新状态' : s.settle === 'error' ? '状态更新失败,请重试' : '状态已更新' }, busy ? '结算中' : s.settle === 'error' ? '结算失败' : '已结算');
    const body = h('div', 'dsh-tavern-status-body fork-status-body');
    // alerts
    if (s.updateShown) body.append(h('div', 'fork-status-alert', { 'data-kind': 'info' }, h('span', { title: '保留剧情和数值,替换本局人物卡与世界书' }, '人物卡或世界书有变化,空闲时自动重新加载'),
      ));
    if (s.settle === 'error') body.append(h('div', 'fork-status-alert', { 'data-kind': 'error' }, h('span', null, '后台结算失败'),
      h('button', { type: 'button', onclick: () => runSettle(ctx) }, '重试')));
    // MVU status bar (card drawn)
    const v = s.mvu;
    body.append(h('div', 'fork-status-card', null, h('div', 'dm-mvu-bar', null,
      Object.entries(v).map(([k, val]) => h('span', null, k + ' ', h('b', null, String(val)))))));
    body.append(scriptNav(ctx, A));
    // story graph summary
    body.append(section(ctx, 'graph', '剧情图', h('span', 'fork-status-count', null, G.visited.length + ' / ' + G.nodes.length + ' 阶段'),
      h('div', 'dsh-sg-summary-card', null,
        h('div', 'dsh-sg-summary-top', null, h('div', null, h('strong', null, nodeById[G.current].title)),
          h('button', { type: 'button', class: 'dsh-tavern-btn', onclick: () => ctx.openTab('story-graph', { mode: 'live' }) }, '打开剧情图面板 ↗')),
        h('div', { style: { fontSize: '12px', opacity: .78, lineHeight: 1.5 } }, '轨迹:', G.visited.map(i => nodeById[i].title).join(' → ')),
        h('div', { style: { fontSize: '11.5px', opacity: .72 } }, '当前生效世界书:全局 1 本 + 阶段「旧案卷宗」3 条'))));
    // guide
    const addGuide = () => { const t = s.draft.trim(); if (!t) return; s.guides.push({ id: Date.now(), text: t }); s.draft = ''; ctx.rerender(); };
    const gin = h('textarea', 'fork-status-guide-input', { rows: 1, maxlength: 2000, placeholder: s.guides.length ? '继续添加…' : '写一条正文要求,例如:少写心理描写', 'aria-label': '新 Guide 内容',
      oninput: e => { s.draft = e.target.value; save.disabled = !s.draft.trim(); }, onkeydown: e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); addGuide(); } } });
    gin.value = s.draft;
    const save = h('button', { type: 'button', class: 'fork-status-guide-save', disabled: !s.draft.trim(), onclick: addGuide }, '添加');
    body.append(section(ctx, 'guide', 'Guide', h('span', 'fork-status-count', { title: 'Guide 会注入之后的正文、候选与变量结算' }, s.guides.length ? s.guides.length + ' 条' : ''),
      h('div', null,
        s.guides.length ? h('ul', 'fork-status-guides', null, s.guides.map(g => h('li', null, h('span', null, g.text),
          h('button', { type: 'button', 'aria-label': '删除这条指引', title: '删除', onclick: () => { s.guides = s.guides.filter(x => x !== g); ctx.rerender(); } }, '×')))) : null,
        h('div', 'dsh-tavern-status-resource-links fork-status-guide-links',
          h('button', { type: 'button', onclick: () => ctx.openTab('guide-library') }, '打开 Guide 库 ↗'),
          h('button', { type: 'button', disabled: !s.guides.length, onclick: () => ctx.toast('已保存到 Guide 库') }, '保存到 Guide 库')),
        h('div', 'fork-status-guide-row', null, gin, save))));
    // MVU variables editor
    body.append(mvuSection(ctx));
    // foot
    body.append(h('footer', 'fork-status-foot', null,
      h('details', 'fork-status-menu', null, h('summary', null, '调整文风'), h('div', null,
        h('button', { type: 'button', onclick: () => { gin.scrollIntoView({ block: 'center' }); gin.focus(); } }, '只改这一局', h('small', null, '写作指引')),
        h('button', { type: 'button', onclick: () => agentDialog(ctx, { title: '改人物卡文风', ask: '把「雾港侦探社」的文风调得更冷峻、少形容词。', steps: ['读取人物卡「雾港侦探社」的描述与开场白', '对照当前文风样例与预设「猫猫文风」', '生成 3 处修改建议'], reply: '建议改动（演示的预设回复，未调用真实模型）：\n1. 描述里把「阴郁而神秘的港口」改为「雾。码头。没人说话。」\n2. 开场白删去两处比喻，改为短句动作。\n3. 在 system 提示加一条「多用短句，让动作替代心理描写」。', applyLabel: '应用到人物卡', applied: '已应用到人物卡（仅演示内存，未写入文件）' }) }, '改这张卡', h('small', null, '卡片助手')),
        h('button', { type: 'button', onclick: () => ctx.openTab('presets', { section: 'preset' }) }, '换预设', h('small', null, '酒馆预设')))),
      h('button', { type: 'button', class: 'fork-status-link', onclick: () => agentDialog(ctx, { title: '调试 Agent', ask: '本轮状态栏的「好感度」没有按规则增加，请帮我排查。', steps: ['读取最近一轮的 mvu_update 条目「好感度规则」', '核对变量 好感度: 35 与本轮输出', '检查规则触发条件「主动关心委托人」'], reply: '排查结果（演示的预设回复）：本轮玩家没有表达对委托人的关心，所以规则未触发，属于预期行为。如果想更容易触发，可以把条件放宽为「玩家询问委托人状况」。', applyLabel: '按建议修改规则', applied: '已记录修改建议（演示，未改动世界书）' }) }, '交给调试 Agent')));
    const aside = h('aside', 'dsh-tavern-status fork-status' + (A ? ' dm-after-status' : ''));
    if (A) { aside.append(h('div', 'dm-st-top', null, links, settleDot)); } else body.prepend(links);
    aside.append(body);
    root.append(h('div', 'fork-tab-scroll', null, aside));
  }

  // ---------- 剧本进度 (real: ScriptNavigation in src/client/script-navigation.js; in-memory mock) ----------
  const CHUNKS = [
    '雾港的冬天来得早。十一月刚过一半，码头上的煤气灯便从下午四点起亮，灯罩里的火苗被潮气压得发蓝。侦探社在三楼，楼梯第七级会响。',
    '委托人是在雨夜到的。她没有带伞，大衣下摆滴着水，怀里抱着一只旧皮箱，像抱着一个睡着的孩子。「我想请你们找一个人。」她说。',
    '皮箱里没有信，只有一张褪色的船票和半枚铜纽扣。船票的目的地被烟熏黑了，只能辨出「白鹭」两个字。老板娘把纽扣举到灯下，皱了皱眉。',
    '第二天清晨，你沿着栈桥走向十七号仓库。海雾很浓，脚步声像是被谁吞掉了一半。仓库门锁完好，门缝里却渗出一线暖黄的光。',
    '仓库里有人生过火。灰烬还是温的，旁边摆着三只空茶杯，其中一只的杯沿留着淡红色的唇印。墙角堆着没拆封的木箱，箱盖上盖着「白鹭号」的印章。',
    '守夜人老周从阴影里走出来，手里提着马灯。「这里半年没人来了，」他说，「可上周起，每到后半夜就有人在里面走动。」他没有看你的眼睛。',
    '你翻开最底下的木箱，里面是一叠航海日志。最后一页被撕掉了，撕口很新。页脚用铅笔写着一行小字：「别相信港务长。」',
    '回到侦探社时天已经黑透。老板娘把日志摊在桌上，用放大镜一页页对照。「字迹有两种，」她说，「后半本是另一个人补写的。」',
    '委托人的住处在旧城区。门牌号对得上，门却是虚掩的。屋里的陈设整齐得过分，茶几上放着一只和仓库里一模一样的茶杯，杯底还有水。',
    '壁橱后面藏着一道窄门。门后是向下的石阶，空气里有潮湿的铁锈味。你数到第三十一级时，脚下传来了海浪拍打石壁的闷响。',
    '石阶尽头是一间半淹没的船坞。一艘没有挂旗的小艇系在木桩上，艇里放着另一半铜纽扣，与你口袋里的那半严丝合缝。',
    '港务长站在船坞入口，身后是两名沉默的水手。「你比我想的来得快，」他说，「不过既然来了，不妨听我把「白鹭」的故事讲完。」',
  ];
  function sn(ctx) {
    const s = st(ctx);
    return s.sn = s.sn || { cursor: 2, pos: null, chunkSize: 500, draft: null, notice: '', error: '', chunkError: '', open: {}, pending: '', settingsOpen: false };
  }
  function scriptNav(ctx, A) {
    const S = sn(ctx), total = CHUNKS.length;
    const sec = h('section', 'dsh-tavern-status-section dsh-script-nav' + (A ? ' dm-script-nav' : ''), { 'aria-label': '剧本块列表' });
    const winFrom = () => { const pos = S.pos == null ? S.cursor + 1 : S.pos; return Math.max(1, Math.min(total - 3, pos - 1)); };
    const draw = () => {
      const from = winFrom(), to = Math.min(total, from + 3), current = S.cursor + 1;
      const chunkSize = S.draft == null ? String(S.chunkSize) : S.draft, changed = Number(chunkSize) !== S.chunkSize;
      const point = n => { S.cursor = n - 1; S.notice = '下一轮从第 ' + (S.cursor + 1) + ' 块继续。'; S.error = ''; S.pos = n; draw(); };
      const load = n => { S.pos = n == null ? null : Math.max(1, Math.min(total, n)); S.error = ''; if (n == null) S.pending = ''; draw(); };
      const jumpIn = h('input', { type: 'number', min: 1, max: total, step: 1, 'aria-label': '剧本块号', value: S.pending !== '' ? S.pending : String(current), onchange: e => { S.pending = e.target.value; } });
      const jump = e => { e.preventDefault(); const v = jumpIn.value.trim() === '' ? current : Number(jumpIn.value); if (!Number.isSafeInteger(v) || v < 1 || v > total) { S.error = '请输入 1–' + total + ' 的块号'; draw(); return; } S.pending = String(v); load(v); };
      const save = e => { e.preventDefault(); const v = Number(chunkSize); if (!Number.isSafeInteger(v) || v < 100 || v > 10000) { S.chunkError = '请输入 100–10000 的整数'; S.settingsOpen = true; draw(); return; } S.chunkSize = v; S.draft = null; S.chunkError = ''; S.notice = '已保存为用户默认值，下一轮生效。'; draw(); };
      const items = [];
      for (let n = from; n <= to; n++) {
        const txt = CHUNKS[n - 1], isCur = n === current;
        items.push(h('details', 'dsh-script-nav-item', { 'aria-current': isCur ? 'step' : null, open: !!S.open[n], ontoggle: e => { S.open[n] = e.target.open; } },
          h('summary', null, h('span', 'dsh-script-nav-number', null, String(n).padStart(2, '0')), isCur ? h('span', 'dsh-script-nav-badge', null, '当前') : null, h('span', 'dsh-script-nav-preview', null, txt.replace(/\s+/g, ' ').trim())),
          h('div', 'dsh-tavern-script-chunk-text', null, txt),
          isCur ? h('p', 'dsh-script-nav-here', null, '下一轮从这里继续') : h('button', { type: 'button', class: 'dsh-script-nav-choose', 'aria-label': '从第 ' + n + ' 块继续', onclick: () => point(n) }, '从这里继续')));
      }
      sec.textContent = '';
      sec.append(...[
        h('div', 'dsh-script-nav-head', null, h('div', 'dsh-tavern-status-label', null, '剧本进度'), h('span', 'dsh-script-nav-count', null, '第 ' + current + ' / ' + total + ' 块')),
        h('div', 'dsh-script-nav-progress', { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': S.cursor }, h('span', null, { style: { width: Math.round(S.cursor / total * 100) + '%' } })),
        S.error ? h('p', { role: 'alert' }, S.error) : null,
        S.notice ? h('p', { role: 'status', class: 'dsh-script-nav-notice' }, S.notice) : null,
        h('div', 'dsh-script-nav-list', null, items),
        h('div', 'dsh-script-nav-pages', null,
          h('button', { type: 'button', disabled: from <= 1, onclick: () => load(Math.max(1, from - 4)) }, '‹ 上一页'),
          h('form', 'dsh-script-nav-jump', { onsubmit: jump }, h('label', null, '跳到第', jumpIn, '块'), h('button', { type: 'button', onclick: () => load(null) }, '回到当前')),
          h('button', { type: 'button', disabled: to >= total, onclick: () => load(Math.min(total, to + 4)) }, '下一页 ›')),
        h('details', 'dsh-script-nav-settings', { open: S.settingsOpen, ontoggle: e => { S.settingsOpen = e.target.open; } },
          h('summary', null, '每轮推进字数：' + S.chunkSize + (changed ? '（有未保存的修改）' : '')),
          h('form', 'dsh-script-nav-toolbar', { onsubmit: save },
            h('input', { type: 'number', min: 100, max: 10000, step: 1, 'aria-label': '每轮推进字数', value: chunkSize, oninput: e => { S.draft = e.target.value; S.chunkError = ''; }, onchange: () => draw() }),
            h('button', { type: 'submit', disabled: !changed }, '保存')),
          S.chunkError ? h('p', { role: 'alert' }, S.chunkError) : null,
          h('p', 'dsh-script-nav-hint', null, '可填 100–10000。保存后当前局下一轮生效，新建剧本会话也会沿用，已读到的位置不变。')),
      ].filter(Boolean));
    };
    draw();
    return sec;
  }
  function runSettle(ctx, _) {
    const s = st(ctx); s.settle = 'running'; ctx.rerender();
    setTimeout(() => { s.settle = 'done'; ctx.toast('后台结算完成'); ctx.rerender(); }, 1200);
  }
  function mvuSection(ctx) {
    const s = st(ctx);
    const sec = h('section', 'dsh-tavern-status-section dsh-mvu-variables fork-status-section');
    sec.append(h('header', 'dsh-tavern-character-design-head', null, h('h3', null, 'MVU 变量'), h('span', 'dsh-mvu-floor', null, '第 3 轮'),
      h('button', { type: 'button', class: 'dsh-ledger-toggle', onclick: () => { s.mvuOpen = !s.mvuOpen; s.mvuJson = JSON.stringify(s.mvu, null, 2); ctx.rerender(); } }, s.mvuOpen ? '收起' : '查看')));
    if (!s.mvuOpen) return sec;
    sec.append(h('p', 'dsh-tavern-status-empty', null, '第 3 轮楼层 #3 的 MVU 状态数据。保存后下一轮从这些值接着走;更早的楼层不变,也不会重新结算。'));
    sec.append(h('div', 'dsh-ledger-tabs dsh-mvu-tabs', { role: 'tablist', 'aria-label': 'MVU 变量编辑方式' },
      [['fields', '字段'], ['json', 'JSON']].map(([k, l]) => h('button', { type: 'button', role: 'tab', 'aria-selected': s.mvuTab === k, class: s.mvuTab === k ? 'is-active' : '', onclick: () => { s.mvuTab = k; ctx.rerender(); } }, l))));
    let dirty = false;
    const draft = JSON.parse(JSON.stringify(s.mvu));
    const mark = () => { dirty = true; saveBtn.disabled = false; resetBtn.disabled = false; dirtyEl.hidden = false; };
    const dirtyEl = h('span', 'dsh-mvu-dirty', { hidden: true }, '有未保存的修改');
    const saveBtn = h('button', { type: 'button', class: 'dsh-tavern-btn primary', disabled: true, onclick: () => {
      if (s.mvuTab === 'json') { try { s.mvu = JSON.parse(ta.value); } catch (e) { return ctx.toast('JSON 无法解析:' + e.message); } } else s.mvu = draft;
      ctx.toast('已保存到当前楼层（第 3 轮）。'); ctx.rerender(); } }, '保存修改');
    const resetBtn = h('button', { type: 'button', class: 'dsh-mvu-reset', disabled: true, onclick: () => { s.mvuJson = JSON.stringify(s.mvu, null, 2); ctx.rerender(); } }, '还原');
    let ta;
    if (s.mvuTab === 'fields') {
      sec.append(h('div', 'dsh-mvu-tree', null, Object.keys(draft).map(k => {
        const val = draft[k];
        const inp = typeof val === 'number' ? h('input', { type: 'number', value: val, 'aria-label': k, oninput: e => { draft[k] = Number(e.target.value); mark(); } })
          : h('input', { type: 'text', value: val, 'aria-label': k, oninput: e => { draft[k] = e.target.value; mark(); } });
        return h('label', 'dsh-mvu-field', null, h('span', 'dsh-mvu-node-label', null, k), inp);
      })));
    } else {
      ta = h('textarea', 'dsh-mvu-json dm-ejs', { rows: 8, 'aria-label': 'MVU 状态数据 JSON', oninput: mark }); ta.value = s.mvuJson; sec.append(ta);
    }
    sec.append(h('div', 'dsh-mvu-actions', null, dirtyEl, resetBtn, saveBtn));
    return sec;
  }

  // ================= CONVERSATION SETTINGS =================
  const MODELS = [['', '模型默认'], ['claude-sonnet', 'Claude Sonnet'], ['claude-haiku', 'Claude Haiku'], ['gpt-x', 'GPT-X']];
  function cs(ctx) {
    return ctx.state.convSettings = ctx.state.convSettings || {
      saved: 'saved', fold: {}, player: '', preset: 'p1', bgModel: '', bgEffort: '', compModel: 'follow-bg', compOn: true, display: 'follow-global',
      cands: 'few', fgCands: false, bgPreset: false, search: true,
      tools: { '读取变量': true, '使用 Skill': true, '查询世界书': true, '召回历史': true },
      skills: { '环境描写': true, '对话节奏': true, '战斗调度': false },
      ejsHistory: [], ejsOut: '',
    };
  }
  function renderSettings(root, ctx) {
    root.textContent = '';
    const s = cs(ctx), A = ctx.isAfter();
    const touch = () => { s.saved = 'saving'; setStatus(); clearTimeout(s._t); s._t = setTimeout(() => { s.saved = 'saved'; setStatus(); }, 500); };
    const setStatus = () => { stat.textContent = s.saved === 'saving' ? '正在保存…' : '已保存'; stat.dataset.state = s.saved; };
    const stat = h('span', 'ap-save-state', { role: 'status' }); setStatus();
    const sw = (key, obj) => { const i = h('input', { type: 'checkbox', class: 'dm-swi', role: 'switch', 'aria-label': key, checked: !!obj[key] }); i.onchange = () => { obj[key] = i.checked; touch(); }; return h('label', 'dm-swl', null, i, h('span', 'dm-swt')); };
    const sel = (opts, obj, key, label) => { const el = h('select', 'dm-sel dsh-tavern-model-pick', { 'aria-label': label }, opts.map(([v, l]) => h('option', { value: v, selected: obj[key] === v }, l))); el.onchange = () => { obj[key] = el.value; touch(); }; return el; };
    const row = (title, ctrl, help) => h('div', 'dsh-tavern-settings-row dm-row', null, h('div', 'dsh-tavern-settings-copy', null, h('div', 'dsh-tavern-settings-title', null, title, help ? h('button', { type: 'button', class: 'dm-help', 'aria-label': title + ' 说明', title: help, onclick: () => ctx.toast(help) }, '?') : null)), h('div', 'dsh-tavern-settings-control', null, ctrl));
    const sec = (key, title, meta, ...kids) => {
      const folded = !!s.fold[key];
      return h('section', 'ap-section', { 'data-folded': folded || undefined },
        h('header', 'ap-section-head', null, h('h3', null, h('button', { type: 'button', class: 'ap-section-toggle', 'aria-expanded': !folded, onclick: () => { s.fold[key] = !folded; ctx.rerender(); } },
          h('span', 'ap-section-title', null, title), meta != null ? h('span', 'ap-section-meta', null, meta) : null, h('span', 'ap-section-chevron', { 'aria-hidden': true }, '⌄')))),
        folded ? null : h('div', 'ap-section-body', null, ...kids));
    };
    const FOLLOW_FG = [['', '跟随前台'], ...MODELS.slice(1)];
    const FOLLOW_G = [['follow-global', '跟随全局'], ['light', '本局浅色'], ['dark', '本局深色']];
    const bgOpts = [['', '跟随前台'], ...MODELS.slice(1)];
    const compOpts = [['follow-bg', '跟随后台'], ['', '跟随前台'], ...MODELS.slice(1)];
    const effOpts = [['', '模型默认'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High · 推荐'], ['max', 'Max']];
    const toolsOn = Object.values(s.tools).filter(Boolean).length;
    const player = h('input', { type: 'text', class: 'dsh-tavern-model-pick', placeholder: '你', value: s.player, 'aria-label': '玩家称呼', oninput: e => { s.player = e.target.value; touch(); } });
    const ejsIn = h('textarea', 'dm-ejs', { rows: 2, placeholder: '<%= getvar("金币") %>', 'aria-label': 'EJS 命令' });
    const ejsOut = h('div', 'dm-out'); ejsOut.textContent = s.ejsOut;
    const ejsRun = () => {
      const src = ejsIn.value.trim(); if (!src) return;
      const m = src.match(/getvar\(["'](.+?)["']\)/); const v = ctx.state.status ? ctx.state.status.mvu : ctx.data.variables;
      s.ejsOut = '> ' + src + '\n' + (m ? String(v[m[1]] ?? 'undefined') : '(演示:仅支持 getvar("变量名"))'); ejsOut.textContent = s.ejsOut;
    };
    if (!A) {
      const hs = (t, extra) => h('div', 'dsh-session-bar', { style: { margin: '18px 0 4px' } }, h('strong', null, t, ' ', extra || ''));
      const secB = (key, title, help, meta, ...kids) => { const f = s.fold[key] === undefined ? (key === 'tools' || key === 'btools' || key === 'skills') : !!s.fold[key]; return h('section', 'ap-section', { 'data-folded': f || undefined },
        h('header', 'ap-section-head', null, h('h3', null, h('button', { type: 'button', class: 'ap-section-toggle', 'aria-expanded': !f, onclick: () => { s.fold[key] = !f; ctx.rerender(); } },
          h('span', 'ap-section-title', null, title), meta != null ? h('span', 'ap-section-meta', null, meta) : null, h('span', 'ap-section-chevron', { 'aria-hidden': true }, f ? '⌄' : '⌃')), help ? h('button', { type: 'button', class: 'dm-help', 'aria-label': title + ' 说明', title: help, onclick: () => ctx.toast(help) }, '?') : null)),
        f ? null : h('div', 'ap-section-body', null, ...kids)); };
      const bgSel2 = h('select', 'dm-sel dsh-tavern-model-pick', { 'aria-label': '后台模型(第二项)', disabled: true }, h('option', null, '跟随前台'));
      const stageRow = h('div', 'dsh-tavern-settings-row dm-row', { style: { cursor: 'pointer' }, onclick: () => ctx.openTab('stage-settings') }, h('div', 'dsh-tavern-settings-copy', null, h('div', 'dsh-tavern-settings-title', null, '舞台设置 ›')), h('div', 'dsh-tavern-settings-control', null, '未开启'));
      const refresh = h('button', { type: 'button', class: 'dsh-tavern-btn', onclick: () => ctx.toast('已刷新') }, '刷新');
      const pageB = h('div', 'ap-ui ap-stage dsh-session-settings', { role: 'region', 'aria-label': '本局设置' },
        h('div', 'dsh-session-bar', null, h('span', 'dsh-session-scope', null, '只影响这一局,改动自动保存', h('button', { type: 'button', class: 'dm-help', title: '本局覆盖全局设置', onclick: () => ctx.toast('本局覆盖全局设置') }, '?')),
          h('button', { type: 'button', class: 'dsh-tavern-btn dsh-session-template-trigger', onclick: async () => {
            const pick = await ctx.confirm('保存目前设置为默认模板?(取消 = 恢复默认模板)'); ctx.toast(pick ? '已保存目前设置为默认模板' : '已恢复默认模板'); if (!pick) { ctx.state.convSettings = null; ctx.rerender(); } } }, '模板 ⌄')),
        secB('play', '玩法', null, null,
          row('玩家称呼', player, '本局故事使用的称呼。留空时使用「你」。'),
          row('预设', sel([['', '不使用酒馆预设'], ...ctx.data.presets.map(p => [p.id, p.name])], s, 'preset', '本局预设'), '为本局选择一套酒馆预设。'),
          row('候选项数量', sel([['few', '少量候选'], ['many', '大量候选']], s, 'cands', '候选项数量'), '少量候选提供 4 条行动和 1 条场景切换。')),
        secB('stage', '舞台', null, null, stageRow),
        secB('model', '模型', '后台任务用的模型', null,
          row('后台模型', h('span', 'dsh-session-model-picks', null, sel(bgOpts, s, 'bgModel', '本局后台模型'), bgSel2), '结算、候选、精修等幕后任务用的模型。')),
        secB('feat', '功能', null, null,
          row('前台生成候选项', sw('fgCands', s), '仅自由模式。让主模型在正文结尾后直接生成本轮候选项。'),
          row('后台任务附加预设', sw('bgPreset', s), '开启后,后台 Agent 任务也附加本局预设提示词。'),
          row('联网搜索', sw('search', s), '前台和后台可按需搜索。')),
        secB('tools', '前台工具', '前台可调用的工具', Object.keys(s.tools).slice(0, 4).length + ' / 4',
          h('div', 'dsh-session-request-tools-head', null, h('button', { type: 'button', class: 'dsh-tavern-btn dm-more', 'aria-label': '更多', onclick: async () => { const on = await ctx.confirm('全部开启前台工具?(取消 = 全部关闭)'); Object.keys(s.tools).forEach(k => s.tools[k] = on); touch(); ctx.rerender(); } }, '⋯')),
          ...Object.keys(s.tools).slice(0, 4).map(k => row(k, sw(k, s.tools)))),
        secB('btools', '后台工具', '后台任务可用的工具', refresh),
        secB('skills', '写作 Skill', '写作风格 Skill', null, ...Object.keys(s.skills).map(k => row(k, sw(k, s.skills)))));
      root.append(h('div', 'fork-tab-scroll', null, pageB));
      return;
    }
    const page = h('div', 'ap-ui ap-stage dsh-session-settings', { role: 'region', 'aria-label': '本局设置' },
      h('div', 'dsh-session-bar', null, h('span', 'dsh-session-scope', null, '只影响这一局,改动自动保存'), stat,
        h('button', { type: 'button', class: 'dsh-tavern-btn dsh-session-template-trigger', onclick: async () => {
          const pick = await ctx.confirm('保存目前设置为默认模板?(取消 = 恢复默认模板)'); ctx.toast(pick ? '已保存目前设置为默认模板' : '已恢复默认模板'); if (!pick) { ctx.state.convSettings = null; ctx.rerender(); } } }, '模板 ▾')),
      sec('play', '玩法', null,
        row('玩家称呼', player, '本局故事使用的称呼。人设管理中的绑定会填入人设名称。留空时使用「你」。'),
        row('预设', sel([['', '不使用酒馆预设'], ...ctx.data.presets.map(p => [p.id, p.name])], s, 'preset', '本局预设'), '为本局选择一套酒馆预设,应用其中的提示词和正则。'),
        row('候选项数量', sel([['few', '少量候选'], ['many', '大量候选']], s, 'cands', '候选项数量'), '少量候选提供 4 条行动和 1 条场景切换。大量候选按角色和全局事件分组,并提供精选。')),
      sec('stage', '舞台', null, row('舞台设置', h('button', { type: 'button', class: 'dsh-tavern-btn', onclick: () => ctx.openTab('stage-settings') }, '未开启 ›'))),
      sec('model', '模型', null,
        row('后台模型', h('span', 'dsh-session-model-picks', null, sel(bgOpts, s, 'bgModel', '本局后台模型'), sel(effOpts, s, 'bgEffort', '本局后台推理强度')), '结算、候选、精修、导演等幕后任务用的模型。只影响这一局,下一次后台任务生效;正在运行的任务不变。建议 High 推理强度,Max 容易过度思考、增加等待。')),
      sec('feat', '功能',  null,
        row('前台生成候选项', sw('fgCands', s), '仅自由模式。让主模型在正文结尾后直接生成本轮候选项,写完即显示,不等待后台任务。'),
        row('后台任务附加预设', sw('bgPreset', s), '开启后,全部后台 Agent 任务(结算、候选、精修、导演等)生成时也附加本局的三段预设提示词。'),
        row('联网搜索', sw('search', s), '前台和后台可按需搜索。')),
      sec('tools', '前台工具', toolsOn + ' / ' + Object.keys(s.tools).length,
        h('div', 'dsh-session-request-tools-head', null, h('button', { type: 'button', class: 'dsh-tavern-btn', onclick: () => { Object.keys(s.tools).forEach(k => s.tools[k] = true); touch(); ctx.rerender(); } }, '全部开启'), ' ',
          h('button', { type: 'button', class: 'dsh-tavern-btn', onclick: () => { Object.keys(s.tools).forEach(k => s.tools[k] = false); touch(); ctx.rerender(); } }, '全部关闭')),
        ...Object.keys(s.tools).map(k => row(k, sw(k, s.tools)))),
      sec('btools', '后台工具', null, h('div', 'dm-pad', null, h('button', { type: 'button', class: 'dsh-tavern-btn', onclick: () => ctx.toast('已刷新') }, '刷新'), h('p', 'dsh-tavern-settings-desc', null, '按任务显示本局最近一次模型请求携带的工具。时间对应请求发送时的配置。'))),
      sec('skills', '写作 Skill', null, ...Object.keys(s.skills).map(k => row(k, sw(k, s.skills)))));
    root.append(h('div', 'fork-tab-scroll', null, page));
  }

  // ================= STORY GRAPH =================
  function sg(ctx) { return ctx.state.storyGraph = ctx.state.storyGraph || { sel: G.current, tab: 'worldbook', scope: 'stage', filter: 'all', q: '', mode: 'preview', view: { x: 0, y: 0, k: 1 }, sheet: false, exp: {} }; }
  function entryCard(ctx, e, src) {
    const s = sg(ctx); const k = KIND[e.kind] || KIND.constant;
    const long = e.body.length > 60, open = s.exp[e.uid];
    return h('article', 'dsh-sg-entry' + (e.enabled ? '' : ' is-disabled'),
      null, h('header', 'dsh-sg-entry-head', null, h('div', 'dsh-sg-entry-title-row', null, h('span', 'dsh-sg-kind-pill ' + k[1], null, k[0]), h('strong', 'dsh-sg-entry-title', null, e.title), !e.enabled ? h('span', 'dsh-sg-tag', null, '已禁用') : null), src ? h('span', 'dsh-sg-entry-source', null, src) : null),
      e.keys.length ? h('div', 'dsh-sg-entry-keys', null, h('span', 'dsh-sg-key-label', null, '触发词'), e.keys.map(x => h('span', 'dsh-sg-key-chip', null, x))) : null,
      h('pre', 'dsh-sg-entry-body' + (e.kind !== 'normal' ? ' is-code' : ''), null, e.body),
      long ? h('button', { type: 'button', class: 'dsh-sg-expand-btn', onclick: () => { s.exp[e.uid] = !open; ctx.rerender(); } }, open ? '收起内容' : '展开全文（' + e.body.length + ' 字）') : null);
  }
  function inspector(ctx) {
    const s = sg(ctx), live = s.mode === 'live', isG = s.sel === '__global__', n = nodeById[s.sel] || nodeById[G.current];
    const books = isG ? G.globalBooks.flatMap(b => b.entries.map(e => ({ e, src: b.name })))
      : (s.scope === 'effective' ? G.globalBooks.flatMap(b => b.entries.map(e => ({ e, src: b.name }))) : []).concat(n.entries.map(e => ({ e, src: '阶段 ' + n.title })));
    let list = books.filter(x => (s.filter === 'all' || x.e.kind === s.filter) && (!s.q || (x.e.title + x.e.keys.join('') + x.e.body).includes(s.q)));
    const cand = live ? G.candidates[n.id] : null;
    const tabs = [['worldbook', '世界书内容'], ...(!isG ? [['flow', '准入条件与流向']] : []), ...(live ? [['debug', '门控调试与日志']] : [])];
    const tabBtns = h('div', 'dsh-sg-tabs', { role: 'tablist' }, tabs.map(([k, l]) => h('button', { type: 'button', role: 'tab', 'aria-selected': s.tab === k, class: 'dsh-sg-tab' + (s.tab === k ? ' is-active' : ''), onclick: () => { s.tab = k; ctx.rerender(); } }, l)));
    let body;
    if (s.tab === 'worldbook' || (isG && s.tab === 'flow')) {
      const q = h('input', { type: 'search', value: s.q, placeholder: '搜索条目标题、关键词或正文…', 'aria-label': '搜索', oninput: e => { s.q = e.target.value; clearTimeout(s._q); s._q = setTimeout(() => { ctx.rerender(); const i = document.querySelector('.dsh-sg-filter-row input'); if (i) { i.focus(); i.setSelectionRange(99, 99); } }, 250); } });
      body = h('div', 'dsh-sg-tab-body', null, h('div', 'dsh-sg-wb-toolbar', null,
        !isG ? h('div', 'dsh-sg-segmented', null, [['stage', '本阶段世界书（' + n.entries.length + '）'], ['effective', '本阶段完整生效（全局 + 阶段）']].map(([k, l]) => h('button', { type: 'button', class: s.scope === k ? 'is-active' : '', onclick: () => { s.scope = k; ctx.rerender(); } }, l))) : null,
        h('div', 'dsh-sg-filter-row', null, [['all', '全部'], ['constant', '常驻'], ['keyword', '关键词'], ['initvar', '[initvar]'], ['mvu_update', '[mvu_update]']].map(([k, l]) => h('button', { type: 'button', class: 'dsh-sg-filter-chip' + (s.filter === k ? ' is-active' : ''), onclick: () => { s.filter = k; ctx.rerender(); } }, l)), q)),
        h('div', 'dsh-sg-entry-source', null, '来源文件：' + (isG ? 'worldbooks/global.json' : 'worldbooks/' + n.id + '.json')), list.length ? h('div', 'dsh-sg-entry-list', null, list.map(x => entryCard(ctx, x.e, isG || s.scope === 'effective' ? x.src : ''))) : h('div', 'dsh-sg-empty-inline', null, '当前筛选条件下没有世界书条目。'));
    } else if (s.tab === 'flow') {
      const incoming = G.nodes.filter(x => x.next.includes(n.id)), outgoing = n.next.map(i => nodeById[i]);
      const chip = (x, pre) => h('button', { type: 'button', class: 'dsh-sg-link-chip', onclick: () => { s.sel = x.id; ctx.rerender(); } }, pre + x.title + ' (' + x.id + ')');
      body = h('div', 'dsh-sg-tab-body dsh-sg-flow-body', null,
        h('div', 'dsh-sg-block', null, h('h4', null, '进入本阶段的条件'), n.conds.length ? h('ul', 'dsh-sg-cond-list', null, n.conds.map(c => { const ok = cand ? (cand.conditions.find(z => z.id === c.id) || {}).satisfied : live && G.visited.includes(n.id); return h('li', 'dsh-sg-cond-item' + (ok ? ' is-satisfied' : ''), null, h('span', 'dsh-sg-cond-mark', null, ok ? '✓' : '○'), h('code', null, c.id), h('span', null, c.text)); })) : h('p', 'dsh-sg-muted', null, '这是入口阶段，开局自动进入，无需准入条件。')),
        h('div', 'dsh-sg-block', null, h('h4', null, '前驱阶段（从哪里进入）'), incoming.length ? h('div', 'dsh-sg-link-chips', null, incoming.map(x => chip(x, '← '))) : h('p', 'dsh-sg-muted', null, '无前驱阶段（入口节点）。')),
        h('div', 'dsh-sg-block', null, h('h4', null, '后继分支（可推进到哪些阶段）'), outgoing.length ? h('div', 'dsh-sg-link-chips', null, outgoing.map(x => chip(x, '→ '))) : h('p', 'dsh-sg-muted', null, '这是终局阶段，没有后续分支。')));
    } else {
      const gi = h('textarea', { rows: 2, placeholder: '例如：我趁女管家转身倒茶时，悄悄推开了西翼书房的门…', 'aria-label': '模拟玩家行动', value: s.gateIn || '', oninput: e => { s.gateIn = e.target.value; gb.disabled = !s.gateIn.trim(); } }); gi.value = s.gateIn || '';
      const gb = h('button', { type: 'button', class: 'dsh-tavern-btn dsh-sg-switch-btn', disabled: !(s.gateIn || '').trim(), onclick: () => { gb.disabled = true; gb.textContent = '评估中…'; setTimeout(() => { const hit = /书房|潜入/.test(s.gateIn) ? 's2a' : /管家|摊牌/.test(s.gateIn) ? 's2b' : null; s.gateRes = hit ? { to: hit, ev: '玩家行动命中「' + (hit === 's2a' ? '玩家决定潜入书房' : '玩家向管家摊牌') + '」' } : { to: null }; ctx.rerender(); }, 600); } }, '试跑门控');
      const gr = s.gateRes ? h('div', 'dsh-sg-gate-result', null, s.gateRes.to ? [h('div', 'dsh-sg-gate-verdict', null, '判定结果：切换到「' + nodeById[s.gateRes.to].title + '」（试跑，未修改存档）'), h('div', 'dsh-sg-gate-match', null, '• [' + s.gateRes.to + ' / ' + (s.gateRes.to === 's2a' ? 'c1' : 'c2') + '] ' + s.gateRes.ev)] : [h('div', 'dsh-sg-gate-verdict', null, '判定结果：留在当前阶段（未触发切换）'), h('div', 'dsh-sg-muted', null, '未命中任何条件')]) : null;
      const cands = nodeById[G.current].next.map(i => nodeById[i]);
      body = h('div', 'dsh-sg-tab-body dsh-sg-debug-body', null,
        h('div', 'dsh-sg-block', null, h('h4', null, '全局门控判定口径'), h('p', 'dsh-sg-muted', null, '每个候选后继按其「准入条件」判定：全部满足 / 任一满足。')),
        h('div', 'dsh-sg-block', null, h('h4', null, '当前阶段（' + nodeById[G.current].title + '）候选后继进度'), cands.length ? cands.map(c => h('div', 'dsh-sg-branch-card', null, h('div', 'dsh-sg-branch-head', null, h('strong', null, c.title), h('span', 'dsh-sg-tag', null, '任一满足'),
          h('button', { type: 'button', class: 'dsh-tavern-btn', onclick: async () => { if (await ctx.confirm('强制切换到「' + c.title + '」?')) { G.current = c.id; if (!G.visited.includes(c.id)) G.visited.push(c.id); s.sel = c.id; ctx.toast('已切换到「' + c.title + '」'); ctx.rerender(); } } }, '直接切入')),
          h('ul', 'dsh-sg-cond-list', null, c.conds.map(k => h('li', 'dsh-sg-cond-item', null, h('span', 'dsh-sg-cond-mark', null, '○'), h('code', null, k.id), h('span', null, k.text)))))) : h('p', 'dsh-sg-muted', null, '当前处于终局阶段，无候选后继。')),
        h('div', 'dsh-sg-block', null, h('h4', null, '试跑门控（Dry-Run，不修改存档）'), h('p', 'dsh-sg-muted', null, '输入一句模拟玩家行动，调用后台门控模型查看会命中哪些条件与证据。'), gi, gb, gr),
        h('div', 'dsh-sg-block', null, h('h4', null, '最近门控记录与切换历史'), h('p', 'dsh-sg-muted', null, '本局暂无门控命中记录。')));
    }
    const head = h('header', 'dsh-sg-inspector-head', null, h('div', 'dsh-sg-inspector-title-group', null, h('h3', null, isG ? '全局世界书（所有阶段常驻）' : n.title),
      !isG ? h('div', 'dsh-sg-inspector-badges', null, h('code', 'dsh-sg-tag', null, n.id), n.isEntry ? h('span', 'dsh-sg-tag', null, '入口阶段') : null, n.isTerminal ? h('span', 'dsh-sg-tag', null, '终局阶段') : null, live && n.id === G.current ? h('span', 'dsh-sg-tag is-accent', null, '当前生效中') : null, live && G.candidates[n.id] ? h('span', 'dsh-sg-tag is-candidate', null, '候选后继') : null) : h('div', 'dsh-sg-inspector-badges', null, h('span', 'dsh-sg-tag', null, '1 本世界书 · 1 条目'))),
      live && !isG && n.id !== G.current ? h('button', { type: 'button', class: 'dsh-tavern-btn dsh-sg-switch-btn', onclick: async () => { if (await ctx.confirm('强制切换到「' + n.title + '」?')) { G.current = n.id; if (!G.visited.includes(n.id)) G.visited.push(n.id); s.sel = n.id; ctx.toast('已切换到「' + n.title + '」'); ctx.rerender(); } } }, '切换到此阶段') : null);
    return h('section', 'dsh-sg-inspector', null, head, tabBtns, body);
  }
  function renderGraph(root, ctx, arg) {
    root.textContent = ''; const s = sg(ctx), A = ctx.isAfter(); let live = s.mode === 'live';
    if (arg) { s.demoLoaded = true; if (arg.mode) { s.mode = arg.mode; if (arg.mode === 'live') s.sel = G.current; } live = s.mode === 'live'; }
    if (!A && !s.demoLoaded) {
      root.append(h('div', 'dsh-sg-empty-wrap', { style: { padding: '12px' } }, h('div', 'dsh-sg-empty', { style: { border: '1px dashed var(--dsh-ui-border, #ccc)', borderRadius: '10px', padding: '16px' } },
        h('h3', '', { style: { margin: '0 0 8px', fontSize: '16px', fontWeight: 600 } }, '暂无剧情图人物卡'),
        h('p', '', { style: { margin: '0 0 12px', fontSize: '13px', lineHeight: 1.6, opacity: .75 } }, '当前会话与人物卡库中还没有包含多阶段剧情图（x_dsh_story_graph）的卡片。导入支持剧情图的 .dshcard 后，这里会完整呈现阶段有向图、全局与各阶段世界书、准入条件与门控调试。'),
        h('button', 'dsh-tavern-btn', { type: 'button', onclick: () => ctx.openTab('cards') }, '前往人物卡库 ↗')),
        h('button', '', { type: 'button', style: { marginTop: '10px', background: 'none', border: 0, padding: '4px 0', fontSize: '11px', opacity: .5, textDecoration: 'underline', color: 'inherit', cursor: 'pointer' }, onclick: () => { s.demoLoaded = true; ctx.rerender(); } }, '(demo) 载入示例剧情图')));
      return;
    }
    const visited = new Set(live ? G.visited : []);
    const trav = new Set(); for (let i = 1; i < G.visited.length; i++) trav.add(G.visited[i - 1] + '->' + G.visited[i]);
    const nodesEls = G.nodes.map(n => {
      const p = pos(n), cur = live && n.id === G.current, vis = live && visited.has(n.id), can = live && G.candidates[n.id];
      const cls = ['dsh-sg-node', s.sel === n.id ? 'is-selected' : '', cur ? 'is-current' : vis ? 'is-visited' : can ? 'is-candidate' : (live ? 'is-locked' : '')].filter(Boolean).join(' ');
      const badge = cur ? ['is-current', '当前'] : can ? ['is-candidate', '候选'] : vis ? ['is-visited', '已访'] : n.isEntry ? ['', '入口'] : n.isTerminal ? ['', '终局'] : null;
      const hasInit = n.entries.some(e => e.kind === 'initvar');
      return h('button', { type: 'button', class: cls, style: { left: p.x + 'px', top: p.y + 'px', width: NODE_W + 'px', height: NODE_H + 'px' }, onclick: e => { if (s._moved) return; s.sel = n.id; s.tab = 'worldbook'; if (A) s.sheet = true; ctx.rerender(); } },
        h('div', 'dsh-sg-node-top', null, h('span', 'dsh-sg-node-title', null, n.title), badge ? h('span', 'dsh-sg-node-badge ' + badge[0], null, badge[1]) : null),
        h('div', 'dsh-sg-node-meta', null, h('code', null, n.id), h('span', null, n.entries.length + ' 条' + (hasInit ? ' · initvar' : ''))));
    });
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('class', 'dsh-sg-graph-svg'); svg.setAttribute('width', GW); svg.setAttribute('height', GH); svg.setAttribute('viewBox', `0 0 ${GW} ${GH}`);
    svg.innerHTML = '<defs><marker id="dsh-sg-arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="currentColor" opacity="0.45"/></marker><marker id="dsh-sg-arrow-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--dsh-tavern-accent, currentColor)"/></marker></defs>' +
      G.nodes.flatMap(a => a.next.map(b => { const t = trav.has(a.id + '->' + b), c = live && a.id === G.current; return `<path class="dsh-sg-edge${t ? ' is-traversed' : c ? ' is-candidate' : ''}" d="${edgePath(a, nodeById[b])}" marker-end="url(#dsh-sg-arrow-${t || c ? 'accent' : 'muted'})"/>`; })).join('');
    const stage = h('div', 'dsh-sg-graph-stage', { style: { width: GW + 'px', height: GH + 'px' } }, svg, nodesEls);
    const vp = h('div', 'dsh-sg-graph-viewport' + (A ? ' dm-pan' : ''), null, stage);
    if (A) attachPan(vp, stage, s, ctx);
    const header = h('header', 'dsh-sg-header', null, h('div', 'dsh-sg-header-main', null,
      h('div', 'dsh-sg-title-line', null, h('h2', null, G.title), h('span', 'dsh-sg-mode-badge ' + (live ? 'is-live' : 'is-preview'), null, live ? '游玩实况' : '卡片预览')),
      h('div', 'dsh-sg-subtitle', null, G.cardName + ' · ' + G.nodes.length + ' 个阶段 · 全局 1 本 + 阶段 ' + G.nodes.filter(n => n.entries.length).length + ' 本世界书')),
      h('div', 'dsh-sg-header-actions', null,
        h('select', 'dm-sel dsh-sg-select', { 'aria-label': '选择要查看的剧情图', onchange: e => { s.mode = e.target.value; s.sel = s.mode === 'live' ? G.current : 's1'; ctx.rerender(); } },
          h('option', { value: 'live', selected: live }, '本局实况：雾庄疑云'), h('option', { value: 'preview', selected: !live }, '预览卡片：雾庄疑云（4 阶段）')),
        h('button', { type: 'button', class: 'dsh-tavern-btn', onclick: () => ctx.openTab('cards', 'c1') }, '打开人物卡 ↗'),
        h('button', { type: 'button', class: 'dsh-tavern-btn', title: '刷新剧情图', onclick: () => { ctx.toast('已刷新'); } }, '刷新')));
    const liveBar = live ? h('section', 'dsh-sg-live-bar', null, h('div', 'dsh-sg-live-row', null, h('span', 'dsh-sg-live-label', null, '当前阶段'),
      h('button', { type: 'button', class: 'dsh-sg-current-pill', onclick: () => { s.sel = G.current; ctx.rerender(); } }, h('span', 'dsh-sg-dot'), nodeById[G.current].title),
      h('span', 'dsh-sg-live-stat', null, '已访 ' + G.visited.length + ' / ' + G.nodes.length)),
      h('div', 'dsh-sg-trail', null, h('span', 'dsh-sg-trail-label', null, '轨迹:'), G.visited.flatMap((id, i) => [i ? h('span', 'dsh-sg-trail-arrow', null, '→') : null, h('button', { type: 'button', class: 'dsh-sg-trail-chip' + (id === s.sel ? ' is-active' : ''), onclick: () => { s.sel = id; ctx.rerender(); } }, nodeById[id].title)]))) : null;
    const zoomBar = A ? h('div', 'dm-zoom', null, [['−', () => zoom(s, .8)], ['＋', () => zoom(s, 1.25)], ['适应', () => { s.panned = false; s.view = fitView(vp); }]].map(([l, f]) => h('button', { type: 'button', 'aria-label': l, onclick: () => { f(); applyView(stage, s); } }, l))) : null;
    const map = h('section', 'dsh-sg-map-section', null, h('div', 'dsh-sg-map-bar', null,
      h('div', 'dsh-sg-map-title', null, h('strong', null, '阶段图谱'), A ? null : h('span', 'dsh-sg-map-hint', null, '点击任意节点查看其世界书与准入条件')),
      h('button', { type: 'button', class: 'dsh-sg-global-pill' + (s.sel === '__global__' ? ' is-selected' : ''), onclick: () => { s.sel = '__global__'; s.tab = 'worldbook'; if (A) s.sheet = true; ctx.rerender(); } }, '全局世界书（1 本 · 1 条）')),
      h('div', A ? 'dm-vpwrap' : null, vp, zoomBar));
    const insp = inspector(ctx);
    const shell = h('div', 'dsh-sg-shell' + (A ? ' dm-sg-after' : ''), null, header, liveBar, map);
    if (A) {
      const sheet = h('div', 'dm-sheet' + (s.sheet ? ' is-open' : ''), null, h('button', { type: 'button', class: 'dm-sheet-grab', 'aria-label': s.sheet ? '收起详情' : '展开详情', onclick: () => { s.sheet = !s.sheet; ctx.rerender(); } }, h('span')), insp);
      shell.append(sheet);
    } else shell.append(insp);
    root.append(h('div', 'fork-tab-scroll dsh-sg-panel', null, shell));
    if (A) {
      const refit = () => { if (s.panned || !vp.clientWidth) return; s.view = fitView(vp); vp.style.height = Math.ceil(GH * s.view.k + 8) + 'px'; vp.style.minHeight = '0'; applyView(stage, s); };
      if (!s.fitted) { s.fitted = true; s.view = fitView(vp); }
      applyView(stage, s); refit();
      if (window.ResizeObserver) { const ro = new ResizeObserver(refit); ro.observe(vp); }
    }
  }
  function fitView(vp) { const w = vp.clientWidth || 330; const k = Math.min(1, (w - 8) / GW); return { x: Math.max(0, (w - GW * k) / 2), y: 0, k }; }
  function zoom(s, f) { s.panned = true; s.view.k = Math.min(2, Math.max(.5, s.view.k * f)); }
  function applyView(stage, s) { stage.style.transform = `translate(${s.view.x}px,${s.view.y}px) scale(${s.view.k})`; stage.style.transformOrigin = '0 0'; }
  function attachPan(vp, stage, s) {
    let d = null;
    vp.addEventListener('pointerdown', e => { d = { x: e.clientX, y: e.clientY, vx: s.view.x, vy: s.view.y, moved: false }; });
    vp.addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.moved && Math.hypot(dx, dy) < 6) return; d.moved = true; s._moved = true; s.panned = true; s.view.x = d.vx + dx; s.view.y = d.vy + dy; applyView(stage, s); });
    const end = () => { if (d && d.moved) setTimeout(() => { s._moved = false; }, 0); d = null; };
    vp.addEventListener('pointerup', end); vp.addEventListener('pointercancel', end); vp.addEventListener('pointerleave', end);
    vp.addEventListener('wheel', e => { e.preventDefault(); zoom(s, e.deltaY < 0 ? 1.1 : .9); applyView(stage, s); }, { passive: false });
  }

  // ================= TRANSFER =================
  const GROUPS = [['story', '故事与记录'], ['lore', '角色与设定'], ['style', '写法与偏好'], ['ext', '扩展与诊断']];
  const PARTS = [
    { id: 'sessions', group: 'story', name: '对话与存档', unit: '局', count: 4, size: '5.8 MB', items: ['雨夜委托', '失踪的怀表', '旧港口', '跃迁前夜'], note: '一局一个 .dshsave（含场景配图与本局插件媒体，可在下方控制「含对话配图」）；导出时才生成，体积看剧情长度', tag: '含剧情' },
    { id: 'memory', group: 'story', name: '游玩记忆', unit: '局', count: 2, size: '90 KB', items: ['雨夜委托', '旧港口'], note: '每局最近十轮的世界书召回记录；导入随同包的存档并进同一局，操作 id 相同的跳过。卡记忆暂不搬', tag: '含私人剧情' },
    { id: 'cards', group: 'lore', name: '人物卡', unit: '张', count: 3, size: '2.4 MB', items: ['雾港侦探社', '星舰“白鹭”号', '山茶屋的四季'], note: '按 SillyTavern 人物卡格式带走；立绘与素材包下一版随包' },
    { id: 'worldbooks', group: 'lore', name: '世界书', unit: '本', count: 4, size: '310 KB', items: ['雾港地理志', '侦探社规矩', '白鹭号舰载手册', '通用术语表'], note: '独立世界书整本导出；人物卡绑定关系下一版随包' },
    { id: 'presets', group: 'style', name: '预设', unit: '个', count: 2, size: '48 KB', items: ['默认叙事预设', '短句快节奏'], note: '原始预设文本原样带走，不改写、不转换' },
    { id: 'prompts', group: 'style', name: '系统提示词', unit: '套', count: 1, size: '8 KB', items: ['当前生效的一套'], note: '带上当前生效的一套；导入后新增方案，不切换默认' },
    { id: 'regex', group: 'style', name: '正则库', unit: '条', count: 5, size: '4 KB', items: ['去除思考标签', '清理多余空行', '统一省略号', '隐藏状态栏标记', '引号规范'], note: '全局正则；导入按规则合并，重复的自动换号' },
    { id: 'settings', group: 'style', name: '酒馆设置', unit: '份', count: 1, size: '12 KB', items: ['全局设置'], note: '显示偏好、候选策略、舞台开关等白名单字段；不含 API Key 与账号', tag: '不含密钥' },
    { id: 'plugins', group: 'ext', name: '插件', unit: '个', count: 2, size: '120 KB', items: ['fate-dice', 'plot-compass'], note: '仅包含独立插件（卡内插件随人物卡 .dshcard 一起打包）；导入只复制，不启用、不执行', tag: '可执行代码' },
    { id: 'plugin-data', group: 'ext', name: '插件数据', unit: '个', count: 2, size: '6 KB', items: ['fate-dice', 'plot-compass'], note: '导出时剥离疑似凭据；导入会覆盖对应插件的数据', tag: '可能含 token' },
    { id: 'assets', group: 'ext', name: '素材包与皮肤', unit: '包', count: 1, size: '14 MB', items: ['雾港素材包'], note: '整包带走背景、音乐、音效与皮肤；导入会发新包 id，卡上的绑定要在素材页重新指一次' },
    { id: 'fonts', group: 'ext', name: '字体', unit: '族', count: 1, size: '3.1 MB', items: ['自装字体'], note: '只带走自装字体；插件内置字体不重复打包' },
    { id: 'scripts', group: 'ext', name: '剧本', unit: '个', count: 1, size: '260 KB', items: ['雾庄疑云.txt'], note: '导入的参考资料原样带走；同名导入会加序号' },
    { id: 'skills', group: 'ext', name: '写作 Skill', unit: '个', count: 3, size: '30 KB', items: ['环境描写', '对话节奏', '战斗调度'], note: '整目录打包；同名导入会加序号' },
    { id: 'logs', group: 'ext', name: '诊断日志', unit: '局', count: 4, size: '700 KB', items: ['雨夜委托', '失踪的怀表', '旧港口', '跃迁前夜'], note: '只导出用于排查的 zip，不导入；内容含私人剧情，分享前请检查', tag: '含私人剧情', exportOnly: true },
  ];
  function bundleOf(ctx, s) {
    const D = ctx.data, out = { format: 'dshtransfer', version: 1, parts: {} };
    const wb = (ctx.state.worldbooks && ctx.state.worldbooks.books) || [];
    if (s.sel.has('cards')) out.parts.cards = D.cards.map((c) => DemoXfer.cardJson(c));
    if (s.sel.has('worldbooks')) out.parts.worldbooks = D.worldbooks.map((b) => { const f = wb.find((x) => x.id === b.id); return { name: b.name, entries: f ? f.entries.map((e) => ({ comment: e.comment, keys: e.primaryKeys, content: e.content, enabled: e.enabled })) : [] }; });
    if (s.sel.has('sessions')) out.parts.sessions = D.sessions.map((x) => DemoXfer.saveJson(ctx, x));
    if (s.sel.has('presets')) out.parts.presets = D.presets.map((p) => ({ name: p.name }));
    PARTS.forEach((p) => { if (s.sel.has(p.id) && !out.parts[p.id] && !p.exportOnly) out.parts[p.id] = p.items.map((n) => ({ name: n })); });
    return out;
  }
  const PN = Object.fromEntries(PARTS.filter(p => !p.exportOnly).map(p => [p.id, p.name]));
  function applyBundle(ctx, s) {
    const b = s.imp.bundle, D = ctx.data, rows = []; s.undo = null;
    Object.keys(b.parts).forEach((k) => {
      const i = s.imp.parts.findIndex((p) => p[0] === PN[k]); const mode = i >= 0 ? (s.impMode[i] || s.imp.parts[i][2]) : '跳过'; const list = b.parts[k] || [];
      if (mode === '跳过') { rows.push([PN[k], '跳过 ' + list.length + ' 项']); return; }
      list.forEach((o) => {
        const nm = o.name || '导入项', id = k[0] + Date.now() % 100000 + Math.floor(Math.random() * 1000);
        const track = (arr) => { s.undo = s.undo || []; s.undo.push([arr, id]); };
        if (k === 'cards') { D.cards.push({ id, name: nm + ' (导入)', tags: o.tags || [], creator: o.creator || '导入', sessions: 0, cover: 'linear-gradient(135deg,#4a6b5d,#b7cdb2)', desc: o.description || '', personality: o.personality || '', scenario: o.scenario || '', greeting: o.first_mes || '', alt: o.alternate_greetings || [], worldbooks: [], hasScript: false }); track(D.cards); }
        else if (k === 'worldbooks') { D.worldbooks.push({ id, name: nm + ' (导入)', entries: (o.entries || []).length, primary: false, global: false, cards: [] }); track(D.worldbooks); const wst = ctx.state.worldbooks; if (wst && wst.books) wst.books.push({ id, name: nm + ' (导入)', importedAt: 400, channel: 'tail', description: '', entries: (o.entries || []).map((e, j) => ({ id: id + '-e' + j, order: 100 + j * 10, comment: e.comment || '条目', primaryKeys: e.keys || [], secondaryKeys: [], content: e.content || '', enabled: e.enabled !== false, constant: false, channel: 'inherit' })) }); }
        else if (k === 'sessions') { const c = D.cards.find((x) => x.name === o.card) || D.cards[0]; if (c) { D.sessions.push({ id, cardId: c.id, name: (o.name || nm) + ' (导入)', turns: o.turns || 0, time: '刚刚', star: false }); track(D.sessions); } }
        else if (k === 'presets') { D.presets.push({ id, name: nm + ' (导入)' }); track(D.presets); }
      });
      rows.push([PN[k], (mode === '新建副本' ? '新增 ' : mode === '覆盖数据' ? '覆盖 ' : '合并 ') + list.length + ' 项']);
    });
    return rows;
  }
  function loadBundle(ctx, s, o, fileName, size) {
    if (!o || typeof o !== 'object' || !o.parts || typeof o.parts !== 'object') throw new Error('缺少 parts,看起来不是 .dshtransfer 导出包');
    const keys = Object.keys(o.parts).filter((k) => PN[k] && Array.isArray(o.parts[k])); if (!keys.length) throw new Error('导出包里没有可识别的板块');
    s.imp = { name: fileName, size: size, bundle: o, parts: keys.map((k) => [PN[k], o.parts[k].length, k === 'plugin-data' ? '覆盖数据' : k === 'settings' ? '合并设置' : '新建副本']) }; s.impMode = {};
    return '已读取「' + fileName + '」,共 ' + keys.length + ' 个板块,请确认导入方式';
  }
  function importPick(ctx, s) {
    DemoXfer.importDialog(ctx, { title: '选择 .dshtransfer 文件', accept: '.dshtransfer,.json,application/json', hint: '读取你选择的导出包(JSON 格式),先预览再确认写入', sampleName: '示例备份.dshtransfer',
      sample: () => { const t = { sel: new Set(['cards', 'worldbooks', 'sessions']) }; const b = bundleOf(ctx, t); b.parts.cards = b.parts.cards.slice(0, 2); b.parts.cards.push({ name: '示例:灯塔看守人', description: '来自另一台机器的示例卡', tags: ['示例'] }); return b; },
      onData: (o, fn) => loadBundle(ctx, s, o, fn, (JSON.stringify(o).length / 1024).toFixed(1) + ' KB') });
  }
  function tr(ctx) { return ctx.state.transfer = ctx.state.transfer || { mode: 'export', sel: new Set(['cards', 'worldbooks']), open: {}, progress: null, done: null, imp: null, impMode: {}, impDone: null, imported: false }; }
  function checkBox(on, label, disabled, onToggle) {
    const mark = on === 'mixed' ? h('i', 'ap-check-dash') : on ? h('span', null, '✓') : null;
    return h('button', { type: 'button', role: 'checkbox', class: 'ap-pack-check dsh-tavern-transfer-check', 'aria-checked': String(on), 'aria-label': label, disabled, onclick: onToggle }, h('span', 'ap-check-mark', { 'aria-hidden': 'true' }, mark));
  }
  function renderTransfer(root, ctx) {
    root.textContent = ''; const s = tr(ctx), A = ctx.isAfter();
    const modeBtn = (id, l) => h('button', { type: 'button', class: 'dsh-tavern-transfer-mode' + (s.mode === id ? ' is-on' : ''), 'aria-pressed': s.mode === id, onclick: () => { s.mode = id; ctx.rerender(); } }, l);
    let barEl = null;
    const exportView = () => {
      const groups = GROUPS;
      const quick = h('div', 'dsh-tavern-transfer-quick', null, h('span', 'dsh-tavern-transfer-quick-label', null, '快速选择'),
        [['全部', () => PARTS.map(p => p.id)], ['设定与写法', () => PARTS.filter(p => p.group === 'lore' || p.group === 'style').map(p => p.id)], ['清空', () => []]].map(([l, f]) => h('button', { type: 'button', class: 'dsh-tavern-transfer-chip', onclick: () => { s.sel = new Set(f()); ctx.rerender(); } }, l)));
      const list = groups.map(([gid, g]) => h('div', 'dsh-tavern-transfer-group', null, h('div', 'dsh-tavern-transfer-group-title', null, g), PARTS.filter(p => p.group === gid).map(p => {
        const on = s.sel.has(p.id), open = s.open[p.id];
        const headEl = h('div', 'dsh-tavern-transfer-part-head', A ? { style: { cursor: 'pointer' }, onclick: e => { if (e.target.closest('.dsh-tavern-transfer-expand,.dsh-tavern-transfer-check')) return; on ? s.sel.delete(p.id) : s.sel.add(p.id); ctx.rerender(); } } : null,
          checkBox(on, '选择' + p.name, false, () => { on ? s.sel.delete(p.id) : s.sel.add(p.id); ctx.rerender(); }),
          h('div', 'dsh-tavern-transfer-part-main', null, h('div', 'dsh-tavern-transfer-part-name', null, h('strong', null, p.name), p.tag ? h('span', 'dsh-tavern-transfer-tag is-muted', null, p.tag) : null), h('p', 'dsh-tavern-transfer-note', null, p.note || '')),
          h('div', 'dsh-tavern-transfer-part-side', null, h('span', 'dsh-tavern-transfer-count', null, p.count + ' ' + p.unit), h('span', 'dsh-tavern-transfer-size', null, p.size), h('button', { type: 'button', class: 'dsh-tavern-transfer-expand', 'aria-label': (open ? '收起' : '展开') + p.name, onclick: () => { s.open[p.id] = !open; ctx.rerender(); } }, open ? '▴' : '▾')));
        return h('article', 'dsh-tavern-transfer-part' + '' + (A && on ? ' is-on' : ''), null, headEl,
          open ? h('div', 'dsh-tavern-transfer-items', null, p.items.map(i => h('div', 'dsh-tavern-transfer-item', null, h('span', 'dsh-tavern-transfer-item-name', null, i), h('span', 'dsh-tavern-transfer-item-size', null, '导出时生成')))) : null);
      })));
      const chats = s.sel.has('sessions');
      const img = h('label', 'dsh-tavern-transfer-images', { style: { display: 'flex', gap: '8px', alignItems: 'center', padding: '6px 0', opacity: chats ? 1 : .5 } }, h('input', { type: 'checkbox', role: 'switch', disabled: !chats, checked: s.images !== false, onchange: e => { s.images = e.target.checked; } }), '含对话配图');
      const out = [quick, ...list, img];
      if (s.done) out.push(h('div', 'dsh-tavern-transfer-exported', null, h('div', 'dsh-tavern-transfer-file', null, h('span', 'dsh-tavern-transfer-file-icon', null, '📦'), h('div', null, h('div', 'dsh-tavern-transfer-file-name', null, 'DSH酒馆备份.dshtransfer'), h('div', 'dsh-tavern-transfer-file-sub', null, s.done))),
        h('button', { type: 'button', class: 'dsh-tavern-btn primary dsh-tavern-transfer-save', onclick: () => DemoXfer.exportDialog(ctx, { title: '导出包 · DSH酒馆备份.dshtransfer', filename: 'DSH酒馆备份.dshtransfer', obj: bundleOf(ctx, s) }) }, '保存到手机'), h('button', { type: 'button', class: 'dsh-tavern-btn primary', onclick: () => { s.done = null; ctx.rerender(); } }, '再导出'),
        h('p', 'dsh-tavern-transfer-hint', null, '包在服务端保留一小时,期间同一个「保存到手机」可以反复点。')));
      if (s.progress != null) out.push(progressBox(s.progress, '正在打包压缩导出包…'));
      const total = PARTS.filter(p => s.sel.has(p.id)).reduce((a, p) => a + p.count, 0);
      barEl = h('div', 'dsh-tavern-transfer-bar' + (A ? ' dm-sticky' : ''), null, h('div', 'dsh-tavern-transfer-summary', null, s.sel.size ? [h('strong', null, s.sel.size + ' 个板块'), h('span', null, total + ' 项'), h('span', null, '约 ' + PARTS.filter(p => s.sel.has(p.id)).map(p => p.size).join(' + '))] : h('span', null, '先选至少一个板块')),
        h('button', { type: 'button', class: 'dsh-tavern-btn primary', disabled: !s.sel.size || s.progress != null, onclick: () => { s.progress = 0; s.done = null; ctx.rerender(); const iv = setInterval(() => { s.progress += 20; if (s.progress >= 100) { clearInterval(iv); s.progress = null; s.done = '已选 ' + s.sel.size + ' 个板块 · ' + total + ' 项'; } if (ctx.state.transfer === s && s.mode === 'export') ctx.rerender(); }, 350); } }, s.progress != null ? '打包中…' : '生成导出包'));
      return out;
    };
    const progressBox = (pct, title) => h('div', 'dsh-tavern-transfer-progress', null, h('div', 'dsh-tavern-transfer-progress-head', null, h('strong', null, title), h('span', 'dsh-tavern-transfer-progress-pct', null, pct + '%')), h('div', 'dsh-tavern-transfer-meter', null, h('div', 'dsh-tavern-transfer-meter-fill', { style: { width: pct + '%' } })));
    const importView = () => {
      const out = [];
      if (s.impDone) {
        out.push(h('div', 'dsh-tavern-transfer-result', null, h('strong', null, '导入完成'), s.impDone.map(([n, d]) => h('div', 'dsh-tavern-transfer-result-row', null, h('span', 'dsh-tavern-transfer-result-name', null, n), h('span', 'dsh-tavern-transfer-result-detail', null, d))),
          h('div', null, s.undo && s.undo.length ? h('button', { type: 'button', class: 'dsh-tavern-btn danger', onclick: () => { const n = s.undo.length; s.undo.forEach(([arr, id]) => { const k = arr.findIndex(x => x.id === id); if (k >= 0) arr.splice(k, 1); }); s.undo = null; s.impDone = null; s.imp = null; ctx.toast('已撤销 ' + n + ' 项'); ctx.rerender(); } }, '撤销本次导入') : null, ' ', h('button', { type: 'button', class: 'dsh-tavern-btn', onclick: () => { s.impDone = null; s.imp = null; ctx.rerender(); } }, '再导入一个包'))));
        return out;
      }
      if (!s.imp) {
        out.push(h('div', 'dsh-tavern-transfer-drop', { role: 'button', tabindex: 0, onclick: () => importPick(ctx, s) },
          h('strong', null, '选择 .dshtransfer 文件'), h('div', null, '或把导出包拖到这里;多数内容会新增副本,设置按白名单合并,同名插件数据会覆盖'), h('div', { style: { opacity: .7, fontSize: '12px' } }, '支持导入 DSH 酒馆备份包,或由 SillyTavern「dsh-tavern迁移助手」导出的聊天记录与角色迁移包(.dshtransfer)。')));
        out.push(h('div', 'dsh-tavern-transfer-exported dsh-tavern-transfer-migration-helper', null, h('strong', null, '从 SillyTavern 批量迁移聊天记录'),
          h('div', null, '下载「dsh-tavern迁移助手」脚本(.json),导入 SillyTavern 的酒馆助手(JS-Slash-Runner)脚本库后,点「📦 DSH 迁移导出」即可批量打包角色与聊天记录为 .dshtransfer'),
          h('button', { type: 'button', class: 'dsh-tavern-btn', onclick: () => ctx.stub('下载酒馆迁移助手脚本') }, '下载酒馆迁移助手脚本')));
        return out;
      }
      const b = s.imp;
      out.push(h('div', 'dsh-tavern-transfer-bundle', null, h('div', 'dsh-tavern-transfer-bundle-name', null, b.name), h('div', 'dsh-tavern-transfer-bundle-meta', null, b.size + ' · ' + b.parts.length + ' 个板块')));
      b.parts.forEach(([n, c, m], i) => { const cur = s.impMode[i] || m; out.push(h('article', 'dsh-tavern-transfer-part is-import', null, h('div', 'dsh-tavern-transfer-part-head', null,
        checkBox(cur !== '跳过', '选择' + n, false, () => { s.impMode[i] = cur === '跳过' ? m : '跳过'; ctx.rerender(); }),
        h('div', 'dsh-tavern-transfer-part-main', null, h('div', 'dsh-tavern-transfer-part-name', null, h('strong', null, n), cur === '覆盖数据' ? h('span', 'dsh-tavern-transfer-tag is-warn', null, '覆盖 ' + c) : null), h('p', 'dsh-tavern-transfer-note', null, (cur === '跳过' ? 0 : c) + '/' + c + ' 项')),
        h('div', 'dsh-tavern-transfer-part-side', null, h('select', 'dm-sel', { 'aria-label': n + ' 的导入方式', onchange: e => { s.impMode[i] = e.target.value; ctx.rerender(); } }, (n === '插件数据' ? ['覆盖数据', '跳过'] : n === '酒馆设置' ? ['合并设置', '跳过'] : n === '对话与存档' ? ['新建副本', '只导最新进度（快）', '跳过'] : ['新建副本', '跳过']).map(o => h('option', { value: o, selected: o === cur }, o))))))); });
      barEl = (h('div', 'dsh-tavern-transfer-bar is-inline' + (A ? ' dm-sticky' : ''), null, h('span', 'dsh-tavern-transfer-summary is-warn', null, '酒馆设置将按白名单合并(写入前备份)'),
        h('button', { type: 'button', class: 'dsh-tavern-btn', onclick: () => { s.imp = null; ctx.rerender(); } }, '取消'),
        h('button', { type: 'button', class: 'dsh-tavern-btn primary', onclick: () => { s.impDone = applyBundle(ctx, s); s.imp = null; s.impMode = {}; ctx.rerender(); } }, '确认导入')));
      return out;
    };
    const content = s.mode === 'export' ? exportView() : importView();
    root.append(h('div', 'dsh-tavern-transfer', { style: { minHeight: '100%' } },
      h('div', 'dsh-tavern-status-head dsh-tavern-transfer-head', null, h('div', null, h('div', 'dsh-tavern-status-title', null, '导出与导入'), h('div', 'dsh-tavern-question-sub', null, '把选中的板块打成一个 .dshtransfer,换台机器再整包读回来')), h('button', { type: 'button', class: 'dsh-tavern-btn', onclick: () => ctx.toast('已刷新') }, '刷新')),
      h('div', 'dsh-tavern-transfer-modes', null, modeBtn('export', '导出'), modeBtn('import', '导入')),
      h('div', 'dsh-tavern-transfer-body', null, content),
      barEl));
  }

  // ================= after CSS =================
  DemoTabs.afterCss(`
body.demo-after .dm-after-status .dm-st-top{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:8px;justify-content:space-between;padding:8px 12px;background:var(--dsw-alias-bg-base);border-bottom:1px solid var(--dsw-alias-border-l2)}
body.demo-after .dm-after-status .dm-st-top nav{display:flex;gap:8px;margin:0}
body.demo-after .dm-after-status .dm-st-top nav button,body.demo-after .dm-after-status button{min-height:44px}
body.demo-after .dm-after-status .fork-status-section{flex:none;margin:12px;border:1px solid var(--dsw-alias-border-l2);border-radius:14px;overflow:hidden;background:var(--dsw-alias-bg-base)}
body.demo-after .dm-after-status .fork-status-section>header{display:flex;align-items:center;gap:8px;padding:12px 16px;min-height:44px}
body.demo-after .dm-after-status .fork-status-section>header h3{flex:1;margin:0}
body.demo-after .dm-after-status .dm-chev{opacity:.6}
body.demo-after .dm-settle{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:4px 10px;font-size:12px;border:1px solid var(--dsw-alias-border-l1)}
body.demo-after .dm-settle::before{content:"";width:8px;height:8px;border-radius:50%;background:#3fa56b}
body.demo-after .dm-settle[data-state=running]::before{background:#d9a21b}body.demo-after .dm-settle[data-state=error]::before{background:#d6453d}
body.demo-after .dm-after-status input,body.demo-after .dm-after-status textarea{font-size:16px}
body.demo-after .dm-after-status .fork-status-guide-row{position:sticky;bottom:0;background:var(--dsw-alias-bg-base)}
body.demo-after .dm-after-status button:active,body.demo-after .dm-sheet button:active,body.demo-after .dm-swl:active{transform:scale(.97)}
body.demo-after .dm-sel{min-height:44px}body.demo-after .dm-swl{height:28px;width:48px}body.demo-after .dm-swt{border-radius:14px}body.demo-after .dm-swt::after{width:22px;height:22px}body.demo-after .dm-swi:checked+.dm-swt::after{transform:translateX(20px)}
body.demo-after .dsh-session-settings .dsh-tavern-settings-row{min-height:52px}
body.demo-after .ap-stage.dsh-session-settings .ap-section{margin:12px 0;padding:4px 16px;border:1px solid var(--dsw-alias-border-l2);border-radius:14px}
body.demo-after .dsh-session-bar{position:sticky;top:0;z-index:3;background:var(--dsw-alias-bg-base);padding:8px 0}
body.demo-after .dm-sg-after{width:100%;box-sizing:border-box}body.demo-after .dm-sg-after,body.demo-after .dm-sg-after>*,body.demo-after .dm-sg-after .dm-vpwrap{min-width:0}body.demo-after .dm-sg-after .dm-vpwrap{position:relative;display:flex;flex-direction:column}
body.demo-after .dm-sg-after .dsh-sg-graph-viewport{overflow:hidden;touch-action:none;height:46vh;min-height:300px;border-radius:14px;border:1px solid var(--dsw-alias-border-l2);cursor:grab}
body.demo-after .dm-sg-after .dsh-sg-graph-stage{will-change:transform}
body.demo-after .dm-zoom{display:flex;gap:6px;justify-content:flex-end;margin-top:8px}
body.demo-after .dm-zoom button{min-width:44px;min-height:44px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit}
body.demo-after .dm-sg-after .dsh-sg-node{min-height:44px}
body.demo-after .dm-sheet{position:static;margin-top:0;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2);border-radius:14px;min-width:0}
body.demo-after .dm-sheet-grab{display:none;width:100%;min-height:44px;background:none;border:0;cursor:pointer}
body.demo-after .dm-sheet-grab span{display:block;width:40px;height:4px;border-radius:2px;margin:0 auto;background:var(--dsw-alias-border-l1)}
body.demo-after .dsh-sg-panel{container-type:inline-size;container-name:sgp}
@container sgp (min-width:760px){body.demo-after .dm-sg-after{display:grid;grid-template-columns:minmax(0,1fr) 420px;gap:16px;align-items:start}body.demo-after .dm-sg-after>header,body.demo-after .dm-sg-after>.dsh-sg-live-bar{grid-column:1/-1}body.demo-after .dm-sheet{position:sticky;top:0}}
body.demo-after .dsh-tavern-transfer-bar.dm-sticky{position:sticky;bottom:0;background:var(--dsw-alias-bg-base);padding:12px;border-top:1px solid var(--dsw-alias-border-l2);z-index:3}
body.demo-after .dsh-tavern-transfer-part{min-height:52px}body.demo-after .dsh-tavern-transfer-part input[type=checkbox]{width:22px;height:22px}
body.demo-after .dsh-tavern-transfer-mode{min-height:44px}
`);

  DemoTabs.register({ id: 'status', title: '酒馆状态', render: renderStatus });
  DemoTabs.css(`
.dsh-sg-panel{min-width:0}.dsh-sg-shell{width:100%;box-sizing:border-box;min-width:0}.dsh-sg-shell>*{min-width:0;max-width:100%}
.dsh-sg-header,.dsh-sg-header-main,.dsh-sg-header-actions,.dsh-sg-title-line{min-width:0}.dsh-sg-header{flex-wrap:wrap}.dsh-sg-header-actions{flex-wrap:wrap}.dsh-sg-header-actions select{max-width:100%;min-width:0}
.dsh-sg-map-title,.dsh-sg-live-row,.dsh-sg-trail{min-width:0;flex-wrap:wrap}.dsh-sg-inspector{min-width:0;box-sizing:border-box}.dsh-sg-inspector *{min-width:0}
.dsh-sg-wb-toolbar,.dsh-sg-filter-row,.dsh-sg-segmented{max-width:100%;box-sizing:border-box}.dsh-sg-segmented{flex-wrap:wrap}.dsh-sg-filter-row input{flex:1 1 100%;min-width:0;box-sizing:border-box;max-width:100%}
.dsh-sg-tabs{flex-wrap:wrap;max-width:100%}.dsh-sg-entry-body,.dsh-sg-entry-body.is-code{white-space:pre-wrap;overflow-wrap:anywhere}
.dsh-sg-graph-viewport{max-width:100%;overflow-y:hidden}
body:not(.demo-after) .dsh-session-settings{font-size:12px;padding:0 4px}
body:not(.demo-after) .dsh-session-settings .dsh-session-bar{margin:0 0 6px!important;font-size:11px;color:var(--dsh-ui-text-muted,#777);display:flex;justify-content:space-between;align-items:center}
body:not(.demo-after) .dsh-session-settings .dm-help{width:12px;height:12px;min-width:0;padding:0;border:0;background:none;font-size:9px;color:#999;margin-left:6px}
body:not(.demo-after) .dsh-session-settings .dsh-session-template-trigger{padding:4px 10px;font-size:12px;border-radius:6px}
body:not(.demo-after) .dsh-session-settings .ap-section{margin:14px 0 0!important;padding:0!important;gap:0}.dsh-session-settings .ap-section-body{padding:0!important;margin:0!important;gap:0!important}.dsh-session-settings .dsh-tavern-settings-control{width:auto!important;min-width:0}
body:not(.demo-after) .dsh-session-settings .ap-section-head{border-bottom:1px solid var(--dsh-ui-border,rgba(0,0,0,.1));padding-bottom:6px;margin:0!important}
body:not(.demo-after) .dsh-session-settings .ap-section-head h3{display:flex;align-items:center;margin:0;font-size:14px}
body:not(.demo-after) .dsh-session-settings .ap-section-toggle{background:none;border:0;padding:0;font:inherit;font-weight:700;display:inline-flex;gap:6px;align-items:center;color:inherit;cursor:pointer}
body:not(.demo-after) .dsh-session-settings .ap-section-meta{font-weight:400;font-size:11px;color:#888}
body:not(.demo-after) .dsh-session-settings .ap-section-chevron{font-size:10px}
body:not(.demo-after) .dsh-session-settings .dm-row{padding:6px 0!important;min-height:0!important;margin:0!important;border-bottom:1px dashed var(--dsh-ui-border,rgba(0,0,0,.12));display:flex;justify-content:space-between;align-items:center;gap:8px}
body:not(.demo-after) .dsh-session-settings .dsh-tavern-settings-title{font-size:12px;font-weight:400;display:flex;align-items:center}
body:not(.demo-after) .dsh-session-settings select.dm-sel{border:0;background-color:transparent;font-size:12px;max-width:150px;padding:2px 0;appearance:auto}
body:not(.demo-after) .dsh-session-settings input.dsh-tavern-model-pick{width:72px;text-align:center;font-size:12px;padding:5px 6px;border-radius:6px}
body:not(.demo-after) .dsh-session-settings .dsh-session-model-picks{display:flex!important;flex-direction:row!important;gap:10px;align-items:center}.dsh-session-settings .dsh-session-model-picks select{width:auto!important}
body:not(.demo-after) .dsh-session-settings .dm-swl{width:36px;height:20px}
body:not(.demo-after) .dsh-session-settings .dm-swt{background:#e4e1de}.dsh-session-settings .dm-swt::after{width:14px;height:14px}
body:not(.demo-after) .dsh-session-settings .dm-swi:not(:checked)+.dm-swt{background:#e4e1de}
body:not(.demo-after) .dsh-session-settings .dsh-session-request-tools-head{display:flex;justify-content:flex-end}
body:not(.demo-after) .dsh-session-settings .dm-more{border:0;background:none;color:#888}
body:not(.demo-after) .dsh-session-settings .ap-section-body>.dsh-tavern-btn,body:not(.demo-after) .dsh-session-settings .ap-section-head .dsh-tavern-btn{border:0;background:none;color:var(--dsw-alias-brand-primary,#d9532f);margin-left:auto;font-size:12px}
`);
  DemoTabs.register({ id: 'conversation-settings', title: '本局设置', render: renderSettings });
  DemoTabs.register({ id: 'story-graph', title: '剧情图', render: renderGraph });
  DemoTabs.register({ id: 'transfer', title: '导出与导入', render: renderTransfer });
})();
DemoTabs.afterCss(`
@media(min-width:1024px){body.demo-after .dm-sg-after .dsh-sg-graph-viewport{height:min(680px,74vh)}}
body.demo-after .dm-sheet input[type=search],body.demo-after .dm-sheet select{min-height:44px;font-size:16px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);padding:0 12px;box-sizing:border-box;width:100%}
body.demo-after .dm-sheet .dsh-sg-tab,body.demo-after .dm-sheet .dsh-sg-filter-chip,body.demo-after .dm-sheet .dsh-sg-link-chip{min-height:44px}
`);
DemoTabs.afterCss(`
body.demo-after .dsh-tavern-transfer-note,body.demo-after .dsh-tavern-transfer-head .dsh-tavern-question-sub,body.demo-after .dsh-tavern-transfer-quick-label{display:none}
body.demo-after .dsh-tavern-transfer-modes{display:flex;width:calc(100% - 24px);margin:8px 12px}body.demo-after .dsh-tavern-transfer-modes>button{flex:1;min-height:44px}
body.demo-after .dsh-tavern-transfer-part-head{min-height:56px;align-items:center}
body.demo-after .dsh-tavern-transfer-part.is-on{border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,var(--dsw-alias-bg-base))}
body.demo-after .dsh-tavern-transfer-expand,body.demo-after .dsh-tavern-transfer-chip,body.demo-after .dsh-tavern-transfer-check{min-width:44px;min-height:44px}
body.demo-after .dsh-tavern-transfer-chip{min-width:0;padding:0 14px}
body.demo-after .dsh-tavern-transfer-bar{padding-bottom:max(12px,env(safe-area-inset-bottom))}
body.demo-after .dsh-tavern-transfer button:active{transform:scale(.97)}
`);
DemoTabs.afterCss(`
body.demo-after .dm-after-status .fork-status-body{gap:0}
body.demo-after .dm-after-status .fork-status-section{margin:8px 12px;padding:0}
body.demo-after .dm-after-status .fork-status-section>header{padding:4px 16px;margin:0}
body.demo-after .dm-after-status .fork-status-section>header h3{color:var(--dsw-alias-label-primary);font-size:15px;font-weight:600}
body.demo-after .dm-after-status .fork-status-section>:not(header){margin:0 12px 12px}
body.demo-after .dm-after-status .fork-status-alert,body.demo-after .dm-after-status .fork-status-card{margin:8px 12px}
body.demo-after .dm-after-status .dm-pad{padding:0}
`);
DemoTabs.afterCss(`
body.demo-after .dm-script-nav{margin:8px 12px;padding:12px 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:14px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);box-sizing:border-box}
body.demo-after .dm-script-nav .dsh-tavern-status-label{font-size:15px;font-weight:600;color:var(--dsw-alias-label-primary)}
body.demo-after .dm-script-nav .dsh-script-nav-progress{height:6px;border-radius:3px}
body.demo-after .dm-script-nav .dsh-script-nav-item{border:1px solid var(--dsw-alias-border-l2);border-radius:10px;margin-bottom:8px;overflow:hidden;background:var(--dsw-alias-bg-base)}
body.demo-after .dm-script-nav .dsh-script-nav-list{border-top:0}
body.demo-after .dm-script-nav .dsh-script-nav-item>summary{min-height:44px;padding:8px 12px;box-sizing:border-box}
body.demo-after .dm-script-nav button,body.demo-after .dm-script-nav input{min-height:44px;border-radius:10px;font-size:14px;padding:0 14px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);box-sizing:border-box;appearance:none;-webkit-appearance:none}
body.demo-after .dm-script-nav input{width:72px;padding:0 8px;text-align:center;font-size:16px;-moz-appearance:textfield}
body.demo-after .dm-script-nav .dsh-script-nav-toolbar input{width:110px}
body.demo-after .dm-script-nav button:disabled{opacity:.4}
body.demo-after .dm-script-nav .dsh-script-nav-choose{margin:0 12px 12px auto;color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}
body.demo-after .dm-script-nav .dsh-script-nav-toolbar button[type=submit]:not(:disabled){background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:#fff}
body.demo-after .dm-script-nav .dsh-script-nav-pages{gap:8px}
body.demo-after .dm-script-nav .dsh-script-nav-jump{flex-wrap:wrap}
body.demo-after .dm-script-nav .dsh-script-nav-settings>summary{min-height:44px;display:flex;align-items:center}
body.demo-after .dm-script-nav button:active{transform:scale(.97)}
body.demo-after .dm-script-nav .dsh-script-nav-badge{background:var(--dsw-alias-brand-primary);color:#fff}
`);
DemoTabs.css(`
.dsh-script-nav-pages button,.dsh-script-nav-toolbar button{white-space:nowrap}.dsh-script-nav{box-sizing:border-box;max-width:100%}
`);
DemoTabs.css(`
.dsh-tavern-transfer-part-head{flex-wrap:wrap}.dsh-tavern-transfer-part-main{flex:1 1 150px;min-width:0}.dsh-tavern-transfer-part-side{margin-left:auto}
`);
