// 世界书库 / 世界书详情 / 常驻排布 / 批量调整. before = 原版 DOM (class 名与文案取自 features/worldbook-*.js), after = 重新设计.
(function () {
  const { h, afterCss } = window.DemoTabs;
  const st0 = document.createElement('style'); st0.textContent = 'body:not(.demo-after) .dsh-tavern-wblib .ap-pack-title button.dsh-tavern-worldbook-primary{background:color-mix(in srgb,var(--fork-accent,#d9573f) 14%,transparent)!important;color:var(--fork-accent,#d9573f)!important;border-radius:999px!important;width:auto!important;padding:0 8px!important}body:not(.demo-after) .dsh-tavern-wblib-row > .ap-popover-anchor:last-child{opacity:0}body:not(.demo-after) .dsh-tavern-wblib-row:hover > .ap-popover-anchor:last-child,body:not(.demo-after) .dsh-tavern-wblib-row:focus-within > .ap-popover-anchor:last-child{opacity:1}'; document.head.append(st0);

  // ---------- icons ----------
  const ICONS = {
    search: 'M11 4a7 7 0 105 11.9l4.6 4.6 1.4-1.4-4.6-4.6A7 7 0 0011 4z', layers: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17l9 5 9-5',
    sort: 'M7 4v16m0 0l-3-3m3 3l3-3M17 20V4m0 0l-3 3m3-3l3 3', download: 'M12 3v12m0 0l-4-4m4 4l4-4M4 20h16', plus: 'M12 5v14M5 12h14',
    more: 'M5 12h.01M12 12h.01M19 12h.01', back: 'M15 5l-7 7 7 7', edit: 'M4 20h4L19 9l-4-4L4 16v4z', close: 'M6 6l12 12M18 6L6 18', check: 'M5 12l5 5 9-10',
    card: 'M5 4h14v16H5zM9 9h6M9 13h6', globe: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', book: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3V4zM5 17a3 3 0 013-3h11',
    up: 'M12 19V5m0 0l-5 5m5-5l5 5', down: 'M12 5v14m0 0l-5-5m5 5l5-5', grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01', warn: 'M12 4l9 16H3L12 4zM12 10v4M12 17v.01',
    chev: 'M6 9l6 6 6-6', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', pin: 'M12 3v10m-4 0h8m-4 0v8', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z', swap: 'M7 7h13l-3-3M17 17H4l3 3', link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1'
  };
  function ico(name, cls) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.8'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', ICONS[name] || ''); s.append(p);
    const w = h('span', 'ap-glyph' + (cls ? ' ' + cls : ''), { 'aria-hidden': 'true' }); w.append(s); return w;
  }
  function iconBtn(icon, label, onclick, cls, extra) { return h('button', 'ap-icon-button' + (cls ? ' ' + cls : ''), Object.assign({ type: 'button', title: label, 'aria-label': label, onclick }, extra || {}), ico(icon)); }

  // popover: anchor with ap-popover (real css). content(close) -> nodes
  function popover(trigger, content, cls) {
    const anchor = h('span', 'ap-popover-anchor' + (cls ? ' ' + cls : ''));
    let pop = null;
    const close = () => { if (pop) { pop.remove(); pop = null; document.removeEventListener('mousedown', outside, true); } };
    const outside = (e) => { if (pop && !anchor.contains(e.target)) close(); };
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      if (pop) return close();
      pop = h('div', 'ap-popover', { role: 'menu' }, content(close)); anchor.append(pop);
      document.addEventListener('mousedown', outside, true);
    });
    anchor.prepend(trigger); return anchor;
  }
  const menuItem = (label, fn, danger, close) => h('button', 'ap-menu-item' + (danger ? ' is-danger' : ''), { type: 'button', role: 'menuitem', onclick: (e) => { e.stopPropagation(); close && close(); fn(); } }, label);

  // ---------- data ----------
  const E = (comment, primaryKeys, content, o) => Object.assign({ comment, primaryKeys, secondaryKeys: [], content, enabled: true, constant: false, channel: 'inherit' }, o || {});
  function seedEntries(id) {
    const S = {
      w1: [
        E('雾港概览', [], '雾港是一座常年笼罩在薄雾里的港口城市,旧港区与新城区隔着一条运河。梅雨季几乎每晚都会下雨。', { constant: true }),
        E('旧港口', ['旧港口', '码头'], '旧港口在运河南岸,十年前因走私案被封锁,只剩废弃的仓库群和一座锈蚀的灯塔。', { secondaryKeys: ['走私'] }),
        E('老街', ['老街', '侦探社'], '老街石板路窄,两侧是五十年以上的骑楼。雾港侦探社在老街 17 号二楼。'),
        E('灯塔', ['灯塔'], '灯塔每逢整点会闪两下,据说那是当年走私船的接头信号。'),
        E('运河', ['运河'], '运河水位随潮汐变化,退潮时能看见河床上的旧锚链。'),
        E('天气规则', [], '雾港的天气:梅雨季 6-7 月,每日有雨;其余季节多雾。写作时优先使用潮湿、低能见度的意象。', { constant: true, channel: 'tail' }),
        E('警局关系', ['警局', '警察'], '雾港警局对私人侦探态度冷淡,但探长陈岚与侦探社有旧交。', { enabled: false }),
        E('当前日期 [EJS]', [], '今天是 <%= getvar("stat_data.日期") %>,天气 <%= getvar("stat_data.天气") %>。', { constant: true, dynamic: true, channel: 'tail' })
      ],
      w2: [
        E('接委托的原则', [], '侦探社只接三类委托:寻人、寻物、调查旧案。不接跟踪配偶的生意。', { constant: true }),
        E('报酬', ['报酬', '委托费'], '基础委托费按日计,疑难案件另议。熟客可以赊账。'),
        E('社员', ['社员', '助手'], '社里除了社长,还有一位兼职会计和你这位新来的助手。'),
        E('保密条款', ['保密'], '委托人信息一律保密,即使警方询问,也需经委托人同意。')
      ],
      w3: [
        E('白鹭号概览', [], '白鹭号是一艘中型勘探舰,编制 48 人,配备一台二代跃迁引擎。', { constant: true }),
        E('跃迁引擎', ['跃迁', '引擎'], '跃迁前需十分钟预热,期间舰内非必要用电限制在 40%。', { secondaryKeys: ['预热'] }),
        E('舰桥', ['舰桥'], '舰桥在舰体前部三层,正面是一整块弧形观景窗。'),
        E('舰员名册', ['舰员', '名册'], '舰长沈岸,轮机长老乔,通讯官小满……副舰长(玩家)直接向舰长汇报。', { constant: true, channel: 'prefix' }),
        E('舰载 AI', ['AI', '白露'], '舰载 AI「白露」语气平静,偶尔说冷笑话。')
      ],
      w4: [
        E('货币', ['货币', '钱'], '通用货币为「银钉」,一银钉约等于一顿简餐。', { constant: true }),
        E('度量衡', ['里', '斤'], '一里约 500 米,一斤约 600 克。'),
        E('语气词表', [], '角色对话使用中文口语,避免翻译腔。', { constant: true, channel: 'prefix' }),
        E('禁用词', ['禁用'], '避免使用「不禁」「嘴角勾起」等套话。', { enabled: false })
      ]
    };
    return (S[id] || [E('新条目', [], '')]).map((e, i) => Object.assign({ id: id + '-e' + i, order: 100 + i * 10 }, e));
  }
  function store(ctx) {
    const st = ctx.state.worldbooks = ctx.state.worldbooks || {};
    if (!st.books) {
      st.books = ctx.data.worldbooks.map((b, i) => ({
        id: b.id, name: b.name, importedAt: 100 - i, channel: i === 3 ? 'prefix' : 'tail', description: i === 0 ? '雾港侦探社人物卡自带的地理与规则设定。' : '', entries: seedEntries(b.id)
      }));
      Object.assign(st, { view: 'list', openId: null, query: '', sort: 'imported', reversed: false, eq: '', filter: 'all', esort: 'book', ereversed: false, open: new Set(), fold: {}, saved: false, layoutTab: 'all' });
    }
    return st;
  }
  const bookMeta = (ctx, id) => ctx.data.worldbooks.find((b) => b.id === id);
  const card0 = (ctx) => ctx.data.cards[0];
  const cardName = (ctx, id) => (ctx.data.cards.find((c) => c.id === id) || {}).name || id;
  function bookState(ctx, id) { const m = bookMeta(ctx, id); if (m.global) return 'global'; return card0(ctx).worldbooks.includes(id) ? 'card' : 'off'; }
  function setBookState(ctx, id, next) {
    const m = bookMeta(ctx, id), c = card0(ctx);
    m.global = next === 'global';
    c.worldbooks = c.worldbooks.filter((x) => x !== id);
    if (next === 'card') c.worldbooks.push(id);
    m.cards = ctx.data.cards.filter((cc) => cc.worldbooks.includes(id)).map((cc) => cc.id);
    ctx.toast({ global: '全局:所有人物卡都使用', card: '本卡:只在「' + c.name + '」使用', off: '关闭:不使用' }[next]);
    ctx.rerender();
  }
  const STATE_WORD = { global: '全局', card: '本卡', off: '关闭' };
  const STATE_TITLE = (ctx) => ({ global: '全局：所有人物卡都使用', card: '本卡：只在「' + card0(ctx).name + '」使用', off: '关闭：不使用' });
  const lampOf = (e) => (e.enabled === false ? 'off' : e.constant ? 'constant' : 'keyword');
  const LAMP_WORD = { constant: '常驻', keyword: '非常驻', off: '禁用' };
  const lampPatch = (m) => (m === 'off' ? { enabled: false } : { enabled: true, constant: m === 'constant' });
  const tokens = (e) => Math.max(1, Math.round((e.content || '').length / 1.6));
  const effChannel = (e, book) => (e.dynamic ? 'tail' : e.channel === 'inherit' ? book.channel : e.channel);
  const CH = { prefix: '注入头部', tail: '注入尾部' };
  const SORTS = [['imported', '导入时间'], ['name', '名称'], ['entries', '条目数']];
  const ESORTS = [['book', '世界书内条目顺序'], ['prompt', '注入顺序'], ['title', '标题']];
  const GROUPS = [
    { key: 'constant', title: '常驻', help: '每轮都进入上下文，不用匹配触发词。' },
    { key: 'keyword', title: '非常驻', help: '静态条目命中触发词后注入尾部，也可由 Agent 按需检索。' },
    { key: 'off', title: '禁用', help: '不参与游玩。' }
  ];
  const RECALL = [
    ['常驻条目直接加入上下文', '静态常驻条目默认写入注入头部（可改为注入尾部），无需匹配触发词。'],
    ['匹配触发词', '默认扫描本轮输入和上一条剧情正文，跳过开场白。非常驻条目按主触发词和启用的二级条件匹配，扫描消息数可以单独设置。'],
    ['按相关性自动注入正文', '用 BM25 比较对话与命中条目的标题、触发词和正文，在 Token 预算内每轮最多注入 5 条。注入后冷却 10 个已完成的剧情回合，成功压缩上下文后重置冷却。'],
    ['动态条目有变化时追加', '参与注入的 EJS 或提示词模板初次生效或结果变化时，只在本轮上下文追加一次，保留原有消息和缓存前缀。'],
    ['Agent 按需检索正文', 'Agent 可按标题、别名或剧情线索检索，包括未注入和冷却中的条目。未入选的命中标题在单独的 Token 预算内提示。']
  ];

  function helpTip(label, body, face) {
    const tip = h('span', 'fork-help-tip');
    const btn = h('button', 'fork-help-tip-face' + (face === '主书' ? ' dsh-tavern-worldbook-primary' : ''), { type: 'button', 'aria-label': label + ' 说明' }, face || '?');
    if (face === '主书') Object.assign(btn.style, { width: 'auto', height: '22px', padding: '0 8px', borderRadius: '999px', background: 'var(--fork-accent-soft)', color: 'var(--fork-accent)', border: '0', fontSize: '12px' });
    let body_ = null;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (body_) { body_.remove(); body_ = null; return; }
      body_ = h('span', 'fork-help-tip-body', { role: 'tooltip', style: { position: 'absolute', zIndex: 40, left: 0, top: '100%', width: 'min(320px,82vw)', padding: '10px 12px', borderRadius: '10px', background: 'var(--fork-surface)', color: 'var(--fork-ink)', border: '1px solid var(--fork-hairline)', boxShadow: '0 8px 24px rgba(0,0,0,.2)', fontSize: '13px', fontWeight: 400, textAlign: 'left' } }, body);
      tip.append(body_);
    });
    tip.style.position = 'relative'; tip.append(btn); return tip;
  }
  const recallBody = () => h('span', 'dsh-tavern-recall-tip', null, h('b', 'dsh-tavern-recall-title', null, '世界书如何召回'),
    h('ol', 'dsh-tavern-recall-steps', null, RECALL.map((s) => h('li', null, null, h('b', null, null, s[0]), h('span', null, null, s[1])))),
    h('ul', 'dsh-tavern-recall-notes', null, h('li', null, null, '人物卡绑定的世界书与全局世界书合并使用，同一本书只加载一次。'), h('li', null, null, '可检索的动态条目使用最近一次渲染的快照。')));

  function searchBox(label, ph, value, oninput) {
    const inp = h('input', null, { type: 'search', 'aria-label': label, placeholder: ph, value, oninput: (e) => oninput(e.target.value) });
    return h('label', 'ap-search ap-pack-search', null, ico('search'), inp);
  }
  function sortMenu(sorts, sort, reversed, onSort, onRev) {
    const cur = sorts.find((s) => s[0] === sort)[1];
    const btn = iconBtn(reversed ? 'sort' : 'sort', '排序：' + cur + '，' + (reversed ? '倒序' : '正序'), () => {});
    return popover(btn, (close) => [
      h('div', 'ap-segmented ap-sort-way', { role: 'group' },
        h('button', null, { type: 'button', 'aria-pressed': !reversed, onclick: (e) => { e.stopPropagation(); onRev(false); } }, '正序'),
        h('button', null, { type: 'button', 'aria-pressed': reversed, onclick: (e) => { e.stopPropagation(); onRev(true); } }, '倒序')),
      h('div', 'ap-menu-sep', { role: 'separator' }),
      sorts.map(([v, t]) => h('button', 'ap-menu-item', { type: 'button', role: 'menuitemradio', 'aria-checked': v === sort, onclick: (e) => { e.stopPropagation(); close(); if (v === sort) onRev(!reversed); else onSort(v); } }, h('span', null, null, '按' + t), v === sort ? h('span', 'ap-state-check', null, ico('check')) : null))
    ], 'ap-sort-anchor');
  }
  function download(name, obj) {
    const a = h('a', null, { href: URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' })), download: name });
    document.body.append(a); a.click(); a.remove();
  }
  function exportBook(ctx, b) { DemoXfer.exportDialog(ctx, { title: '导出世界书 · ' + b.name, filename: b.name + '.json', obj: bookJson(b) }); }
  function bookJson(b) { return { name: b.name, description: b.description, entries: b.entries.map((e) => ({ comment: e.comment, content: e.content, keys: e.primaryKeys, secondary_keys: e.secondaryKeys, enabled: e.enabled, constant: e.constant, order: e.order })) }; }

  // ---------- list ----------
  function rowsOf(ctx, st) {
    const c0 = card0(ctx);
    const rows = st.books.map((b) => {
      const m = bookMeta(ctx, b.id), state = bookState(ctx, b.id), bi = c0.worldbooks.indexOf(b.id);
      return { id: b.id, name: b.name, book: b, meta: m, state, rank: { global: 0, card: 1, off: 2 }[state], boundIndex: bi, primary: bi === 0, entryCount: b.entries.length, enabledCount: b.entries.filter((e) => e.enabled !== false).length, importedAt: b.importedAt, cards: ctx.data.cards.filter((c) => c.worldbooks.includes(b.id)).map((c) => c.name) };
    });
    const q = st.query.trim().toLowerCase();
    const shown = rows.filter((r) => !q || r.name.toLowerCase().includes(q) || r.cards.some((n) => n.toLowerCase().includes(q)));
    const dir = st.reversed ? -1 : 1;
    const byName = (a, b) => a.name.localeCompare(b.name, 'zh-Hans-CN', { numeric: true });
    const key = st.sort === 'name' ? byName : st.sort === 'entries' ? (a, b) => b.entryCount - a.entryCount : (a, b) => b.importedAt - a.importedAt;
    shown.sort((a, b) => a.rank - b.rank || (a.rank === 1 ? a.boundIndex - b.boundIndex : (key(a, b) || byName(a, b)) * dir));
    return { rows, shown };
  }
  function importBook(ctx, st) {
    DemoXfer.importDialog(ctx, { title: '导入世界书', hint: '选择 .json 世界书文件', sampleName: '示例世界书.json',
      sample: () => ({ name: '示例:灯塔传说', description: '演示用的世界书', entries: [{ comment: '灯塔', keys: ['灯塔', '看守人'], content: '孤岛灯塔每逢雨夜自行亮起。', enabled: true, constant: false, order: 100 }, { comment: '潮汐', keys: ['潮汐'], content: '潮汐每天两次淹没通往灯塔的石径。', enabled: true, constant: false, order: 110 }] }),
      onData(o) {
        const raw = Array.isArray(o.entries) ? o.entries : o.entries && typeof o.entries === 'object' ? Object.values(o.entries) : null;
        if (!raw) throw new Error('缺少 entries,看起来不是世界书');
        const id = 'w' + Date.now() % 1000000, name = String(o.name || '导入的世界书');
        const entries = raw.map((e, i) => Object.assign({ id: id + '-e' + i, order: e.order == null ? 100 + i * 10 : e.order }, E(e.comment || e.name || '条目 ' + (i + 1), [].concat(e.keys || e.key || []).map(String), String(e.content || ''), { enabled: e.enabled !== false && e.disable !== true, constant: !!e.constant })));
        ctx.data.worldbooks.push({ id, name, entries: entries.length, primary: false, global: false, cards: [] });
        st.books.push({ id, name, importedAt: 200 + st.books.length, channel: 'tail', description: String(o.description || ''), entries });
        return '已导入世界书「' + name + '」(' + entries.length + ' 条)';
      } });
  }
  function copyBook(ctx, st, row) {
    const id = 'w' + Date.now() % 100000, name = row.name + ' 副本';
    ctx.data.worldbooks.push({ id, name, entries: row.book.entries.length, primary: false, global: false, cards: [] });
    st.books.push(Object.assign(JSON.parse(JSON.stringify(row.book)), { id, name, importedAt: 300 + st.books.length }));
    ctx.toast('已复制为「' + name + '」'); ctx.rerender();
  }
  async function deleteBook(ctx, st, id) {
    const b = st.books.find((x) => x.id === id);
    if (!await ctx.confirm('删除世界书“' + b.name + '”？工作版和原版都会删除，并解除相关绑定。')) return;
    st.books = st.books.filter((x) => x.id !== id);
    ctx.data.worldbooks = ctx.data.worldbooks.filter((x) => x.id !== id);
    ctx.data.cards.forEach((c) => { c.worldbooks = c.worldbooks.filter((x) => x !== id); });
    if (st.openId === id) { st.view = 'list'; st.openId = null; }
    ctx.rerender();
  }
  function rowMenu(ctx, st, row) {
    return (close) => [menuItem('打开', () => openBook(ctx, st, row.id), false, close), menuItem('在对话中引用', () => ctx.toast('已在输入框引用「' + row.name + '」'), false, close), menuItem('复制', () => copyBook(ctx, st, row), false, close),
      menuItem('导出', () => exportBook(ctx, row.book), false, close), h('div', 'ap-menu-sep', { role: 'separator' }), menuItem('删除…', () => deleteBook(ctx, st, row.id), true, close)];
  }
  function openBook(ctx, st, id, entryId) { st.view = 'detail'; st.openId = id; st.eq = ''; st.filter = 'all'; st.open = new Set(entryId ? [entryId] : []); ctx.rerender(); }

  function stateTag(ctx, row) {
    const btn = h('button', 'ap-state-tag', { type: 'button', 'data-state': row.state, 'aria-haspopup': 'menu', 'aria-label': row.name + ' 使用状态：' + STATE_WORD[row.state] }, h('span', 'ap-state-dot'), h('span', null, null, STATE_WORD[row.state]));
    const titles = STATE_TITLE(ctx);
    return popover(btn, (close) => ['global', 'card', 'off'].map((s) => h('button', 'ap-state-opt', { type: 'button', role: 'menuitemradio', 'aria-checked': row.state === s, 'data-state': s, title: titles[s], onclick: (e) => { e.stopPropagation(); close(); if (s !== row.state) setBookState(ctx, row.id, s); } },
      h('span', 'ap-state-dot'), h('span', 'ap-state-label', null, STATE_WORD[s]), row.state === s ? h('span', 'ap-state-check', null, ico('check')) : null)), 'ap-state-anchor');
  }

  function beforeList(root, ctx, st) {
    const { shown, rows } = rowsOf(ctx, st);
    const items = shown.map((row) => h('li', 'ap-pack-row dsh-tavern-wblib-row is-openable', { 'data-state': row.state, onclick: (e) => { if (e.target.closest('button,a,input,label,[role=menu]')) return; openBook(ctx, st, row.id); }, oncontextmenu: (e) => { e.preventDefault(); } },
      h('span', 'ap-pack-title', null,
        h('button', 'ap-pack-name', { type: 'button', title: row.name, 'aria-label': '打开 ' + row.name, onclick: (e) => { e.stopPropagation(); openBook(ctx, st, row.id); } }, row.name),
        row.primary ? helpTip('主书', '主书：游戏里新建的人物写进这本。在人物卡库的世界书列表里拖动排序可以换主书。', '主书') : null,
        row.cards.length ? h('span', 'dsh-tavern-wblib-where', { title: row.cards.join('、') }, row.cards.join('、')) : null),
      h('span', 'dsh-tavern-wblib-count', { title: '启用 ' + row.enabledCount + ' 条，共 ' + row.entryCount + ' 条' }, row.enabledCount === row.entryCount ? row.entryCount + ' 条' : row.enabledCount + ' / ' + row.entryCount + ' 条'),
      stateTag(ctx, row),
      popover(iconBtn('more', row.name + ' 操作', () => {}), rowMenu(ctx, st, row))));
    const list = !rows.length ? h('p', 'ap-empty', null, '还没有世界书') : !shown.length ? h('p', 'ap-empty', null, '没有匹配「' + st.query + '」的世界书', h('button', 'ap-hint-chip', { type: 'button', onclick: () => { st.query = ''; ctx.rerender(); } }, '清除搜索')) : h('ul', 'ap-pack-list dsh-tavern-wblib-list', { 'aria-label': '世界书' }, items);
    const n = layoutItems(ctx, st).length;
    root.append(h('div', 'fork-tab-scroll dsh-tavern-wblib', null, h('div', 'ap-ui ap-library', null,
      h('header', 'ap-head', null, h('h2', null, null, '世界书库', helpTip('世界书如何召回', recallBody()))),
      h('div', 'ap-pack-toolbar', null,
        searchBox('搜索世界书', '搜索世界书或人物卡', st.query, (v) => { st.query = v; keepFocus(root, ctx); }),
        iconBtn('layers', '常驻排布：当前启用的 ' + n + ' 条 · ' + fmtTok(layoutItems(ctx, st).reduce((a, x) => a + tokens(x.e), 0)), () => { st.view = 'layout'; ctx.rerender(); }),
        sortMenu(SORTS, st.sort, st.reversed, (v) => { st.sort = v; st.reversed = false; ctx.rerender(); }, (r) => { st.reversed = r; ctx.rerender(); }),
        iconBtn('download', '导入世界书', () => importBook(ctx, st))),
      list)));
  }
  const fmtTok = (n) => (n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n)) + ' tokens';
  function keepFocus(root, ctx) {
    ctx.rerender();
    const i = root.querySelector('.ap-search input, .wbx-search input'); if (i) { i.focus(); const l = i.value.length; try { i.setSelectionRange(l, l); } catch (e) {} }
  }

  // ---------- 常驻排布 data ----------
  function layoutItems(ctx, st) {
    const active = st.books.filter((b) => bookState(ctx, b.id) !== 'off');
    const out = [];
    for (const b of active) for (const e of b.entries) if (e.enabled !== false && e.constant) out.push({ e, b, ch: effChannel(e, b) });
    return out;
  }
  function layoutPage(root, ctx, st) {
    const after = ctx.isAfter();
    const items = layoutItems(ctx, st);
    const cols = { prefix: items.filter((x) => x.ch === 'prefix'), tail: items.filter((x) => x.ch === 'tail') };
    const total = items.reduce((a, x) => a + tokens(x.e), 0) || 1;
    const move = (x, ch) => { if (x.e.dynamic && ch === 'prefix') return ctx.toast('动态条目不可移入注入头部'); x.e.channel = ch; ctx.toast(ch === 'prefix' ? '已移入注入头部（下一轮触发一次缓存重建）' : '已移至注入尾部'); ctx.rerender(); };
    const nudge = (x, list, dir) => { const i = list.indexOf(x), o = list[i + dir]; if (!o) return; if (o.b === x.b) { const a = x.b.entries, ia = a.indexOf(x.e), ib = a.indexOf(o.e); a[ia] = o.e; a[ib] = x.e; } else { const t = x.e.order; x.e.order = o.e.order; o.e.order = t; } ctx.toast('已调整' + CH[x.ch] + '顺序'); ctx.rerender(); };
    const sortKey = (list) => list.slice().sort((a, b) => st.books.indexOf(a.b) - st.books.indexOf(b.b) || a.b.entries.indexOf(a.e) - b.b.entries.indexOf(b.e));
    const col = (key, list) => {
      list = sortKey(list);
      const ttl = CH[key] + '条目';
      return h('section', 'dsh-wbb-col', { 'data-ch': key }, h('div', 'dsh-wbb-col-head', null, h('div', 'dsh-wbb-col-title-row', null, h('b', 'dsh-wbb-col-title', null, CH[key]), h('span', 'dsh-wbb-col-meta', null, list.length + ' 条 · ' + fmtTok(list.reduce((a, x) => a + tokens(x.e), 0)))),
        h('span', 'dsh-wbb-col-sub', null, key === 'prefix' ? '固定设定放这里最省 token，可长期复用前缀缓存，改一次才重建一次。' : '每轮贴近最新消息，计入 Token 预算')),
      h('ul', 'dsh-wbb-list', { 'aria-label': ttl }, list.length ? list.map((x, i) => h('li', 'dsh-wbb-row', null,
        h('span', 'dsh-wbb-grip', { 'aria-hidden': 'true' }, ico('grip')),
        h('div', 'dsh-wbb-main', null, h('span', 'dsh-wbb-name', null, x.e.comment || '未命名条目'), h('span', 'dsh-wbb-meta', null, x.b.name + ' · ' + tokens(x.e) + ' 位', x.e.dynamic ? ' · 动态 · 锁定尾部' : '')),
        h('span', 'dsh-wbb-nudges', null,
          h('button', 'dsh-wbb-nudge', { type: 'button', title: '前移一位', 'aria-label': '前移一位', disabled: i === 0, onclick: () => nudge(x, list, -1) }, ico('up')),
          h('button', 'dsh-wbb-nudge', { type: 'button', title: '后移一位', 'aria-label': '后移一位', disabled: i === list.length - 1, onclick: () => nudge(x, list, 1) }, ico('down')),
          h('button', 'dsh-wbb-shuttle-btn', { type: 'button', title: key === 'prefix' ? '移至注入尾部' : '移入注入头部', onclick: () => move(x, key === 'prefix' ? 'tail' : 'prefix'), disabled: x.e.dynamic && key === 'tail' }, ico('swap'), h('span', null, null, key === 'prefix' ? '移至尾部' : '移入头部')),
          h('button', 'dsh-wbb-nudge', { type: 'button', title: '去原书编辑', 'aria-label': '去原书编辑', onclick: () => openBook(ctx, st, x.b.id, x.e.id) }, ico('edit'))))) : h('li', 'dsh-wbb-empty', null, key === 'prefix' ? '将非动态条目拖到这里，放入注入头部缓存' : '将条目拖到这里，改为每轮贴近最新消息注入')));
    };
    const bar = h('div', 'dsh-wbb-summary', { role: 'img', 'aria-label': '常驻条目占比总览' }, h('div', 'wbx-bar', null, items.map((x, i) => h('i', 'wbx-seg c' + (i % 6), { title: x.e.comment + ' · ' + tokens(x.e), style: { flexGrow: tokens(x.e) } }))));
    const lay = h('div', 'fork-tab-scroll dsh-wbb-modal' + (after ? ' wbx-layout' : ''), null, h('div', 'ap-ui', null,
      h('header', 'dsh-wbd-head', null, h('div', 'dsh-card-title-row', null, iconBtn('back', '返回世界书库', () => { st.view = 'list'; ctx.rerender(); }, 'dsh-card-back'), h('h2', 'dsh-card-name', null, h('span', 'dsh-card-name-text', null, after ? '常驻排布' : '常驻排布 · 全局世界书')),
        popover(iconBtn('more', '更多操作', () => {}), (close) => [menuItem('刷新排布', () => { ctx.toast('已刷新排布'); ctx.rerender(); }, false, close)]))),
      items.length ? [bar, h('div', 'dsh-wbb-board', null, col('prefix', cols.prefix), col('tail', cols.tail)), h('p', 'dsh-wbb-foot-note', null, after ? '' : '按住 ⠿ 拖动换位 · 点 👁 速览全文')] : h('p', 'dsh-wbb-zero', null, '当前生效的世界书里没有常驻条目。')));
    root.append(lay);
    const fitNarrow = () => lay.classList.toggle('is-narrow', lay.clientWidth > 0 && lay.clientWidth < 600);
    fitNarrow(); if (window.ResizeObserver) new ResizeObserver(fitNarrow).observe(lay);
  }

  // ---------- batch modal ----------
  function openBatch(ctx, st, book) {
    let q = '', sel = new Set();
    const m = ctx.modal({ title: '批量调整 · ' + book.name, size: 'md', body(el) { fillBody(el); }, footer(f) { f.append(h('span', 'dsh-wbd-batch-count', null, '已选 ' + sel.size + ' 条'), h('button', 'dsh-tavern-btn primary', { type: 'button', onclick: () => m.close() }, '完成')); }, onClose: () => ctx.rerender() });
    function reopen() { const cfg = m; cfg.body.textContent = ''; cfg.footer.textContent = ''; fillBody(cfg.body); cfg.footer.append(h('span', 'dsh-wbd-batch-count', null, '已选 ' + sel.size + ' 条'), h('button', 'dsh-tavern-btn primary', { type: 'button', onclick: () => { m.close(); ctx.rerender(); } }, '完成')); }
    function fillBody(realEl) {
      let el;
      const list = book.entries.filter((e) => e.constant && e.enabled !== false && !e.dynamic && (!q || (e.comment + e.content).toLowerCase().includes(q.toLowerCase())));
      el = { append: (...n) => realEl.append(h('div', 'ap-ui', null, ...n)) }; el.append(h('div', 'dsh-wbb-toolbar', null, searchBox('筛选常驻条目', '筛选常驻条目', q, (v) => { q = v; reopen(); const i = cfgInput(); if (i) { i.focus(); i.setSelectionRange(v.length, v.length); } })),
        h('div', null, { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', margin: '8px 0' } },
          h('button', 'dsh-tavern-btn', { type: 'button', onclick: () => { list.forEach((e) => sel.add(e.id)); reopen(); } }, '全选当前'),
          h('button', 'dsh-tavern-btn', { type: 'button', onclick: () => { book.entries.forEach((e) => { if (sel.has(e.id)) e.channel = 'prefix'; }); ctx.toast('已调整注入头部顺序（下一轮触发一次缓存重建）'); reopen(); } }, '全选注入头部'),
          h('button', 'dsh-tavern-btn', { type: 'button', onclick: () => { book.entries.forEach((e) => { if (sel.has(e.id)) e.channel = 'tail'; }); ctx.toast('已调整注入尾部顺序（不影响前缀缓存）'); reopen(); } }, '全选注入尾部（不含锁定条目）')),
        h('ul', 'dsh-wbb-list', null, list.length ? list.map((e) => h('li', 'dsh-wbb-row', null,
          h('input', 'dsh-wbb-check', { type: 'checkbox', 'aria-label': e.comment, checked: sel.has(e.id) || null, onchange: (ev) => { ev.target.checked ? sel.add(e.id) : sel.delete(e.id); reopen(); } }),
          h('div', 'dsh-wbb-main', null, h('span', 'dsh-wbb-name', null, e.comment), h('span', 'dsh-wbb-meta', null, CH[effChannel(e, book)] + (e.channel === 'inherit' ? '（跟随全书）' : ''))))) : h('li', 'dsh-wbb-empty', null, '当前书没有可调整的常驻条目')));
    }
    const cfgInput = () => m.body.querySelector('input[type=search]');
    reopen();
  }

  // ---------- detail ----------
  function entryGroups(book, st) {
    const g = { constant: [], keyword: [], off: [] };
    const needle = st.eq.trim().toLowerCase();
    book.entries.forEach((e, index) => {
      const lamp = lampOf(e);
      if (st.filter !== 'all' && lamp !== st.filter) return;
      if (needle && ![e.comment, e.content, ...e.primaryKeys, ...e.secondaryKeys].join('\n').toLowerCase().includes(needle)) return;
      g[lamp].push({ e, index });
    });
    let cmp = null;
    if (st.esort === 'prompt') cmp = (a, b) => a.e.order - b.e.order;
    else if (st.esort === 'title') cmp = (a, b) => a.e.comment.localeCompare(b.e.comment, 'zh-Hans-CN', { numeric: true }) || a.index - b.index;
    for (const k of Object.keys(g)) { if (cmp) g[k].sort(cmp); if (st.ereversed) g[k].reverse(); }
    return g;
  }
  function saveFlash(ctx, st) { st.saved = true; const el = document.querySelector('.dsh-wbd-save,.wbx-saved'); if (el) { el.textContent = '已保存'; el.hidden = false; } clearTimeout(st._t); st._t = setTimeout(() => { st.saved = false; document.querySelectorAll('.dsh-wbd-save,.wbx-saved').forEach((x) => { x.hidden = true; }); }, 1600); }
  function reorder(ctx, st, book, groupKey, id, beforeId) {
    // 注入顺序: within a group, id goes before beforeId (null = last)
    const g = entryGroups(book, { eq: '', filter: 'all', esort: 'prompt', ereversed: false })[groupKey].map((x) => x.e);
    const mv = g.find((e) => e.id === id); if (!mv) return;
    const rest = g.filter((e) => e !== mv); const at = beforeId ? rest.findIndex((e) => e.id === beforeId) : rest.length;
    rest.splice(at < 0 ? rest.length : at, 0, mv);
    rest.forEach((e, i) => { e.order = 100 + i * 10; });
    saveFlash(ctx, st); ctx.toast('已调整' + (groupKey === 'constant' ? '注入' : '') + '顺序'); ctx.rerender();
  }
  function newEntry(ctx, st, book) {
    const e = Object.assign({ id: book.id + '-n' + Date.now(), order: 100 + book.entries.length * 10 }, E('新条目', [], ''));
    book.entries.push(e); st.eq = ''; st.filter = 'all'; st.open.add(e.id); saveFlash(ctx, st); ctx.rerender();
    setTimeout(() => { const i = document.querySelector('[data-entry="' + e.id + '"]'); if (i && i.scrollIntoView) i.scrollIntoView({ block: 'center' }); }, 30);
  }
  async function delEntry(ctx, st, book, e) {
    if (!await ctx.confirm('删除条目「' + (e.comment || '未命名条目') + '」？删除后不能恢复。')) return;
    book.entries = book.entries.filter((x) => x !== e); st.open.delete(e.id); saveFlash(ctx, st); ctx.rerender();
  }
  function chips(list, onChange, label) {
    const wrap = h('div', 'ap-keys');
    list.forEach((w) => wrap.append(h('span', 'ap-key', null, w, h('button', null, { type: 'button', 'aria-label': '删除' + label + ' ' + w, onclick: () => onChange(list.filter((x) => x !== w)) }, ico('close')))));
    const add = () => { const v = inp.value.split(/[,，]/).map((s) => s.trim()).filter(Boolean); if (!v.length) return; onChange([...new Set([...list, ...v])]); };
    const inp = h('input', 'ap-key-input', { 'aria-label': '添加' + label, placeholder: '添加', onkeydown: (e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); } }, onblur: add });
    wrap.append(h('label', 'ap-key-add', { title: '添加' + label }, ico('plus'), inp)); return wrap;
  }
  const field = (label, node, help) => h('div', 'fork-inline-field', null, h('span', 'fork-inline-label', null, label, help || null), h('div', 'fork-inline-value', null, node));
  function lampMenu(entry, onPick, named) {
    const btn = h('button', named ? 'fork-inline-trigger ap-lamp-trigger' : 'ap-lamp-button', { type: 'button', 'data-mode': lampOf(entry), 'aria-haspopup': 'menu', 'aria-label': (entry.comment || '条目') + ' 状态：' + LAMP_WORD[lampOf(entry)], title: named ? null : LAMP_WORD[lampOf(entry)] }, h('span', 'ap-lamp-dot'), named ? h('span', 'fork-inline-text', null, LAMP_WORD[lampOf(entry)]) : null);
    return popover(btn, (close) => ['constant', 'keyword', 'off'].map((m) => h('button', 'fork-inline-option ap-lamp-opt', { type: 'button', role: 'menuitemradio', 'aria-checked': lampOf(entry) === m, 'data-mode': m, onclick: (e) => { e.stopPropagation(); close(); onPick(m); } }, h('span', 'ap-lamp-dot'), h('span', 'ap-lamp-opt-name', null, LAMP_WORD[m]), lampOf(entry) === m ? ico('check') : null)), 'ap-lamp-anchor');
  }
  function entryEditor(ctx, st, book, e) {
    const set = (p) => { Object.assign(e, p); saveFlash(ctx, st); ctx.rerender(); };
    const txt = (key, multiline, ph) => {
      const el = h(multiline ? 'textarea' : 'input', 'fork-inline-input', { value: e[key] || '', rows: multiline ? 6 : null, placeholder: ph || '', 'aria-label': key, onchange: (ev) => { e[key] = ev.target.value; if (key === 'comment') e.title = ev.target.value; saveFlash(ctx, st); ctx.rerender(); } });
      if (multiline) el.textContent = e[key] || ''; return el;
    };
    const keyed = !e.constant;
    const chSel = h('select', 'fork-inline-input', { 'aria-label': '注入位置', disabled: e.dynamic || null, onchange: (ev) => set({ channel: ev.target.value }) },
      e.dynamic ? h('option', null, { value: 'tail', selected: true }, '注入尾部') : [h('option', null, { value: 'inherit', selected: e.channel === 'inherit' || null }, '跟随当前世界书全局设置（' + CH[book.channel] + '）'), h('option', null, { value: 'prefix', selected: e.channel === 'prefix' || null }, '注入头部'), h('option', null, { value: 'tail', selected: e.channel === 'tail' || null }, '注入尾部')]);
    return h('div', 'dsh-wbd-editor', null, h('div', 'fork-inline-grid dsh-wbd-fields', null,
      field('标题', txt('comment')),
      field('状态', lampMenu(e, (m) => set(lampPatch(m)), true)),
      e.constant ? field('注入位置', chSel, e.dynamic ? helpTip('注入位置', '内容含变量、模板或随机，每轮会变化，仅支持注入尾部。') : null) : null,
      keyed ? field('触发词', chips(e.primaryKeys, (v) => set({ primaryKeys: v }), '触发词'), helpTip('触发词', '在本轮输入和近期对话中匹配，默认忽略大小写。可以写 /正则/，也可在触发规则中开启整词匹配。')) : null,
      keyed ? field('二级触发词', chips(e.secondaryKeys, (v) => set({ secondaryKeys: v }), '二级触发词')) : null,
      field('内容', txt('content', true))));
  }

  function beforeDetail(root, ctx, st, book) {
    const g = entryGroups(book, st), narrowing = st.eq.trim() || st.filter !== 'all';
    const reorderOn = st.esort === 'prompt' && !st.eq.trim();
    const meta = bookMeta(ctx, book.id);
    const bound = ctx.data.cards.filter((c) => c.worldbooks.includes(book.id));
    const unbound = ctx.data.cards.filter((c) => !c.worldbooks.includes(book.id));
    const sec = (key, title, metaTxt, helpTxt, body, level) => {
      const folded = !!st.fold[key] && !narrowing;
      return h('section', 'ap-section' + (key.startsWith('g:') ? ' dsh-wbd-group' : ''), { 'data-level': level || 1, 'data-folded': folded || null },
        h('header', 'ap-section-head', null, h(level === 2 ? 'h4' : 'h3', null, null, h('button', 'ap-section-toggle', { type: 'button', 'aria-expanded': !folded, onclick: () => { st.fold[key] = !st.fold[key]; ctx.rerender(); } }, h('span', 'ap-section-title', null, title), metaTxt !== undefined ? h('span', 'ap-section-meta', null, metaTxt) : null, h('span', 'ap-section-chevron', { 'aria-hidden': 'true' }, ico('chev'))), helpTxt ? helpTip(title, helpTxt) : null)),
        h('div', 'ap-section-body', { hidden: folded || null }, body));
    };
    const rowFor = (gk, item, ids) => {
      const e = item.e, open = st.open.has(e.id), at = ids.indexOf(e.id);
      const moreBtn = iconBtn('more', '条目操作', () => {}, 'dsh-card-row-icon');
      const rowEl = h('div', 'dsh-wbd-entry', { role: 'option', 'aria-selected': open, 'data-entry': e.id, draggable: reorderOn && ids.length > 1 ? 'true' : null,
        ondragstart: (ev) => { ev.dataTransfer.setData('text/plain', e.id); ev.dataTransfer.effectAllowed = 'move'; rowEl.classList.add('is-drag'); },
        ondragend: () => rowEl.classList.remove('is-drag'), ondragover: (ev) => { if (reorderOn) ev.preventDefault(); },
        ondrop: (ev) => { ev.preventDefault(); const id = ev.dataTransfer.getData('text/plain'); if (id && id !== e.id && ids.includes(id)) reorder(ctx, st, book, gk, id, e.id); } },
        h('div', 'dsh-wbd-entry-row', { onclick: (ev) => { if (ev.target.closest('button,input,select,[role=menu]')) return; open ? st.open.delete(e.id) : st.open.add(e.id); ctx.rerender(); } },
          reorderOn && ids.length > 1 ? h('span', 'dsh-wbd-entry-grip', { 'aria-hidden': 'true' }, ico('grip')) : null,
          h('span', 'ap-item-lamp', { 'data-mode': lampOf(e) }, lampMenu(e, (m) => { Object.assign(e, lampPatch(m)); saveFlash(ctx, st); ctx.rerender(); })),
          h('span', 'dsh-wbd-entry-main', null, h('span', 'dsh-wbd-entry-name', null, e.comment || '未命名条目'), h('span', 'dsh-wbd-entry-prev', null, String(e.content || '').replace(/\s+/g, ' ').slice(0, 24)), e.dynamic ? h('span', 'dsh-wbd-gate-badge', null, '动态') : null),
          popover(moreBtn, (close) => [
            reorderOn && ids.length > 1 ? menuItem('上移', () => reorder(ctx, st, book, gk, e.id, ids[at - 1]), false, close) : null,
            reorderOn && ids.length > 1 ? menuItem('下移', () => reorder(ctx, st, book, gk, e.id, ids[at + 2] || null), false, close) : null,
            menuItem('删除条目', () => delEntry(ctx, st, book, e), true, close)], 'dsh-wbd-entry-more')),
        open ? entryEditor(ctx, st, book, e) : null);
      return rowEl;
    };
    const groupsEl = GROUPS.filter((gr) => g[gr.key].length).map((gr) => {
      const ids = g[gr.key].map((x) => x.e.id);
      return sec('g:' + gr.key, gr.title, g[gr.key].length, gr.help, h('div', 'dsh-wbd-entries', { role: 'listbox', 'aria-label': gr.title }, g[gr.key].map((it) => rowFor(gr.key, it, ids))), 2);
    });
    const total = book.entries.length, shownN = g.constant.length + g.keyword.length + g.off.length;
    const list = !total ? h('p', 'ap-empty', null, '还没有条目') : !groupsEl.length ? h('p', 'ap-empty', null, '没有匹配的条目', h('button', 'ap-hint-chip', { type: 'button', onclick: () => { st.eq = ''; st.filter = 'all'; ctx.rerender(); } }, '清除搜索')) : groupsEl;
    const filterBtn = h('button', 'ap-icon-button', { type: 'button', 'data-on': st.filter !== 'all' || null, title: '筛选条目', 'aria-label': st.filter === 'all' ? '筛选条目' : '筛选条目：' + LAMP_WORD[st.filter] }, ico('layers'));
    const filterMenu = popover(filterBtn, (close) => [['all', '全部'], ['constant', '常驻'], ['keyword', '非常驻'], ['off', '禁用']].map(([k, t]) => h('button', 'ap-menu-item ap-lamp-opt', { type: 'button', role: 'menuitemradio', 'aria-checked': st.filter === k, 'data-mode': k, onclick: (e) => { e.stopPropagation(); close(); st.filter = k; ctx.rerender(); } }, h('span', 'ap-lamp-dot'), h('span', 'ap-lamp-opt-name', null, t), st.filter === k ? h('span', 'ap-state-check', null, ico('check')) : null)), 'ap-filter-anchor');
    const tools = h('div', 'dsh-wbd-tools', null, searchBox('搜索条目', '搜索标题、内容或触发词', st.eq, (v) => { st.eq = v; keepFocus(root, ctx); }), filterMenu,
      sortMenu(ESORTS, st.esort, st.ereversed, (v) => { st.esort = v; st.ereversed = false; ctx.rerender(); }, (r) => { st.ereversed = r; ctx.rerender(); }),
      iconBtn('plus', '新增条目', () => newEntry(ctx, st, book)));
    const constN = book.entries.filter((e) => e.constant && !e.dynamic).length;
    const settings = sec('settings', '设置', undefined, null, [
      h('div', 'fork-inline-grid dsh-wbd-fields', null,
        field('注入位置', h('div', 'dsh-wbd-channel-row', null,
          h('div', 'ap-segmented dsh-wbd-channel-seg', { role: 'group', 'aria-label': '整本注入位置' }, ['prefix', 'tail'].map((c) => h('button', 'dsh-wbd-channel-opt', { type: 'button', 'aria-pressed': book.channel === c, onclick: () => { book.channel = c; saveFlash(ctx, st); ctx.rerender(); } }, CH[c]))),
          h('button', 'dsh-wbd-batch-btn', { type: 'button', onclick: () => openBatch(ctx, st, book) }, ico('layers'), h('span', null, null, '批量调整'), constN ? h('span', 'dsh-wbd-batch-count', null, constN) : null)), helpTip('整本注入位置', '设置本书常驻条目的全局默认注入位置（选「跟随当前世界书全局设置」的常驻条目会自动跟随；单独覆盖过的条目保留自身设置）。当前：' + CH[book.channel])),
        (book.description || st.descOpen) ? field('说明', h('textarea', 'fork-inline-input', { rows: 2, 'aria-label': '说明', onchange: (e) => { book.description = e.target.value; saveFlash(ctx, st); } }, book.description || '')) : h('button', 'dsh-wbd-adddesc', { type: 'button', onclick: () => { st.descOpen = true; ctx.rerender(); } }, '＋ 说明'))]);
    const cardsSec = sec('cards', '人物卡', bound.length, '绑定了这本书的人物卡。一张卡绑多本书时，书里设定互相矛盾，AI 可能会混淆。', [
      bound.length ? h('ul', 'dsh-wbd-cards', { 'aria-label': '已绑定的人物卡' }, bound.map((c) => h('li', 'dsh-wbd-card', null,
        h('button', 'dsh-wbd-card-link', { type: 'button', title: '在人物卡库打开「' + c.name + '」', onclick: () => ctx.openTab('cards', { cardId: c.id }) }, ico('card'), h('span', 'dsh-wbd-card-name', null, c.name), ico('link')),
        iconBtn('close', '解绑「' + c.name + '」', () => { c.worldbooks = c.worldbooks.filter((x) => x !== book.id); ctx.rerender(); }, 'dsh-card-row-icon')))) : null,
      popover(h('button', 'ap-item-add dsh-wbd-bind', { type: 'button', 'aria-label': '绑定人物卡', title: '绑定人物卡' }, ico('plus')), (close) => unbound.length ? unbound.map((c) => menuItem(c.name, () => { c.worldbooks.push(book.id); ctx.rerender(); }, false, close)) : [h('p', 'ap-empty', null, '没有可绑定的人物卡')], 'ap-item-new')]);
    const entriesSec = sec('entries', '条目', narrowing ? shownN + ' / ' + total : total, null, [tools, list]);
    const more = popover(iconBtn('more', '更多操作', () => {}, 'dsh-card-more'), (close) => [menuItem('导出', () => exportBook(ctx, book), false, close), menuItem('重命名文件…', () => rename(), false, close), menuItem((meta.global ? '✓ ' : '') + '全局生效', () => { meta.global = !meta.global; ctx.toast(meta.global ? '已设为全局生效' : '已取消全局生效'); ctx.rerender(); }, false, close), menuItem('在对话中引用', () => ctx.toast('已在输入框引用「' + book.name + '」'), false, close), h('div', 'ap-menu-sep', { role: 'separator' }), menuItem('删除世界书…', () => deleteBook(ctx, st, book.id), true, close)], 'dsh-wbd-more');
    function rename() { const rin = h('input', 'fork-inline-input', { value: book.name, maxlength: 120, style: { width: '100%' } }); const m = ctx.modal({ title: '重命名世界书文件', size: 'sm', body(el) { el.append(rin); setTimeout(() => rin.focus(), 20); }, footer(f) { f.append(h('button', 'dsh-tavern-btn', { onclick: () => m.close() }, '取消'), h('button', 'dsh-tavern-btn primary', { onclick: () => { const v = rin.value.trim(); if (v) { book.name = v; ctx.data.worldbooks.find((x) => x.id === book.id).name = v; saveFlash(ctx, st); } m.close(); ctx.rerender(); } }, '完成')); } }); }
    const head = h('header', 'dsh-wbd-head', null, h('div', 'dsh-card-title-row', null, iconBtn('back', '返回世界书库', () => { st.view = 'list'; ctx.rerender(); }, 'dsh-card-back'),
      h('h2', 'dsh-card-name', null, h('span', 'dsh-card-name-text', { title: book.name }, book.name), iconBtn('edit', '改名', rename, 'dsh-card-rename')),
      h('span', 'ap-save-state dsh-wbd-save', { role: 'status', hidden: st.saved ? null : true }, '已保存'), more));
    root.append(h('div', 'fork-tab-scroll dsh-wbd-detail-scroll', null, h('section', 'ap-ui dsh-wbd-detail', { 'aria-label': book.name }, head, settings, cardsSec, entriesSec)));
  }

  (function(){const c=document.createElement('style');c.textContent=`
body:not(.demo-after) .dsh-wbd-detail .dsh-wbd-fields{display:flex;flex-direction:column;align-items:flex-start;gap:12px}
body:not(.demo-after) .dsh-wbd-detail .dsh-wbd-fields .fork-inline-field{display:flex;flex-direction:row;align-items:center;gap:10px;flex-wrap:wrap;width:100%}
body:not(.demo-after) .dsh-wbd-adddesc{border:1px dashed var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);border-radius:8px;height:30px;padding:0 10px;font-size:12px;cursor:pointer}
body:not(.demo-after) .dsh-wbd-bind .ap-glyph{width:16px;height:16px;display:inline-block}body:not(.demo-after) .dsh-wbd-bind{width:100%;height:34px;border:1px dashed var(--dsw-alias-border-l1)!important;border-radius:8px;background:transparent;display:flex;align-items:center;justify-content:center;color:var(--dsw-alias-label-secondary);cursor:pointer;margin-top:12px}
body:not(.demo-after) .dsh-wbd-entry-main{display:flex;align-items:baseline;gap:10px;min-width:0;flex:1}
body:not(.demo-after) .dsh-wbd-entry-prev{color:var(--dsw-alias-label-tertiary);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
body:not(.demo-after) .dsh-wbd-entry-name{white-space:nowrap;flex:none;max-width:60%;overflow:hidden;text-overflow:ellipsis}
body:not(.demo-after) .ap-item-new,body:not(.demo-after) .dsh-wbd-cards+.ap-popover-wrap{display:block;width:100%}
body:not(.demo-after) .dsh-wbd-detail .dsh-wbd-fields .fork-inline-field>.fork-inline-value{flex:1 1 auto;min-width:0}
body:not(.demo-after) .dsh-wbd-channel-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px}
body:not(.demo-after) .dsh-wbd-entry .ap-item-lamp[data-mode=constant] .ap-lamp-dot,body:not(.demo-after) .dsh-wbd-entry .ap-lamp-button[data-mode=constant] .ap-lamp-dot{background:#3b6fe8!important;border-color:#3b6fe8!important;box-shadow:0 0 0 3px rgba(59,111,232,.2)}
`;document.head.append(c);})();
  // ---------- AFTER ----------
  afterCss(`
body.demo-after .wbx{--wbx-gap:12px;font-family:var(--fork-font-ui);color:var(--fork-ink);background:var(--fork-surface);min-height:100%;padding:16px 16px 96px;box-sizing:border-box;max-width:880px;margin:0 auto}
body.demo-after .wbx *{box-sizing:border-box}
body.demo-after .wbx button,body.demo-after .wbx input,body.demo-after .wbx select,body.demo-after .wbx textarea{font:inherit;color:var(--fork-ink)}
body.demo-after .wbx-top{display:flex;align-items:center;gap:8px;margin-bottom:12px}
body.demo-after .wbx-top h2{margin:0;font-size:20px;font-weight:650;flex:1;display:flex;align-items:center;gap:8px;color:var(--fork-ink)}
body.demo-after .wbx-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:44px;min-height:44px;padding:0 14px;border-radius:14px;border:1px solid var(--fork-hairline);background:var(--fork-surface-2);color:var(--fork-ink);cursor:pointer;transition:transform .12s var(--fork-ease)}
body.demo-after .wbx-btn:active{transform:scale(.97)}
body.demo-after .wbx-btn.primary{background:var(--fork-accent);border-color:var(--fork-accent);color:var(--fork-on-accent,#fff)}
body.demo-after .wbx-btn.ghost{background:transparent;border-color:transparent}
body.demo-after .wbx-btn.danger{color:var(--fork-danger,#c0392b)}
body.demo-after .wbx-btn .ap-glyph{width:20px;height:20px}
body.demo-after .wbx-btn[aria-pressed=true]{background:var(--fork-accent-soft);border-color:var(--fork-accent)}
body.demo-after .wbx-search{position:relative;display:flex;align-items:center;flex:1;min-width:0}
body.demo-after .wbx-search .ap-glyph{position:absolute;left:14px;width:18px;height:18px;color:var(--fork-ink-3)}
body.demo-after .wbx-search input{width:100%;height:44px;padding:0 14px 0 40px;border-radius:14px;border:1px solid var(--fork-hairline);background:var(--fork-surface-2);color:var(--fork-ink);font-size:16px}
body.demo-after .wbx-chips{display:flex;gap:8px;overflow-x:auto;padding:2px 0 12px;scrollbar-width:none}
body.demo-after .wbx-chip{flex:none;min-height:36px;padding:0 14px;border-radius:18px;border:1px solid var(--fork-hairline);background:var(--fork-surface-2);color:var(--fork-ink-2);cursor:pointer;display:inline-flex;align-items:center;gap:6px}
body.demo-after .wbx-chip[aria-pressed=true]{background:var(--fork-accent-soft);border-color:var(--fork-accent);color:var(--fork-ink)}
body.demo-after .wbx-chip b{font-weight:600;color:inherit;font-variant-numeric:tabular-nums}
body.demo-after .wbx-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}

body.demo-after .wbx-card{background:var(--fork-surface-2);border:1px solid var(--fork-hairline);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:12px;color:var(--fork-ink);cursor:pointer;transition:transform .12s var(--fork-ease)}
body.demo-after .wbx-card:active{transform:scale(.99)}
body.demo-after .wbx-card[data-state=off]{opacity:.78}
body.demo-after .wbx-card-h{display:flex;gap:12px;align-items:center}
body.demo-after .wbx-cover{flex:none;width:44px;height:44px;border-radius:10px;display:grid;place-items:center;background:var(--fork-accent-soft);color:var(--fork-accent)}
body.demo-after .wbx-cover .ap-glyph{width:22px;height:22px}
body.demo-after .wbx-card[data-state=global] .wbx-cover{background:var(--fork-accent);color:var(--fork-on-accent,#fff)}
body.demo-after .wbx-title{font-size:16px;font-weight:600;line-height:1.3;display:flex;gap:6px;align-items:center;flex-wrap:wrap;color:var(--fork-ink)}
body.demo-after .wbx-sub{font-size:13px;color:var(--fork-ink-2);margin-top:2px}
body.demo-after .wbx-badge{display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:10px;font-size:12px;background:var(--fork-accent-soft);color:var(--fork-ink);font-weight:500}
body.demo-after .wbx-seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:2px;padding:3px;border-radius:12px;background:var(--fork-hover);border:1px solid var(--fork-hairline)}
body.demo-after .wbx-seg button{min-height:40px;border:0;border-radius:9px;background:transparent;color:var(--fork-ink-2);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;font-size:14px;transition:transform .12s var(--fork-ease)}
body.demo-after .wbx-row{flex-wrap:wrap}
body.demo-after .wbx-row>.wbx-seg{flex:1 1 150px;min-width:0}
body.demo-after .wbx-seg button{white-space:nowrap}
body.demo-after .wbx-seg button:active{transform:scale(.97)}
body.demo-after .wbx-seg button[aria-pressed=true]{background:var(--fork-surface);color:var(--fork-ink);box-shadow:0 1px 3px rgba(0,0,0,.18);font-weight:600}
body.demo-after .wbx-seg button .ap-glyph{width:16px;height:16px}
body.demo-after .wbx-seg button[data-k=constant][aria-pressed=true] .ap-glyph,body.demo-after .wbx-seg button[data-k=global][aria-pressed=true] .ap-glyph{color:var(--fork-accent)}
body.demo-after .wbx-fab{position:fixed;right:16px;bottom:16px;z-index:20;box-shadow:0 8px 24px rgba(0,0,0,.28);border-radius:28px;min-height:52px;padding:0 20px;font-weight:600}
body.demo-after .wbx-sticky{position:sticky;top:0;z-index:10;background:var(--fork-surface);margin:-16px -16px 12px;padding:10px 16px;border-bottom:1px solid var(--fork-hairline);display:flex;align-items:center;gap:8px}
body.demo-after .wbx-sticky h2{margin:0;font-size:18px;font-weight:650;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--fork-ink);background:transparent;border:0}
body.demo-after .wbx-saved{font-size:12px;color:var(--fork-ink-2);padding:0 8px}
body.demo-after .wbx-panel{background:var(--fork-surface-2);border:1px solid var(--fork-hairline);border-radius:14px;padding:14px;margin-bottom:12px;color:var(--fork-ink);display:flex;flex-direction:column;gap:12px}
body.demo-after .wbx-lbl{font-size:13px;color:var(--fork-ink-2);display:flex;align-items:center;gap:6px;margin-bottom:6px}
body.demo-after .wbx-row{display:flex;gap:8px;align-items:center}
body.demo-after .wbx-in{width:100%;min-height:44px;padding:10px 12px;border-radius:10px;border:1px solid var(--fork-hairline);background:var(--fork-surface);color:var(--fork-ink);font-size:16px}
body.demo-after .wbx-in:focus{outline:2px solid var(--fork-accent);outline-offset:-1px}
body.demo-after .wbx-sw{position:relative;width:52px;height:32px;border-radius:16px;border:1px solid var(--fork-hairline);background:var(--fork-hover);cursor:pointer;flex:none;padding:0;transition:background .15s}
body.demo-after .wbx-sw::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:var(--fork-surface);box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .15s var(--fork-ease)}
body.demo-after .wbx-sw[aria-checked=true]{background:var(--fork-accent);border-color:var(--fork-accent)}
body.demo-after .wbx-sw[aria-checked=true]::after{transform:translateX(20px)}
body.demo-after .wbx-entry{background:var(--fork-surface-2);border:1px solid var(--fork-hairline);border-radius:14px;overflow:hidden;color:var(--fork-ink)}
body.demo-after .wbx-entry[data-lamp=off]>.wbx-eh{opacity:.6}
body.demo-after .wbx-entry.is-drag{opacity:.4}
body.demo-after .wbx-eh{display:flex;align-items:center;gap:8px;padding:10px 10px 10px 12px;min-height:56px;cursor:pointer}
body.demo-after .wbx-dot{flex:none;width:10px;height:10px;border-radius:50%;background:var(--fork-ink-3)}
body.demo-after .wbx-entry[data-lamp=constant] .wbx-dot{background:var(--fork-accent)}
body.demo-after .wbx-entry[data-lamp=keyword] .wbx-dot{background:transparent;border:2px solid var(--fork-ink-2)}
body.demo-after .wbx-en{flex:1;min-width:0}
body.demo-after .wbx-en b{display:block;font-weight:600;font-size:15px;color:var(--fork-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
body.demo-after .wbx-en span{display:block;font-size:12px;color:var(--fork-ink-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px}
body.demo-after .wbx-eb{padding:4px 12px 14px;display:flex;flex-direction:column;gap:12px;border-top:1px solid var(--fork-hairline)}
body.demo-after .wbx-eb .wbx-seg{margin-top:10px}
body.demo-after .wbx-tags{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
body.demo-after .wbx-tag{display:inline-flex;align-items:center;gap:2px;min-height:32px;padding:0 4px 0 12px;border-radius:16px;background:var(--fork-hover);color:var(--fork-ink);font-size:14px}
body.demo-after .wbx-tag button{width:32px;height:32px;border:0;background:transparent;color:var(--fork-ink-2);display:grid;place-items:center;cursor:pointer}
body.demo-after .wbx-tag button .ap-glyph{width:14px;height:14px}
body.demo-after .wbx-tagin{min-height:32px;height:36px;border-radius:16px;border:1px dashed var(--fork-ink-3);background:transparent;padding:0 12px;width:110px;font-size:16px;color:var(--fork-ink)}
body.demo-after .wbx-grp{display:flex;align-items:center;gap:8px;margin:18px 0 8px;font-weight:600;font-size:14px;color:var(--fork-ink)}
body.demo-after .wbx-grp small{color:var(--fork-ink-2);font-weight:400}
body.demo-after .wbx-list{display:flex;flex-direction:column;gap:8px}
body.demo-after .wbx-empty{padding:32px 16px;text-align:center;color:var(--fork-ink-2)}
body.demo-after .wbx-bar{display:flex;height:12px;border-radius:6px;overflow:hidden;gap:2px;background:var(--fork-hover);margin-bottom:12px}
body.demo-after .wbx-seg.c0,body.demo-after .wbx-bar .c0{background:var(--fork-accent)}
body.demo-after .wbx-bar .c1{background:color-mix(in srgb,var(--fork-accent) 70%,var(--fork-ink-3))}
body.demo-after .wbx-bar .c2{background:color-mix(in srgb,var(--fork-accent) 50%,var(--fork-ink-3))}
body.demo-after .wbx-bar .c3{background:color-mix(in srgb,var(--fork-accent) 35%,var(--fork-ink-3))}
body.demo-after .wbx-bar .c4{background:var(--fork-ink-3)}
body.demo-after .wbx-bar .c5{background:color-mix(in srgb,var(--fork-ink-3) 60%,var(--fork-surface))}
body.demo-after .wbx-lcols{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}

body.demo-after .wbx-lrow{display:flex;align-items:center;gap:6px;padding:8px 8px 8px 12px;border-radius:10px;background:var(--fork-surface);border:1px solid var(--fork-hairline);color:var(--fork-ink);min-height:56px}
body.demo-after .wbx-lrow .wbx-en{flex:1 1 0;min-width:0}body.demo-after .wbx.is-narrow .wbx-lrow .wbx-en{flex:1 1 100%}body.demo-after .wbx-lrow{flex-wrap:wrap}body.demo-after .wbx-lrow .wbx-ibtn:nth-of-type(1){margin-left:auto}
body.demo-after .wbx-ibtn{width:44px;height:44px;flex:none;border:0;border-radius:10px;background:transparent;color:var(--fork-ink-2);display:grid;place-items:center;cursor:pointer}
body.demo-after .wbx-ibtn:disabled{opacity:.3}
body.demo-after .wbx-ibtn:active{transform:scale(.95)}
body.demo-after .wbx-ibtn .ap-glyph{width:20px;height:20px}
body.demo-after .wbx .ap-glyph svg{width:100%;height:100%}
body.demo-after .wbx .ap-popover{background:var(--fork-surface);color:var(--fork-ink);border:1px solid var(--fork-hairline);min-width:160px}
body.demo-after .wbx .ap-popover .ap-menu-item{min-height:44px;color:var(--fork-ink);background:transparent}
body.demo-after .wbx .ap-popover .ap-menu-item.is-danger{color:var(--fork-danger,#c0392b)}
`);

  function seg(opts, value, onPick, ariaLabel) {
    return h('div', 'wbx-seg', { role: 'group', 'aria-label': ariaLabel }, opts.map(([k, label, icon]) => h('button', null, { type: 'button', 'data-k': k, 'aria-pressed': value === k, onclick: (e) => { e.stopPropagation(); onPick(k); } }, icon ? ico(icon) : null, label)));
  }
  const wbxSearch = (ph, value, fn) => h('label', 'wbx-search', null, ico('search'), h('input', null, { type: 'search', placeholder: ph, 'aria-label': ph, value, oninput: (e) => fn(e.target.value) }));
  const wbxBtn = (icon, label, fn, cls) => h('button', 'wbx-btn ' + (cls || ''), { type: 'button', 'aria-label': label, title: label, onclick: fn }, icon ? ico(icon) : null);

  function afterList(root, ctx, st) {
    const { rows, shown } = rowsOf(ctx, st);
    const cnt = (s) => rows.filter((r) => r.state === s).length;
    const fl = st.listFilter || 'all';
    const vis = shown.filter((r) => fl === 'all' || r.state === fl);
    const nLay = layoutItems(ctx, st).length;
    root.append(h('div', 'wbx', null,
      h('div', 'wbx-top', null, h('h2', null, null, '世界书库', helpTip('世界书如何召回', recallBody())), wbxBtn('layers', '常驻排布（' + nLay + ' 条）', () => { st.view = 'layout'; ctx.rerender(); }, 'ghost'),
        popover(wbxBtn('sort', '排序', () => {}, 'ghost'), (close) => [...SORTS.map(([v, t]) => menuItem((v === st.sort ? '✓ ' : '') + '按' + t, () => { if (v === st.sort) st.reversed = !st.reversed; else { st.sort = v; st.reversed = false; } ctx.rerender(); }, false, close)), menuItem('倒序：' + (st.reversed ? '开' : '关'), () => { st.reversed = !st.reversed; ctx.rerender(); }, false, close)])),
      h('div', 'wbx-top', null, wbxSearch('搜索世界书或人物卡', st.query, (v) => { st.query = v; keepFocus(root, ctx); })),
      h('div', 'wbx-chips', { role: 'group', 'aria-label': '按状态筛选' }, [['all', '全部', rows.length], ['global', '全局', cnt('global')], ['card', '本卡', cnt('card')], ['off', '关闭', cnt('off')]].map(([k, t, n]) => h('button', 'wbx-chip', { type: 'button', 'aria-pressed': fl === k, onclick: () => { st.listFilter = k; ctx.rerender(); } }, t, h('b', null, null, n)))),
      vis.length ? h('div', 'wbx-grid', null, vis.map((r) => h('article', 'wbx-card', { 'data-state': r.state, onclick: (e) => { if (!e.target.closest('button')) openBook(ctx, st, r.id); } },
        h('div', 'wbx-card-h', null, h('span', 'wbx-cover', null, ico(r.state === 'global' ? 'globe' : 'book')),
          h('div', null, { style: { flex: 1, minWidth: 0 } }, h('div', 'wbx-title', null, r.name, r.primary ? h('span', 'wbx-badge', null, '主书') : null),
            h('div', 'wbx-sub', null, (r.enabledCount === r.entryCount ? r.entryCount + ' 条' : r.enabledCount + ' / ' + r.entryCount + ' 条') + (r.cards.length ? ' · ' + r.cards.join('、') : ''))),
          popover(wbxBtn('more', r.name + ' 操作', () => {}, 'ghost'), rowMenu(ctx, st, r))),
        seg([['global', '全局', 'globe'], ['card', '本卡', 'card'], ['off', '关闭', 'close']], r.state, (k) => { if (k !== r.state) setBookState(ctx, r.id, k); }, r.name + ' 使用状态')))) : h('div', 'wbx-empty', null, rows.length ? '没有匹配的世界书' : '还没有世界书'),
      h('button', 'wbx-btn primary wbx-fab', { type: 'button', onclick: () => importBook(ctx, st) }, ico('plus'), '导入')));
  }

  function afterDetail(root, ctx, st, book) {
    const meta = bookMeta(ctx, book.id);
    const g = entryGroups(book, st);
    const bound = ctx.data.cards.filter((c) => c.worldbooks.includes(book.id));
    const unbound = ctx.data.cards.filter((c) => !c.worldbooks.includes(book.id));
    const counts = { all: book.entries.length, constant: book.entries.filter((e) => lampOf(e) === 'constant').length, keyword: book.entries.filter((e) => lampOf(e) === 'keyword').length, off: book.entries.filter((e) => lampOf(e) === 'off').length };
    const reorderOn = st.esort === 'prompt' && !st.eq.trim() && st.filter === 'all';
    const rename = () => { const rin = h('input', 'wbx-in', { value: book.name }); const m = ctx.modal({ title: '重命名', size: 'sm', body(el) { el.append(rin); setTimeout(() => rin.focus(), 20); }, footer(f) { f.append(h('button', 'dsh-tavern-btn', { onclick: () => m.close() }, '取消'), h('button', 'dsh-tavern-btn primary', { onclick: () => { const v = rin.value.trim(); if (v) { book.name = v; ctx.data.worldbooks.find((x) => x.id === book.id).name = v; saveFlash(ctx, st); } m.close(); ctx.rerender(); } }, '完成')); } }); };
    const entryCard = (gk, it, ids) => {
      const e = it.e, open = st.open.has(e.id), at = ids.indexOf(e.id);
      const card = h('div', 'wbx-entry', { 'data-lamp': lampOf(e), 'data-entry': e.id, draggable: reorderOn && ids.length > 1 ? 'true' : null,
        ondragstart: (ev) => { ev.dataTransfer.setData('text/plain', e.id); card.classList.add('is-drag'); }, ondragend: () => card.classList.remove('is-drag'), ondragover: (ev) => { if (reorderOn) ev.preventDefault(); },
        ondrop: (ev) => { ev.preventDefault(); const id = ev.dataTransfer.getData('text/plain'); if (id && id !== e.id && ids.includes(id)) reorder(ctx, st, book, gk, id, e.id); } },
        h('div', 'wbx-eh', { onclick: (ev) => { if (ev.target.closest('button')) return; open ? st.open.delete(e.id) : st.open.add(e.id); ctx.rerender(); } },
          h('span', 'wbx-dot'), h('div', 'wbx-en', null, h('b', null, null, e.comment || '未命名条目'), h('span', null, null, (e.constant ? CH[effChannel(e, book)] + (e.dynamic ? ' · 动态' : '') : e.primaryKeys.length ? e.primaryKeys.join('、') : '无触发词') + ' · ' + tokens(e) + ' tokens')),
          reorderOn && ids.length > 1 ? [h('button', 'wbx-ibtn', { type: 'button', 'aria-label': '上移', disabled: at === 0 || null, onclick: () => reorder(ctx, st, book, gk, e.id, ids[at - 1]) }, ico('up')), h('button', 'wbx-ibtn', { type: 'button', 'aria-label': '下移', disabled: at === ids.length - 1 || null, onclick: () => reorder(ctx, st, book, gk, e.id, ids[at + 2] || null) }, ico('down'))] : null,
          h('span', 'wbx-ibtn', { 'aria-hidden': 'true', style: { transform: open ? 'rotate(180deg)' : '' } }, ico('chev'))),
        open ? h('div', 'wbx-eb', null,
          seg([['constant', '常驻', 'pin'], ['keyword', '触发', 'search'], ['off', '禁用', 'close']], lampOf(e), (k) => { Object.assign(e, lampPatch(k)); saveFlash(ctx, st); ctx.rerender(); }, '条目状态'),
          h('div', null, null, h('div', 'wbx-lbl', null, '标题'), h('input', 'wbx-in', { value: e.comment, onchange: (ev) => { e.comment = ev.target.value; saveFlash(ctx, st); ctx.rerender(); } })),
          e.constant ? h('div', null, null, h('div', 'wbx-lbl', null, '注入位置', e.dynamic ? helpTip('注入位置', '内容含变量、模板或随机，每轮会变化，仅支持注入尾部。') : null),
            e.dynamic ? h('div', 'wbx-sub', null, '尾部（动态条目锁定）') : seg([['inherit', '跟随全书'], ['prefix', '头部'], ['tail', '尾部']], e.channel, (k) => { e.channel = k; saveFlash(ctx, st); ctx.rerender(); }, '注入位置')) : null,
          !e.constant ? h('div', null, null, h('div', 'wbx-lbl', null, '触发词', helpTip('触发词', '在本轮输入和近期对话中匹配，默认忽略大小写。可以写 /正则/，也可在触发规则中开启整词匹配。')), wbxTags(e.primaryKeys, (v) => { e.primaryKeys = v; saveFlash(ctx, st); ctx.rerender(); }, '触发词')) : null,
          !e.constant ? h('div', null, null, h('div', 'wbx-lbl', null, '二级触发词'), wbxTags(e.secondaryKeys, (v) => { e.secondaryKeys = v; saveFlash(ctx, st); ctx.rerender(); }, '二级触发词')) : null,
          h('div', null, null, h('div', 'wbx-lbl', null, '内容'), h('textarea', 'wbx-in', { rows: 6, onchange: (ev) => { e.content = ev.target.value; saveFlash(ctx, st); ctx.rerender(); } }, e.content)),
          h('div', 'wbx-row', null, h('button', 'wbx-btn danger', { type: 'button', onclick: () => delEntry(ctx, st, book, e) }, ico('trash'), '删除条目'))) : null);
      return card;
    };
    function wbxTags(list, onChange, label) {
      const add = () => { const v = inp.value.split(/[,，]/).map((s) => s.trim()).filter(Boolean); if (v.length) onChange([...new Set([...list, ...v])]); };
      const inp = h('input', 'wbx-tagin', { placeholder: '＋ 添加', 'aria-label': '添加' + label, onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }, onblur: add });
      return h('div', 'wbx-tags', null, list.map((w) => h('span', 'wbx-tag', null, w, h('button', null, { type: 'button', 'aria-label': '删除 ' + w, onclick: () => onChange(list.filter((x) => x !== w)) }, ico('close')))), inp);
    }
    const groupsEl = GROUPS.filter((gr) => g[gr.key].length).map((gr) => {
      const ids = g[gr.key].map((x) => x.e.id);
      return [h('div', 'wbx-grp', null, gr.title, h('small', null, null, g[gr.key].length), helpTip(gr.title, gr.help)), h('div', 'wbx-list', null, g[gr.key].map((it) => entryCard(gr.key, it, ids)))];
    });
    const sw = (checked, fn, label) => h('button', 'wbx-sw', { type: 'button', role: 'switch', 'aria-checked': checked, 'aria-label': label, onclick: fn });
    root.append(h('div', 'wbx', null,
      h('div', 'wbx-sticky', null, wbxBtn('back', '返回世界书库', () => { st.view = 'list'; ctx.rerender(); }, 'ghost'), h('h2', null, null, book.name), h('span', 'wbx-saved', { role: 'status', hidden: st.saved ? null : true }, '已保存'),
        wbxBtn('edit', '改名', rename, 'ghost'),
        popover(wbxBtn('more', '更多操作', () => {}, 'ghost'), (close) => [menuItem('导出', () => exportBook(ctx, book), false, close), menuItem('在对话中引用', () => ctx.toast('已在输入框引用「' + book.name + '」'), false, close), h('div', 'ap-menu-sep', { role: 'separator' }), menuItem('删除世界书…', () => deleteBook(ctx, st, book.id), true, close)])),
      h('section', 'wbx-panel', null,
        h('div', 'wbx-row', null, ico('globe'), h('b', null, { style: { flex: 1, color: 'var(--fork-ink)' } }, '全局生效', helpTip('全局生效', '所有人物卡都使用这本书。新对话直接生效；已有对话要重新载入人物卡和世界书，这会覆盖对话里对世界书的修改。')), sw(meta.global, () => { meta.global = !meta.global; ctx.toast(meta.global ? '已设为全局生效' : '已取消全局生效'); ctx.rerender(); }, '全局生效')),
        h('div', null, null, h('div', 'wbx-lbl', null, '整本注入位置', helpTip('整本注入位置', '设置本书常驻条目的全局默认注入位置（选「跟随全书」的常驻条目会自动跟随；单独覆盖过的条目保留自身设置）。')),
          h('div', 'wbx-row', null, h('div', null, { style: { flex: 1 } }, seg([['prefix', '头部'], ['tail', '尾部']], book.channel, (k) => { book.channel = k; saveFlash(ctx, st); ctx.rerender(); }, '整本注入位置')),
            h('button', 'wbx-btn', { type: 'button', onclick: () => openBatch(ctx, st, book) }, ico('layers'), '批量调整'))),
        h('div', null, null, h('div', 'wbx-lbl', null, '说明'), h('textarea', 'wbx-in', { rows: 2, onchange: (e) => { book.description = e.target.value; saveFlash(ctx, st); } }, book.description || ''))),
      h('section', 'wbx-panel', null, h('div', 'wbx-lbl', null, '人物卡', h('span', 'wbx-badge', null, bound.length), helpTip('人物卡', '绑定了这本书的人物卡。一张卡绑多本书时，书里设定互相矛盾，AI 可能会混淆。')),
        h('div', 'wbx-tags', null, bound.map((c) => h('span', 'wbx-tag', null, h('span', null, { style: { cursor: 'pointer' }, onclick: () => ctx.openTab('cards', { cardId: c.id }) }, c.name), h('button', null, { type: 'button', 'aria-label': '解绑「' + c.name + '」', onclick: () => { c.worldbooks = c.worldbooks.filter((x) => x !== book.id); ctx.rerender(); } }, ico('close')))),
          popover(h('button', 'wbx-chip', { type: 'button' }, ico('plus'), '绑定人物卡'), (close) => unbound.length ? unbound.map((c) => menuItem(c.name, () => { c.worldbooks.push(book.id); ctx.rerender(); }, false, close)) : [h('p', 'wbx-empty', null, '没有可绑定的人物卡')]))),
      h('div', 'wbx-top', null, wbxSearch('搜索标题、内容或触发词', st.eq, (v) => { st.eq = v; keepFocus(root, ctx); }),
        popover(wbxBtn('sort', '排序：' + ESORTS.find((s) => s[0] === st.esort)[1], () => {}, 'ghost'), (close) => [...ESORTS.map(([v, t]) => menuItem((v === st.esort ? '✓ ' : '') + t, () => { st.esort = v; st.ereversed = false; ctx.rerender(); }, false, close)), menuItem('倒序：' + (st.ereversed ? '开' : '关'), () => { st.ereversed = !st.ereversed; ctx.rerender(); }, false, close)])),
      h('div', 'wbx-chips', { role: 'group', 'aria-label': '筛选条目' }, [['all', '全部'], ['constant', '常驻'], ['keyword', '非常驻'], ['off', '禁用']].map(([k, t]) => h('button', 'wbx-chip', { type: 'button', 'aria-pressed': st.filter === k, onclick: () => { st.filter = k; ctx.rerender(); } }, t, h('b', null, null, counts[k])))),
      reorderOn ? h('div', 'wbx-sub', { style: { marginBottom: '8px' } }, '拖动或点 ↑↓ 调整注入顺序') : null,
      groupsEl.length ? groupsEl : h('div', 'wbx-empty', null, book.entries.length ? '没有匹配的条目' : '还没有条目'),
      h('button', 'wbx-btn primary wbx-fab', { type: 'button', onclick: () => newEntry(ctx, st, book) }, ico('plus'), '新增条目')));
  }

  function afterLayout(root, ctx, st) {
    // reuse the before page logic but with after markup
    const items = layoutItems(ctx, st);
    const cols = { prefix: items.filter((x) => x.ch === 'prefix'), tail: items.filter((x) => x.ch === 'tail') };
    const move = (x, ch) => { if (x.e.dynamic && ch === 'prefix') return ctx.toast('动态条目不可移入注入头部'); x.e.channel = ch; ctx.toast(ch === 'prefix' ? '已移入注入头部（下一轮触发一次缓存重建）' : '已移至注入尾部'); ctx.rerender(); };
    const nudge = (x, list, dir) => { const i = list.indexOf(x), o = list[i + dir]; if (!o) return; if (o.b === x.b) { const a = x.b.entries, ia = a.indexOf(x.e), ib = a.indexOf(o.e); a[ia] = o.e; a[ib] = x.e; } else { const t = x.e.order; x.e.order = o.e.order; o.e.order = t; } ctx.rerender(); };
    const sortKey = (list) => list.slice().sort((a, b) => st.books.indexOf(a.b) - st.books.indexOf(b.b) || a.b.entries.indexOf(a.e) - b.b.entries.indexOf(b.e));
    const col = (key, list0) => {
      const list = sortKey(list0), sum = list.reduce((a, x) => a + tokens(x.e), 0);
      return h('section', null, null, h('div', 'wbx-grp', null, key === 'prefix' ? '注入头部' : '注入尾部', h('small', null, null, list.length + ' 条 · ' + fmtTok(sum))),
        h('div', 'wbx-list', null, list.length ? list.map((x, i) => h('div', 'wbx-lrow', null, h('div', 'wbx-en', null, h('b', null, null, x.e.comment), h('span', null, null, x.b.name + ' · ' + tokens(x.e) + ' tokens' + (x.e.dynamic ? ' · 动态锁尾' : ''))),
          h('button', 'wbx-ibtn', { type: 'button', 'aria-label': '前移', disabled: i === 0 || null, onclick: () => nudge(x, list, -1) }, ico('up')), h('button', 'wbx-ibtn', { type: 'button', 'aria-label': '后移', disabled: i === list.length - 1 || null, onclick: () => nudge(x, list, 1) }, ico('down')),
          h('button', 'wbx-ibtn', { type: 'button', 'aria-label': key === 'prefix' ? '移至尾部' : '移入头部', disabled: (x.e.dynamic && key === 'tail') || null, onclick: () => move(x, key === 'prefix' ? 'tail' : 'prefix') }, ico('swap')),
          h('button', 'wbx-ibtn', { type: 'button', 'aria-label': '去原书编辑', onclick: () => openBook(ctx, st, x.b.id, x.e.id) }, ico('edit')))) : h('div', 'wbx-empty', null, '空')));
    };
    const wbxEl = h('div', 'wbx', null, h('div', 'wbx-sticky', null, wbxBtn('back', '返回世界书库', () => { st.view = 'list'; ctx.rerender(); }, 'ghost'), h('h2', null, null, '常驻排布')),
      items.length ? [h('div', 'wbx-bar', { role: 'img', 'aria-label': '常驻条目占比' }, items.map((x, i) => h('i', 'wbx-seg c' + (i % 6), { title: x.e.comment, style: { flexGrow: tokens(x.e), background: '' } }))), h('div', 'wbx-lcols', null, col('prefix', cols.prefix), col('tail', cols.tail))] : h('div', 'wbx-empty', null, '当前生效的世界书里没有常驻条目。'));
    root.append(wbxEl);
    const fitN = () => wbxEl.classList.toggle('is-narrow', wbxEl.clientWidth > 0 && wbxEl.clientWidth < 600);
    fitN(); if (window.ResizeObserver) new ResizeObserver(fitN).observe(wbxEl);
  }

  DemoTabs.css(`
.dsh-wbb-board{display:grid!important;grid-template-columns:1fr 1fr;gap:16px;align-items:start}
.dsh-wbb-modal.is-narrow .dsh-wbb-board{grid-template-columns:1fr}
.dsh-wbb-modal.is-narrow .dsh-wbb-row{flex-wrap:wrap;row-gap:4px}
.dsh-wbb-modal.is-narrow .dsh-wbb-main{flex:1 1 140px}
.dsh-wbb-modal.is-narrow .dsh-wbb-nudges{margin-left:24px;flex-wrap:wrap}
.dsh-wbb-shuttle-btn{white-space:nowrap}
.dsh-wbb-nudges{gap:6px!important}
.dsh-wbb-modal .dsh-wbb-nudges .dsh-wbb-shuttle-btn{width:auto;min-height:26px;padding:2px 8px;gap:4px;display:inline-flex;align-items:center;flex:none}
.dsh-wbb-modal .dsh-wbb-nudges .dsh-wbb-nudge{flex:none}
body.demo-after .dsh-wbb-modal.is-narrow .dsh-wbb-row{flex-wrap:wrap!important;row-gap:2px;padding-bottom:6px}
body.demo-after .dsh-wbb-modal.is-narrow .dsh-wbb-main{flex:1 1 100%!important}
body.demo-after .dsh-wbb-modal.is-narrow .dsh-wbb-grip{display:none}
body.demo-after .dsh-wbb-modal.is-narrow .dsh-wbb-nudges{margin-left:0;width:100%;justify-content:space-between}
@media(max-width:700px){.dsh-wbb-board{grid-template-columns:1fr}}
.dsh-wbb-col{min-width:0;display:flex;flex-direction:column;gap:6px;padding:8px 0}
.dsh-wbb-col-title-row{display:flex;justify-content:space-between;gap:8px;align-items:baseline}
.dsh-wbb-col-sub{font-size:12px;color:var(--fork-ink-3)}
.dsh-wbb-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.dsh-wbb-row{display:flex;align-items:center;gap:8px;min-height:40px;padding:4px 6px;border-radius:8px}
.dsh-wbb-row:hover{background:var(--fork-hover)}
.dsh-wbb-main{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;text-align:left}
.dsh-wbb-meta{font-size:12px;color:var(--fork-ink-3)}
.dsh-wbb-nudges{display:flex;gap:2px;align-items:center}
.dsh-wbb-nudges button{min-height:0;display:inline-flex;align-items:center;gap:3px}
.dsh-wbb-nudges .ap-glyph{width:16px;height:16px;display:inline-flex}
.dsh-wbb-grip{color:var(--fork-ink-3);display:inline-flex}.dsh-wbb-grip .ap-glyph{width:16px;height:16px}
.dsh-wbb-empty{list-style:none;padding:14px;border:1px dashed var(--fork-hairline);border-radius:8px;color:var(--fork-ink-3);font-size:12px}
.dsh-wbb-summary,.dsh-wbb-foot-note{margin:8px 0;font-size:12px;color:var(--fork-ink-3)}
.dsh-wbb-modal>.ap-ui{padding:8px 12px 24px;max-width:1100px;margin:0 auto}
.dsh-wbd-entry-row .ap-item-lamp{width:auto;display:inline-flex}
.dsh-wbd-entry-row .ap-lamp-anchor{display:inline-flex}
.ap-ui button.ap-lamp-button{min-height:0;width:24px;height:24px;padding:0;border:0;background:transparent;display:inline-grid;place-items:center}
.dsh-wbd-fields{grid-template-columns:1fr!important}
.demo-sw{position:relative;width:40px;height:24px;border-radius:12px;border:0;background:var(--fork-hover);padding:0;flex:none;cursor:pointer;min-height:0!important}
.demo-sw::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:var(--fork-surface);box-shadow:0 1px 2px rgba(0,0,0,.35);transition:transform .15s}
.demo-sw[aria-checked=true]{background:var(--fork-accent)}.demo-sw[aria-checked=true]::after{transform:translateX(16px)}
.ap-switch-main{display:flex;align-items:center;gap:10px;justify-content:space-between;flex-direction:row-reverse;width:100%;padding:6px 0}
.ap-switch-name{display:inline-flex;align-items:center;gap:6px}
.wbx .ap-glyph{display:inline-flex;flex:none;width:20px;height:20px}
.wbx .wbx-ibtn .ap-glyph,.wbx .wbx-btn .ap-glyph{width:20px;height:20px}
button.fork-help-tip-face{min-height:0!important;height:20px;min-width:20px;padding:0 6px;border-radius:10px;font-size:12px;line-height:1}
.ap-state-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:currentColor;opacity:.7}
.ap-state-dot:empty{flex:none}
.wbx-bar{display:flex;gap:2px}.wbx-bar>i{display:block;min-width:4px;height:100%}
.dsh-wbb-summary .wbx-bar{display:flex;height:10px;border-radius:5px;overflow:hidden;gap:2px;margin:8px 0}
.dsh-wbb-summary .wbx-seg{display:block;min-width:4px;background:var(--fork-accent)}
.dsh-wbb-summary .wbx-seg.c1{opacity:.8}.dsh-wbb-summary .wbx-seg.c2{opacity:.65}.dsh-wbb-summary .wbx-seg.c3{opacity:.5}.dsh-wbb-summary .wbx-seg.c4{opacity:.38}.dsh-wbb-summary .wbx-seg.c5{opacity:.28}
.dsh-wbd-entry.is-drag{opacity:.4}
.ap-empty{padding:16px;color:var(--fork-ink-2);text-align:center}
.wbx-bar>i.wbx-seg{display:block;min-width:4px}
body.demo-after .demo-tabroot .demo-sw::after{left:3px;top:3px;width:18px;height:18px;transform:none}
body.demo-after .demo-tabroot .demo-sw[aria-checked=true]::after{transform:translateX(16px)}
body:not(.demo-after) .demo-tabroot .dsh-tavern-wblib-row{flex-wrap:wrap;row-gap:2px}
body:not(.demo-after) .demo-tabroot .dsh-tavern-wblib-row>.ap-pack-title{flex:1 1 120px;min-width:0;flex-wrap:wrap}
body.demo-after .wbx-btn{white-space:nowrap}
body.demo-after .wbx-grid{grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr))!important}
`);

  DemoTabs.register({
    id: 'worldbooks', title: '世界书库',
    render(root, ctx) {
      root.textContent = '';
      const st = store(ctx), after = ctx.isAfter();
      if (st.view === 'detail') { const b = st.books.find((x) => x.id === st.openId); if (b) return after ? afterDetail(root, ctx, st, b) : beforeDetail(root, ctx, st, b); st.view = 'list'; }
      if (st.view === 'layout') return after ? afterLayout(root, ctx, st) : layoutPage(root, ctx, st);
      return after ? afterList(root, ctx, st) : beforeList(root, ctx, st);
    }
  });
})();
