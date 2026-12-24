// global-settings modal (全局设置). Needs modals.js (DemoKit) and skins-data.js loaded first.
(function () {
  const D = window.DemoTabs, h = D.h, K = window.DemoKit;
  if (!K) { console.error('settings.js needs modals.js first'); return; }
  const { ico, sw, sel, seg, inp, btn, help, row, menu } = K;

  const NAV = [
    ['appearance', '外观', 'M8 2a6 6 0 1 0 0 12c1 0 1.5-.8 1.2-1.6-.3-.9.2-1.6 1.1-1.6H12a2 2 0 0 0 2-2A6 6 0 0 0 8 2zM5 7.5h.01M8 5.5h.01M11 7.5h.01'],
    ['dsh-tavern', 'DSH Tavern', 'M2.75 4.5h7.5v8a1.25 1.25 0 0 1-1.25 1.25h-5A1.25 1.25 0 0 1 2.75 12.5zM10.25 6.5h1.25a1.5 1.5 0 0 1 1.5 1.5v1a1.5 1.5 0 0 1-1.5 1.5h-1.25'],
    ['dsh-tavern-image', '配图', 'M8.33 3H3.67a1.33 1.33 0 0 0-1.34 1.33v8a1.33 1.33 0 0 0 1.34 1.34h8a1.33 1.33 0 0 0 1.33-1.34V8M2.33 11.2l3-3a.8.8 0 0 1 1.14 0l2.06 2.06 1.34-1.33a.8.8 0 0 1 1.13 0l2 2'],
    ['tts', '语音后端', 'M2.5 6.5v3M5.25 4.5v7M8 2.5v11M10.75 5v6M13.5 6.5v3'],
    ['dsh-local-voice', '本地模型', 'M5 4h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM6.5 1.75V4M9.5 1.75V4M6.5 12v2.25M9.5 12v2.25M1.75 6.5H4M1.75 9.5H4M12 6.5h2.25M12 9.5h2.25'],
    ['dsh-tavern-plugins', '酒馆插件', 'M3.1 4.4h2.75a1.6 1.6 0 1 1 3.2 0h2.8v2.8a1.6 1.6 0 1 1 0 3.2v2.75h-2.8a1.6 1.6 0 1 0-3.2 0H3.1v-2.75a1.6 1.6 0 1 0 0-3.2z'],
    ['builtin', '内置插件', 'M2.5 5.5L8 2.5l5.5 3V11L8 14 2.5 11zM2.5 5.5L8 8.5l5.5-3M8 8.5V14'],
    ['pocket', '手机访问', 'M5 1.75h6a1 1 0 0 1 1 1v10.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V2.75a1 1 0 0 1 1-1zM7 12.25h2'],
    ['profile-bridge', '酒馆启动器', 'M8 1.75v5.5M4.6 3.75a5.25 5.25 0 1 0 6.8 0'],
    ['template', '提示词模板调试', 'M5.5 4L2 8l3.5 4M10.5 4L14 8l-3.5 4M9 3L7 13'],
    ['general', '通用', 'M3 4.5h10M3 8h10M3 11.5h10M6 3v3M10 6.5v3M7 10v3'],
    ['dsh-tavern-about', '关于', 'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zM8 7.2v3.6M8 5.1h.01'],
  ];

  const MODELS = [['', '跟随'], ['ds-v4', 'DeepSeek · deepseek-v4'], ['claude-s', 'Anthropic · claude-sonnet'], ['gemini', 'Google · gemini-pro'], ['gpt', 'OpenAI · gpt-5']];
  const EFFORT = [['', '模型默认'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['max', 'Max']];
  const MODS = [
    { id: 'dice', name: 'AI检定', sum: '在剧情需要判定时掷骰子,展示实际结果。', fields: [{ k: 'sound', t: 'sw', l: '骰子音效', d: true }] },
    { id: 'phone', name: '手机', sum: '将剧情中的通话与消息呈现在手机界面中。', fields: [{ k: 'clockText', t: 'text', l: '状态栏文字', d: '09:41' }, { k: 'statusBar', t: 'sw', l: '显示状态栏', d: true }, { k: 'battery', t: 'num', l: '装饰电量', d: 80, min: 5, max: 100, u: '%' }, { k: 'cutout', t: 'seg', l: '顶部样式', d: 'island', o: [['island', '灵动岛'], ['notch', '刘海'], ['none', '无开孔']] }, { k: 'accentColor', t: 'color', l: '强调色', d: '#6f8fd8' }, { k: 'surfaceColor', t: 'color', l: '界面底色', d: '#f4f2ec' }, { k: 'sound', t: 'menu', l: '提示音', d: 'drop', o: [['drop', 'drop'], ['chime', 'chime'], ['pop', 'pop']] }] },
    { id: 'redaction', name: '数据删除', sum: '导演把正文里的机密词涂黑或换成乱码,玩家点三下揭开。', fields: [{ k: 'kind', t: 'seg', l: '默认样式', d: 'bar', o: [['bar', '黑条'], ['glitch', '乱码']] }, { k: 'guidance', t: 'text', l: '遮挡指引', d: '', ph: '异常的真名、伤亡人数、机构内部代号', hp: '写给导演看:这张卡里哪些内容该遮' }] },
    { id: 'textcard', name: '文字演出', sum: '用文字卡呈现剧情中的重要提示与报幕。', fields: [{ k: 'intensity', t: 'seg', l: '强度', d: 'standard', o: [['restrained', '克制'], ['standard', '标准'], ['intense', '浓烈']] }] },
    { id: 'timer', name: '计时器', sum: '为剧情与辩论演出提供可暂停、继续的倒计时。', fields: [{ k: 'defaultSeconds', t: 'num', l: '默认秒数', d: 60, min: 1, max: 86400, u: '秒' }, { k: 'defaultMode', t: 'seg', l: '默认模式', d: 'story', o: [['story', '剧情'], ['reply', '回复']] }] },
  ];
  const HEADER_ALL = [['header:export', '导出'], ['dsh-tavern:status', '酒馆状态'], ['trajectory', '轨迹'], ['dsh-tavern:full-context', '完整上下文'], ['dsh-tavern:gallery', '画廊'], ['dsh-tavern:polish', '精修'], ['dsh-tavern:phone', '手机']];
  const FONTS = [['', '系统字体'], ['"Noto Serif SC",serif', 'Noto Serif SC'], ['"Resource Han Rounded SC","PingFang SC",sans-serif', '资源圆体'], ['ui-monospace,monospace', '等宽']];
  const WALLS = [['', '无'], ['linear-gradient(160deg,#faf9f5,#f5f0e8)', '暖纸'], ['radial-gradient(ellipse at top right,rgba(204,120,92,.35),transparent 65%),linear-gradient(160deg,#2a2622,#181715)', '炉火夜'], ['assets/story-loading/rain.webp', '雨'], ['assets/story-loading/lake.webp', '湖'], ['assets/story-loading/fire.webp', '火'], ['assets/story-loading/snow.webp', '雪']];

  function ST(ctx) {
    const s = ctx.state;
    if (!s.settings) s.settings = { sec: 'dsh-tavern', vals: { reasoningStreamOnly: true, retryOnFailure: true, autoOpenStatusPanel: true, candidateAutoGenerate: true, candidatePickMode: 'fill', candidateDismissMode: 'after-send', disableEnterSend: window.innerWidth < 768, recentReplyFirst: false, cmode: 'manual', crounds: 20, cpercent: 80, cretain: 10, minChars: 50, storyToolHistoryMode: 'story', hdisplay: 'icon-text', sqlite: true, statusBar: 'sidebar', playerName: '', locale: 'zh-CN', safe: 'auto', profiles: [{ id: 'm1', name: '模型方案 1' }], port: 3000, ttsEngine: 'edge', imgOn: true, imgProvider: 'comfy', phoneToken: true }, header: ['header:export', 'dsh-tavern:status', 'trajectory', 'dsh-tavern:gallery'], skin: 'tavern-terracotta', wall: '', font: '', css: '', modOn: { dice: true, phone: true, redaction: false, textcard: true, timer: true }, modVals: {}, mod: null, mobile: 'list', q: '', plugins: [{ id: 'gh1', name: 'mira/dsh-extra-tools', ver: 'v0.3.1', on: true, upd: 'v0.4.0' }, { id: 'gh2', name: 'orin/stage-pack', ver: 'main', on: false }] };
    return s.settings;
  }
  const V = (st, k) => st.vals[k];

  /* ---- skin application ---- */
  const applied = new Set();
  function skinFamilies() {
    const m = new Map();
    for (const t of window.DEMO_SKINS) { const f = t.schemeFamily || t.id.replace(/-dark$/, ''); if (!m.has(f)) m.set(f, {}); m.get(f)[t.colorScheme] = t; }
    return m;
  }
  const PAPER = { light: { '--dsw-alias-brand-primary': '#8b6f47', '--dsw-alias-bg-base': '#f3ecdc', '--dsw-alias-bg-layer-1': '#ece3cf', '--dsw-alias-bg-layer-2': '#f8f2e4', '--dsw-alias-bg-layer-3': '#fbf7ec', '--dsw-alias-label-primary': '#2b241a', '--dsw-alias-label-secondary': '#6b5f4b', '--dsw-alias-label-tertiary': '#8a7d66', '--dsw-alias-border-l1': '#e0d6bd', '--dsw-alias-border-l2': '#d6caa9', '--dsw-specific-sidebar-fill': '#f3ecdc', '--dsw-specific-input-major': '#fbf7ec' }, dark: { '--dsw-alias-brand-primary': '#d2b27a', '--dsw-alias-bg-base': '#221e17', '--dsw-alias-bg-layer-1': '#2b261d', '--dsw-alias-bg-layer-2': '#322c22', '--dsw-alias-bg-layer-3': '#3a3327', '--dsw-alias-label-primary': '#efe6d2', '--dsw-alias-label-secondary': '#c3b79c', '--dsw-alias-label-tertiary': '#9d927a', '--dsw-alias-border-l1': '#3d3629', '--dsw-alias-border-l2': '#4a4234', '--dsw-specific-sidebar-fill': '#221e17', '--dsw-specific-input-major': '#2b261d' } };
  function applySkin(st) {
    const root = document.documentElement, scheme = root.getAttribute('data-dsh-color-scheme') || 'light';
    applied.forEach((k) => root.style.removeProperty(k)); applied.clear();
    let tokens = null;
    if (st.skin === 'paper') tokens = PAPER[scheme];
    else if (st.skin !== 'none') { const fam = skinFamilies().get(st.skin); const t = fam && (fam[scheme] || fam.light || fam.dark); tokens = t && t.tokens; }
    if (tokens) for (const [k, v] of Object.entries(tokens)) { root.style.setProperty(k, v); applied.add(k); }
    if (tokens) { const b = tokens['--dsw-alias-brand-primary']; root.style.setProperty('--dsh-tavern-accent', b); root.style.setProperty('--dsh-tavern-accent-active', b); root.style.setProperty('--dsh-tavern-on-accent', scheme === 'dark' ? '#1a1a1a' : '#fff'); ['--dsh-tavern-accent', '--dsh-tavern-accent-active', '--dsh-tavern-on-accent'].forEach((k) => applied.add(k)); }
    const w = st.wall; document.body.style.backgroundImage = w ? (w.startsWith('assets') ? 'url("' + w + '")' : w) : ''; document.body.style.backgroundSize = 'cover';
    document.body.style.fontFamily = st.font || '';
    let s = document.getElementById('demo-skin-css'); if (!s) s = document.head.appendChild(h('style', '', { id: 'demo-skin-css' })); s.textContent = st.css || '';
  }

  /* ---- rows ---- */
  function R(ctx, st, def) {
    const k = def.k, set = (v) => { st.vals[k] = v; if (def.after) def.after(v); if (def.rerender) ctx.rerender(); else flash(); };
    const v = st.vals[k] !== undefined ? st.vals[k] : def.d;
    let c;
    if (def.t === 'sw') c = sw(v, set, def.l); else if (def.t === 'menu') c = sel(def.o, v, set, def.l); else if (def.t === 'seg') c = seg(def.o, v, set, def.l);
    else if (def.t === 'num') c = inp(v, set, { type: 'number', min: def.min, label: def.l, unit: def.u }); else if (def.t === 'text') c = inp(v, set, { label: def.l, placeholder: def.ph, max: def.max || 80 });
    else if (def.t === 'color') c = h('input', 'dm-color', { type: 'color', value: v, 'aria-label': def.l, onchange: (e) => set(e.target.value) });
    else if (def.t === 'btn') c = btn(def.bl, () => def.fn(ctx)); else if (def.t === 'model') c = h('span', 'dm-modelpick', null, sel(MODELS, v || '', set, def.l), sel(EFFORT, st.vals[k + 'E'] || '', (e) => { st.vals[k + 'E'] = e; flash(); }, def.l + '推理强度'));
    else c = h('span', '', null, String(v));
    return row(def.l, def.h, c, def.note);
  }
  let flashT; function flash() { const n = document.querySelector('.dm-saved'); if (!n) return; n.textContent = '已保存'; n.style.opacity = 1; clearTimeout(flashT); flashT = setTimeout(() => (n.style.opacity = 0), 1400); }
  const grp = (title, hp, ...rows) => h('section', 'dsh-tavern-gs-group', { 'aria-label': title }, h('header', 'dsh-tavern-gs-head', null, h('h2', '', null, title, help(hp))), h('div', 'dsh-tavern-gs-card', null, rows));

  /* ---- sections ---- */
  function secAppearance(ctx, st, rr) {
    const fams = skinFamilies(), scheme = document.documentElement.getAttribute('data-dsh-color-scheme') || 'light';
    const sw1 = (id, label, bg, fg, acc) => h('button', 'dm-skin', { type: 'button', 'aria-pressed': String(st.skin === id), title: label, onclick: () => { st.skin = id; applySkin(st); rr(); } },
      h('span', 'dm-skin-prev', { style: { background: bg, color: fg } }, h('i', '', { style: { background: acc } }), h('b', '', null, 'Aa')), h('span', 'dm-skin-name', null, label));
    const cards = [];
    for (const [f, v] of fams) { const t = v[scheme] || v.light || v.dark; const tk = t.tokens; const label = (v.light || t).label.replace(/ · 浅色| · 深色/g, ''); cards.push(sw1(f, label, tk['--dsw-alias-bg-base'], tk['--dsw-alias-label-primary'], tk['--dsw-alias-brand-primary'])); }
    const p = PAPER[scheme];
    const fi = h('input', '', { type: 'file', accept: '.css', hidden: true, onchange: (e) => { const f = e.target.files[0]; if (!f) return; f.text().then((t) => { st.css = t; applySkin(st); ctx.toast('已导入并启用:' + f.name); rr(); }); } });
    return [
      grp('颜色模式', '', row('明暗', '', seg([['light', '浅色'], ['dark', '深色']], scheme, (v) => ctx.setColorScheme(v), '明暗'))),
      grp('皮肤', '选一套皮肤,立即生效;皮肤只改外观,不影响正文和存档。', h('div', 'dm-skins', null, sw1('none', '默认', '#fff', '#222', '#4176e6'), sw1('paper', 'Paper', p['--dsw-alias-bg-base'], p['--dsw-alias-label-primary'], p['--dsw-alias-brand-primary']), cards)),
      grp('壁纸', '', h('div', 'dm-skins dm-walls', null, WALLS.map(([v, l]) => h('button', 'dm-skin', { type: 'button', 'aria-pressed': String(st.wall === v), onclick: () => { st.wall = v; applySkin(st); rr(); } }, h('span', 'dm-skin-prev', { style: { background: v ? (v.startsWith('assets') ? 'url(' + v + ') center/cover' : v) : 'transparent' } }), h('span', 'dm-skin-name', null, l))))),
      grp('字体', '', row('界面字体', '', sel(FONTS, st.font, (v) => { st.font = v; applySkin(st); flash(); }, '界面字体'))),
      grp('自定义 CSS', '导入别人分享的 .css 皮肤文件后也会出现在这里。', row('导入皮肤…', '', h('span', '', null, btn('选择 .css 文件', () => fi.click()), fi, st.css ? btn('移除', () => { st.css = ''; applySkin(st); rr(); }) : null), st.css ? '已启用 · ' + st.css.length + ' 字符' : '')),
    ];
  }
  function secTavern(ctx, st, rr) {
    const def = (o) => R(ctx, st, o);
    const header = h('div', 'dm-header-edit', null);
    function drawHeader() {
      header.textContent = '';
      header.append(row('显示方式', '手机和窄窗口上统一只显示图标;放不下的页面会收进顶栏末尾的「⋯」菜单。', seg([['icon-text', '图标+文字'], ['icon', '仅图标']], st.vals.hdisplay, (v) => { st.vals.hdisplay = v; flash(); }, '显示方式')));
      const list = h('ul', 'dm-hlist-edit', { 'aria-label': '顶栏按钮,拖动排序' });
      let drag = null;
      st.header.forEach((id, i) => {
        const l = (HEADER_ALL.find((x) => x[0] === id) || [id, id])[1];
        const li = h('li', 'dm-hitem', { draggable: 'true', 'data-id': id },
          h('span', 'dm-grip', { 'aria-hidden': 'true' }, '⋮⋮'), h('span', 'dm-hl', null, l),
          h('button', 'dsh-tavern-btn dm-mini', { type: 'button', 'aria-label': '上移', disabled: i === 0, onclick: () => { st.header.splice(i - 1, 0, st.header.splice(i, 1)[0]); drawHeader(); flash(); } }, '↑'),
          h('button', 'dsh-tavern-btn dm-mini', { type: 'button', 'aria-label': '下移', disabled: i === st.header.length - 1, onclick: () => { st.header.splice(i + 1, 0, st.header.splice(i, 1)[0]); drawHeader(); flash(); } }, '↓'),
          h('button', 'dsh-tavern-btn dm-mini', { type: 'button', 'aria-label': '移除', onclick: () => { st.header.splice(i, 1); drawHeader(); flash(); } }, '×'));
        li.addEventListener('dragstart', (e) => { drag = id; li.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', id); } catch (x) { /* */ } });
        li.addEventListener('dragend', () => li.classList.remove('drag'));
        li.addEventListener('dragover', (e) => { e.preventDefault(); });
        li.addEventListener('drop', (e) => { e.preventDefault(); if (!drag || drag === id) return; const a = st.header.indexOf(drag); st.header.splice(a, 1); st.header.splice(st.header.indexOf(id) + (a < i ? 1 : 0), 0, drag); drag = null; drawHeader(); flash(); });
        list.append(li);
      });
      if (!st.header.length) list.append(h('li', 'dm-empty', null, '顶栏上没有可编辑的按钮了。从下方添加,或点「恢复默认」。'));
      header.append(list);
      const rest = HEADER_ALL.filter((x) => !st.header.includes(x[0]));
      header.append(h('div', 'dm-hadd', null, h('span', 'dm-pts', null, '可添加'), rest.map(([id, l]) => h('button', 'dm-chip', { type: 'button', onclick: () => { st.header.push(id); drawHeader(); flash(); } }, '＋ ' + l)), btn('恢复默认', () => { st.header = ['header:export', 'dsh-tavern:status']; drawHeader(); })));
    }
    drawHeader();
    const mdlRows = [['默认前台模型', '前台模型', '写正文、扮演角色'], ['默认后台模型', '后台模型', '变量结算、世界书筛选、候选项'], ['卡片工作台默认模型', '工作台模型', '卡片工作台里的对话'], ['前台对话压缩模型', '压缩模型', '整理较早的前台对话']].map(([k, t, hp], i) => def({ k: 'm' + i, t: 'model', l: t, h: hp }));
    const profiles = st.vals.profiles;
    const profile = h('div', 'dm-profiles', null, profiles.map((p) => row(p.name, '', h('span', '', null, btn('应用', () => ctx.toast('已用于「' + p.name + '」和以后的新游戏')), btn('删除', async () => { if (await ctx.confirm('删除「' + p.name + '」?已经配置过模型的过去对话不会受到影响')) { st.vals.profiles = profiles.filter((x) => x !== p); rr(); } })))), btn('＋ 添加模型方案', () => { profiles.push({ id: 'm' + Date.now(), name: '模型方案 ' + (profiles.length + 1) }); rr(); }));
    return [
      grp('默认模型', '用于新游戏和新的卡片工作台对话,已有对话保持当前配置。建议使用 High 推理强度。', h('div', '', null, mdlRows)),
      grp('模型方案', '存下常用的一组模型;点「应用」,把它换进正在玩的这一局和以后新开的游戏。', profile),
      grp('开局默认', '新对局继承开局设置。精修适用于所有对局。', def({ k: 'playerName', t: 'text', l: '默认玩家称呼', ph: '你', h: '用于没有应用人设的新游戏。' }), def({ k: 'statusBar', t: 'menu', l: '状态栏位置(所有对局)', o: [['sidebar', '侧边栏'], ['body', '正文下方']] }), def({ k: 'preset', t: 'menu', l: '默认预设', d: 'p1', o: [['', '不使用酒馆预设']].concat(ctx.data.presets.map((p) => [p.id, p.name])) }), def({ k: 'bgPreset', t: 'sw', l: '后台任务附加预设', d: false, h: '默认关闭。开启后,新游戏的全部后台 Agent 任务在生成时也会附加当前对局的三段预设提示词。' }), def({ k: 'web', t: 'sw', l: '联网搜索', d: false, h: '允许新游戏的前台和后台按需搜索。' }), def({ k: 'white', t: 'sw', l: '白手套默认开启', d: false }), def({ k: 'polish', t: 'sw', l: '启用精修', d: false, h: '开启后可在重新生成面板中手动精修。' })),
      grp('候选项', '', def({ k: 'candidateAutoGenerate', t: 'sw', l: '自动生成候选项', h: '正文写完后自动生成候选项。' }), def({ k: 'fgCand', t: 'sw', l: '前台生成候选项', d: false }), def({ k: 'candN', t: 'menu', l: '候选项数量', d: 'compact', o: [['compact', '少量候选'], ['expanded', '大量候选']] }), def({ k: 'candidatePickMode', t: 'menu', l: '点击候选项', o: [['fill', '填入输入框'], ['send', '直接发送']], rerender: true }), st.vals.candidatePickMode === 'fill' ? def({ k: 'candidateDismissMode', t: 'menu', l: '候选项收起时机', o: [['after-fill', '选择一项后即隐藏'], ['after-send', '可选择多项发送后才隐藏']] }) : null),
      grp('显示与交互', '', def({ k: 'autoOpenStatusPanel', t: 'sw', l: '进入游戏时打开酒馆状态', h: '进入或切换到一局游戏时,右侧面板自动展开。' }), def({ k: 'debug', t: 'sw', l: '调试视图', d: false, h: '显示游玩中的思考、工具调用和执行记录。' }), def({ k: 'uiScale', t: 'menu', l: '界面大小', d: '100', o: [['90', '90%'], ['100', '100%'], ['110', '110%'], ['125', '125%']] }), h('div', 'dm-sub', null, h('h3', 'dsh-tavern-gs-subhead', null, '顶栏设置', help('「顶栏工具」是顶栏自带的按钮;其余与侧栏开始页一致。')), header)),
      grp('防截断', '本区域可以帮助支持工具调用的渠道改善 Gemini 模型输出截断问题。', def({ k: 'retryOnFailure', t: 'sw', l: '请求失败自动重试', h: '失败后自动再发一次(一轮最多两次请求)。' }), def({ k: 'storyInputToolCall', t: 'sw', l: '输入走工具调用', d: false }), def({ k: 'storyOutputToolCall', t: 'sw', l: '输出走工具调用', d: false }), def({ k: 'storyToolThinking', t: 'sw', l: '工具内思考槽', d: false }), def({ k: 'storyToolHistoryMode', t: 'menu', l: '工具回放结构', o: [['story', '双端转调用(默认)'], ['bodies', '仅历史正文转调用'], ['envelope', '全信封模式']] })),
      grp('高级', '', def({ k: 'reasoningStreamOnly', t: 'sw', l: '流式显示思维链' }), def({ k: 'cleanHistoryToolTraces', t: 'sw', l: '清除历史正文工具调用痕迹', d: false, after: (v) => { if (v) ctx.toast('会改写发给模型的历史前缀,可能降低跨轮连贯性'); } }), def({ k: 'longPressSendRegenerate', t: 'sw', l: '长按 1 秒发送键重新生成', d: false }), def({ k: 'disableEnterSend', t: 'sw', l: '关闭回车键发送消息', h: '仅对当前设备生效:手机端默认开启,桌面端默认关闭。' }), def({ k: 'recentReplyFirst', t: 'sw', l: '对话按最新回复排序' }), def({ k: 'minCharsOn', t: 'sw', l: '后台任务最小字数限制', d: false, rerender: true }), st.vals.minCharsOn ? def({ k: 'minChars', t: 'num', l: '后台任务触发最小字数', min: 1, u: '字' }) : null,
        def({ k: 'sqlite', t: 'sw', l: '新存档使用新版格式', h: '新版格式更快更省空间。旧版本打不开新版存档。' }),
        row('升级存档格式(更快更省空间)', '', h('span', '', null, btn('升级所有存档', async () => { if (await ctx.confirm('逐个升级现有存档,校验通过后切换。')) ctx.stub('批量升级存档格式'); }), btn('全部转回', () => ctx.stub('存档转回原格式')))),
        row('提示词模板', '调整 EJS 模板运行、兼容性与性能选项。', btn('提示词模板设置', () => { st.sec = 'template'; st.mobile = 'detail'; rr(true); })),
        h('div', 'dsh-tavern-compaction-settings', { role: 'group' }, h('h3', 'dsh-tavern-gs-subhead', null, '上下文压缩', help('把较早的剧情压成摘要;手动模式下只有你主动压缩才执行。原始剧情记录不删。')),
          def({ k: 'cmode', t: 'menu', l: '压缩模式', o: [['manual', '手动压缩(默认,不自动触发)'], ['rounds', '每 N 轮自动压缩'], ['percent', '上下文达到 X% 自动压缩']], rerender: true }),
          st.vals.cmode === 'rounds' ? def({ k: 'crounds', t: 'num', l: '剧情轮数', min: 1, u: '轮' }) : st.vals.cmode === 'percent' ? def({ k: 'cpercent', t: 'num', l: '上下文占用', min: 10, u: '%' }) : null,
          def({ k: 'cretain', t: 'num', l: '保留最近原文', min: 0, u: '轮' }))),
      grp('关于', '', row('关于 DSH Tavern', '', btn('项目引用与免责声明', () => ctx.stub('About 对话框(AGPL-3.0、上游引用、免责声明)')), 'GNU AGPL-3.0'), row('版本 v1.4.2', '', btn('检查更新', () => ctx.openModal('update-check')))),
    ];
  }
  function secBuiltin(ctx, st, rr) {
    if (st.mod) {
      const m = MODS.find((x) => x.id === st.mod); const mv = st.modVals[m.id] || (st.modVals[m.id] = {});
      return [h('div', 'dm-subhead', null, h('button', 'dsh-tavern-btn', { type: 'button', onclick: () => { st.mod = null; rr(); } }, ico('left', 14), ' 内置插件'), h('b', '', null, m.name), sw(st.modOn[m.id], (v) => { st.modOn[m.id] = v; flash(); }, '全局启用 ' + m.name)),
        h('div', 'dm-pts', { style: { margin: '0 2px 10px' } }, m.sum),
        h('div', 'dsh-tavern-gs-card fork-cfg-page', null, m.fields.map((f) => R(ctx, { vals: mv }, { k: f.k, t: f.t, l: f.l, d: f.d, o: f.o, min: f.min, max: f.max, u: f.u, ph: f.ph, h: f.hp })), btn('全部恢复默认', () => { st.modVals[m.id] = {}; rr(); }))];
    }
    return [grp('内置插件', '默认启用,随酒馆更新,不可删除。点进去调整每个插件的设置。', MODS.map((m) => h('div', 'dsh-tavern-settings-row dm-row dm-modrow', { onclick: (e) => { if (!e.target.closest('.dm-sw')) { st.mod = m.id; rr(); } } },
      h('span', 'dsh-tavern-settings-copy', null, h('span', 'dsh-tavern-settings-title', null, m.name), h('span', 'dsh-tavern-settings-desc dm-pts', { style: { display: 'block' } }, m.sum)), h('span', 'dsh-tavern-settings-control', null, sw(st.modOn[m.id], (v) => { st.modOn[m.id] = v; flash(); }, m.name), ico('right', 14)))))];
  }
  function secPlugins(ctx, st, rr) {
    const url = h('input', 'dm-inp', { type: 'text', placeholder: '粘贴插件的 GitHub 地址,例如 https://github.com/作者/仓库', 'aria-label': '插件地址', style: { flex: 1 } });
    const fi = h('input', '', { type: 'file', accept: '.zip', hidden: true, onchange: () => ctx.stub('上传 ZIP 安装插件') });
    return [grp('酒馆插件', '插件会运行在你的电脑上,只装信任的作者发布的插件。不支持 SillyTavern 插件。',
      h('div', 'dm-add', null, url, btn('安装', () => { const v = url.value.trim(); if (!/^https:\/\/github\.com\/[^/]+\/[^/]+/.test(v)) return ctx.toast('请填写 GitHub 仓库地址'); st.plugins.push({ id: 'g' + Date.now(), name: v.replace('https://github.com/', ''), ver: 'v1.0.0', on: true }); ctx.toast('已安装,刷新页面后生效'); rr(); }, 'primary'), btn('上传 ZIP', () => fi.click()), fi),
      h('div', 'dm-pts', { style: { padding: '8px 16px' } }, '插件获取:前往 Discord 交流群的插件分享'), btn('打开插件文件夹', () => ctx.stub('打开插件文件夹'))),
      grp('已装的插件', '', st.plugins.length ? st.plugins.map((p) => row(p.name + ' ' + p.ver, '', h('span', '', null, p.upd ? btn('更新到 ' + p.upd, () => { p.ver = p.upd; p.upd = ''; ctx.toast('已更新,重启 DSH 后生效'); rr(); }) : h('span', 'dm-pts', null, '已是最新'), sw(p.on, (v) => { p.on = v; flash(); }, p.name), btn('删除', async () => { if (await ctx.confirm('删除插件 ' + p.name + '?插件文件夹会移到 plugin-backups。')) { st.plugins = st.plugins.filter((x) => x !== p); rr(); } })))) : h('div', 'dm-empty', null, '还没有安装的插件'),
        row('检查更新', '', btn('检查更新', () => { ctx.toast('检查中…'); setTimeout(() => ctx.toast('mira/dsh-extra-tools 有新版本'), 700); }))), grp('舞台模组', '', row('管理模组', '由模组管理器维护', btn('管理模组', () => { st.sec = 'builtin'; rr(true); })))];
  }
  function simple(title, rows) { return (ctx, st) => [grp(title, '', rows.map((d) => R(ctx, st, d)))]; }
  const SECS = {
    appearance: secAppearance, 'dsh-tavern': secTavern, builtin: secBuiltin, 'dsh-tavern-plugins': secPlugins,
    'dsh-tavern-image': simple('配图', [{ k: 'imgOn', t: 'sw', l: '启用配图', d: true }, { k: 'imgProvider', t: 'menu', l: '配图后端', d: 'comfy', o: [['comfy', 'ComfyUI(本机)'], ['nai', 'NovelAI'], ['openai', 'OpenAI 兼容']] }, { k: 'imgStyle', t: 'menu', l: '默认画风', d: '', o: [['', '跟随角色卡'], ['anime', '动画'], ['paint', '厚涂'], ['none', '无画风']], h: '来自卡 / 素材包 / 配图插件的画风,可按用途分别设。' }, { k: 'imgAuto', t: 'sw', l: '每轮自动生成场景图', d: false }, { k: 'imgKey', t: 'text', l: 'API Key', ph: 'sk-…' }, { k: 'imgTest', t: 'btn', l: '测试连接', bl: '测试', fn: (c) => c.stub('测试配图后端连接') }]),
    tts: simple('语音后端', [{ k: 'ttsEngine', t: 'menu', l: '语音引擎', d: 'edge', o: [['edge', 'Edge TTS(免费)'], ['fish', 'Fish Audio(付费)'], ['openai', 'OpenAI 兼容'], ['browser', '浏览器朗读']] }, { k: 'ttsKey', t: 'text', l: 'API Key', ph: 'Fish Audio API Key' }, { k: 'ttsLang', t: 'menu', l: '配音语言', d: 'zh', o: [['zh', '中文'], ['en', '英语'], ['ja', '日语']] }, { k: 'ttsAuto', t: 'sw', l: '自动朗读新回复', d: false }, { k: 'ttsTry', t: 'btn', l: '试听', bl: '写一句台词来试听', fn: (c) => c.stub('语音合成试听') }]),
    'dsh-local-voice': simple('本地模型', [{ k: 'lvOn', t: 'sw', l: '启用本地语音识别', d: false }, { k: 'lvModel', t: 'menu', l: '模型', d: 'small', o: [['tiny', 'tiny(75 MB)'], ['small', 'small(480 MB)'], ['medium', 'medium(1.5 GB)']] }, { k: 'lvDl', t: 'btn', l: '下载模型', bl: '下载', fn: (c) => c.stub('下载本地模型') }]),
    pocket: simple('手机访问', [{ k: 'phoneOn', t: 'sw', l: '允许同一网络的手机访问', d: false }, { k: 'phoneToken', t: 'sw', l: '需要访问口令', d: true }, { k: 'phoneAddr', t: 'btn', l: '访问地址 http://192.168.1.20:3000', bl: '显示二维码', fn: (c) => c.stub('二维码') }]),
    'profile-bridge': simple('酒馆启动器', [{ k: 'port', t: 'num', l: '端口', d: 3000, min: 1 }, { k: 'autoStart', t: 'sw', l: '开机自动启动', d: false }, { k: 'restart', t: 'btn', l: '重启酒馆', bl: '重启', fn: (c) => c.stub('重启酒馆服务') }, { k: 'sw', t: 'btn', l: '切换到另一份酒馆', bl: '切换…', fn: (c) => c.stub('切换酒馆配置') }]),
    template: simple('提示词模板调试', [{ k: 'ejs', t: 'sw', l: '运行 EJS 模板', d: true }, { k: 'ejsCompat', t: 'sw', l: '兼容 SillyTavern 宏', d: true }, { k: 'ejsCache', t: 'sw', l: '缓存已编译模板', d: true }, { k: 'ejsRun', t: 'btn', l: '本局模板命令', bl: '打开', fn: (c) => c.stub('EJS 命令行与变量查看') }]),
    general: simple('通用', [{ k: 'locale', t: 'menu', l: '界面语言 / Language', d: 'zh-CN', o: [['zh-CN', '简体中文'], ['en', 'English']], after: (v) => ctx0 && ctx0.toast(v === 'en' ? 'Language set (labels stay Chinese in this demo)' : '界面语言:简体中文') }, { k: 'safe', t: 'menu', l: '安全区(刘海/手势条)', d: 'auto', o: [['auto', '自动'], ['on', '始终避让'], ['off', '不避让']] }, { k: 'motion', t: 'menu', l: '动画', d: 'full', o: [['full', '完整'], ['reduced', '减少']] }]),
    'dsh-tavern-about': (ctx) => [grp('关于', '', row('DSH Tavern', '', h('span', 'dm-pts', null, 'v1.4.2')), row('开源协议', '', 'GNU AGPL-3.0'), row('检查更新', '', btn('检查更新', () => ctx.openModal('update-check'))), row('项目引用与免责声明', '', btn('查看', () => ctx.stub('About 对话框'))))],
  };
  let ctx0;

  D.css(`
.dm-set{display:flex;min-height:0;height:100%;overflow:hidden}.dm-snav{flex:none;width:200px;display:flex;flex-direction:column;gap:2px;padding:8px;overflow:auto;border-right:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.3))}
.dm-snav button{display:flex;align-items:center;gap:8px;text-align:left;font:inherit;font-size:14px;border:0;background:transparent;color:var(--dsw-alias-label-secondary,inherit);padding:8px 10px;border-radius:8px;cursor:pointer}
.dm-snav button[aria-current=page]{background:var(--dsw-alias-interactive-bg-active,rgba(128,128,128,.2));color:var(--dsw-alias-label-primary,inherit);font-weight:600}
.dm-snav .dm-search{flex:none}.dm-sbody{flex:1;min-width:0;overflow:auto;padding:16px}.dm-sbody .dsh-tavern-settings-section{display:flex;flex-direction:column;gap:18px;max-width:760px}
.dm-skins{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:10px;padding:14px}
.dm-skin{display:flex;flex-direction:column;gap:6px;border:1px solid var(--dsw-alias-border-l2,#8886);border-radius:12px;background:transparent;color:inherit;padding:6px;cursor:pointer;font:inherit}
.dm-skin[aria-pressed=true]{border-color:var(--dsh-tavern-accent,#cc785c);box-shadow:0 0 0 2px var(--dsh-tavern-accent,#cc785c)}
.dm-skin-prev{position:relative;display:flex;align-items:flex-end;justify-content:space-between;height:48px;border-radius:8px;padding:6px;border:1px solid rgba(128,128,128,.25);background-size:cover}
.dm-skin-prev i{width:14px;height:14px;border-radius:50%}.dm-skin-prev b{font-size:13px}.dm-skin-name{font-size:12px;text-align:center}
.dm-saved{font-size:12px;color:var(--dsw-alias-label-secondary,#888);opacity:0;transition:opacity .3s}
.dm-hitem{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--dsw-alias-border-l2,#8884)}.dm-hitem.drag{opacity:.4}.dm-grip{cursor:grab;color:var(--dsw-alias-label-tertiary,#888)}.dm-hl{flex:1}
.dm-hlist-edit{list-style:none;margin:0;padding:0}.dm-mini{min-width:32px}.dm-hadd{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:10px 12px}
.dm-sub{padding:6px 16px 14px}.dm-add{display:flex;gap:8px;padding:12px 16px;flex-wrap:wrap}.dm-subhead{display:flex;align-items:center;gap:10px;margin-bottom:10px}.dm-subhead b{flex:1}
.dm-modrow{cursor:pointer}.dm-modelpick{display:inline-flex;gap:6px;flex-wrap:wrap}.dm-color{width:44px;height:30px;border:0;background:none;padding:0}
.dm-back{display:none}.dm-profiles{padding:6px 0}.dm-profiles>.dsh-tavern-btn{margin:6px 16px}
.dsh-tavern-gs-card{border:1px solid var(--dsw-alias-border-l2,#8884);border-radius:14px;background:var(--dsw-specific-sidebar-fill,transparent);overflow:hidden}
.dsh-tavern-gs-head h2{display:flex;align-items:center}
`);
  D.afterCss(`
body.demo-after .dm-snav button{min-height:40px;border-radius:10px}
body.demo-after .dm-sbody .dsh-tavern-gs-card .dsh-tavern-settings-row{min-height:56px;padding:10px 16px}
body.demo-after .dm-sbody .dsh-tavern-gs-card .dsh-tavern-settings-row+.dsh-tavern-settings-row{border-top:1px solid var(--dsw-alias-border-l2,#8884)}
body.demo-after .dm-sbody .dsh-tavern-settings-title{font-weight:500;font-size:15px}
body.demo-after .dm-sbody .dsh-tavern-gs-head h2{font-size:13px;text-transform:none;color:var(--dsw-alias-label-secondary,inherit);font-weight:600;letter-spacing:.02em}
body.demo-after .dm-search-set{margin:0 0 10px}
@media(max-width:767px){
 body.demo-after .dm-set{flex-direction:column}
 body.demo-after .dm-snav{width:auto;border-right:0;padding:8px}
 body.demo-after .dm-snav button{min-height:52px;font-size:16px;border-bottom:1px solid var(--dsw-alias-border-l2,#8883);border-radius:0}
 body.demo-after .dm-set[data-view=detail] .dm-snav{display:none}
 body.demo-after .dm-set[data-view=list] .dm-sbody{display:none}
 body.demo-after .dm-back{display:inline-flex;margin-bottom:10px;min-height:44px;align-items:center}
 body.demo-after .dm-sbody{padding:12px}
 body.demo-after .dm-sbody .dsh-tavern-settings-row{flex-wrap:wrap;gap:8px}
 body.demo-after .dm-row .dsh-tavern-settings-control{max-width:100%}
}
`);
  D.css(`@media(max-width:767px){body:not(.demo-after) .dm-snav{width:56px}body:not(.demo-after) .dm-snav button span.t{display:none}}`);

  D.registerModal({
    id: 'global-settings', title: '全局设置',
    open(ctx, arg) {
      ctx0 = ctx; const st = ST(ctx); if (arg && typeof arg === 'string') { st.sec = arg; st.mobile = 'detail'; }
      let mdl; const phone = () => window.innerWidth < 768;
      const after = () => ctx.isAfter();
      function draw(keepScroll) {
        applySkin(st);
        const old = mdl.body.querySelector('.dm-sbody'), sc = old ? old.scrollTop : 0;
        const body = mdl.body; body.textContent = ''; body.style.padding = '0'; body.style.overflow = 'hidden'; body.style.display = 'flex'; body.style.flexDirection = 'column';
        const q = st.q.trim();
        const navItems = NAV.filter((n) => !q || n[1].includes(q));
        const nav = h('nav', 'dm-snav', { 'aria-label': '设置分区' });
        if (after()) nav.append(h('div', 'dm-search dm-search-set', { style: { margin: '4px 4px 8px', minHeight: '40px' } }, ico('search', 15), h('input', '', { type: 'search', placeholder: '搜索设置', value: st.q, 'aria-label': '搜索设置', oninput: (e) => { st.q = e.target.value; const p = e.target.selectionStart; draw(true); const i = mdl.body.querySelector('.dm-snav input'); i.focus(); i.setSelectionRange(p, p); } })));
        for (const [id, label, path] of navItems) nav.append(h('button', '', { type: 'button', 'aria-current': st.sec === id ? 'page' : undefined, onclick: () => { st.sec = id; st.mod = null; st.mobile = 'detail'; draw(); } }, ico2(path), h('span', 't', null, label), after() && phone() ? h('span', '', { style: { marginLeft: 'auto', opacity: .5 } }, ico('right', 14)) : null));
        const c = h('div', 'dsh-tavern-settings-section dsh-tavern-global-settings');
        const label = (NAV.find((n) => n[0] === st.sec) || [])[1];
        if (after()) c.append(h('button', 'dsh-tavern-btn dm-back', { type: 'button', onclick: () => { st.mobile = 'list'; draw(); } }, ico('left', 14), ' 设置'));
        c.append(h('div', 'dm-top', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, h('h1', '', { style: { margin: 0, fontSize: '18px' } }, label), h('span', 'dm-saved', { role: 'status' }, '')));
        const fn = SECS[st.sec]; let nodes = [];
        try { nodes = fn(ctx, st, (jump) => draw(!jump)); } catch (e) { console.error(e); nodes = [h('div', 'dm-empty', null, '出错:' + e.message)]; }
        c.append(...nodes.flat(9).filter(Boolean));
        const view = after() && phone() ? st.mobile : 'both';
        const wrap = h('div', 'dm-set', { 'data-view': view }, nav, h('div', 'dm-sbody', null, c));
        wrap.style.flex = '1';
        body.append(wrap);
        if (keepScroll) wrap.querySelector('.dm-sbody').scrollTop = sc;
      }
      function ico2(p) { return h('span', 'dm-ico', { html: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + p + '"/></svg>' }); }
      mdl = ctx.modal({ title: '设置', size: 'full', body: () => {}, footer: () => {} });
      mdl.el.style.height = after() && phone() ? '92vh' : '88vh'; mdl.el.style.maxWidth = 'min(1000px,96vw)';
      const onR = () => { if (document.body.contains(mdl.el)) draw(true); else window.removeEventListener('resize', onR); };
      window.addEventListener('resize', onR);
      // rerender (before/after, theme) rebuilds body through rec.fill(); hook by replacing the body fn
      const rec = ctx._modals && ctx._modals.find((m) => m.el === mdl.el);
      if (rec) { rec.o.body = () => { draw(true); }; rec.fill = () => { rec.foot && 0; draw(true); }; }
      draw();
    },
  });
})();
