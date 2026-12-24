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

  const DB = 'M2.5 4c0-1 2.5-1.75 5.5-1.75S13.5 3 13.5 4 11 5.75 8 5.75 2.5 5 2.5 4zM2.5 4v8c0 1 2.5 1.75 5.5 1.75s5.5-.75 5.5-1.75V4M2.5 8c0 1 2.5 1.75 5.5 1.75S13.5 9 13.5 8';
  const nv = (id) => NAV.find((n) => n[0] === id);
  const NAV_B = [['bgeneral', '通用设置', nv('general')[2]], ['appearance', '外观', nv('appearance')[2]], ['bmodel', '模型', DB], ['builtin', '内置插件', nv('builtin')[2]], ['tts', '语音后端', nv('tts')[2]], ['dsh-tavern', 'DSH Tavern', nv('dsh-tavern')[2]], ['dsh-tavern-plugins', '酒馆插件', nv('dsh-tavern-plugins')[2]], ['dsh-tavern-about', '关于', nv('dsh-tavern-about')[2]]];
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
    s.settings.disableEnterSend = !!s.settings.vals.disableEnterSend;
    return s.settings;
  }
  K.initSettings = ST;
  const info = (ctx, o) => ctx.openModal('info', o);
  function fakeRun(ctx, title, steps, done) {
    let i = 0, pct = 0, t; const lbl = h('div', '', { style: { fontSize: '13px', margin: '4px 0 8px' } }, steps[0]); const bar = h('i', '', { style: { transform: 'scaleX(0)' } });
    const m = ctx.modal({ title, size: 'sm', body: (el) => el.append(lbl, h('div', 'dm-pgbar', null, bar)), onClose: () => clearInterval(t) });
    t = setInterval(() => { pct += 7 + Math.random() * 9; if (pct >= 100) { clearInterval(t); m.close(); done(); return; } i = Math.min(steps.length - 1, Math.floor(pct / 100 * steps.length)); lbl.textContent = steps[i]; bar.style.transform = 'scaleX(' + pct / 100 + ')'; }, 150);
  }
  function qrNode(seed) {
    let x = 0; for (const c of seed) x = (x * 31 + c.charCodeAt(0)) >>> 0; const rnd = () => (x = (x * 1664525 + 1013904223) >>> 0) / 4294967296; const N = 25; let cells = '';
    const fin = (r, c) => (r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { let on = rnd() > 0.5; if (fin(r, c)) { const rr = r % (N - 7 > r ? 100 : 1), lr = r >= N - 8 ? r - (N - 8) : r, lc = c >= N - 8 ? c - (N - 8) : c; on = lr === 7 || lc === 7 ? false : (lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4)); } if (on) cells += '<rect x="' + c + '" y="' + r + '" width="1" height="1"/>'; }
    return h('div', '', { style: { textAlign: 'center', padding: '8px 0' }, html: '<svg viewBox="-1 -1 ' + (N + 2) + ' ' + (N + 2) + '" width="200" height="200" style="background:#fff;border-radius:8px" fill="#111" shape-rendering="crispEdges">' + cells + '</svg>' });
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
    const k = def.k, set = (v) => { st.vals[k] = v; if (k === 'disableEnterSend') st.disableEnterSend = !!v; if (def.after) def.after(v); if (def.rerender) ctx.rerender(); else flash(); };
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
    const B = !ctx.isAfter();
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
    const bsel = (k, first) => h('span', 'dm-modelpick', null, sel([['', first]].concat(MODELS.slice(1)), st.vals[k] || '', (v) => { st.vals[k] = v; flash(); }, k), sel(EFFORT, st.vals[k + 'E'] || '', (e) => { st.vals[k + 'E'] = e; flash(); }, k + '推理强度'));
    const bModels = [['前台模型', '使用 DSH 默认模型', '写正文、扮演角色'], ['后台模型', '跟随前台', '变量结算、世界书筛选、候选项'], ['工作台模型', '跟随前台', '卡片工作台里的对话'], ['压缩模型', '跟随前台', '整理较早的前台对话']].map(([t, f, hp], i) => row(t, hp, bsel('m' + i, f))).concat(row('决策模型', '概率判断、选项判断、评分', inp(st.vals.decision || 'gemini-decision-2', (v) => { st.vals.decision = v; flash(); }, { label: '决策模型' })));
    const bProfile = h('div', 'dm-profiles', null, profiles.map((p) => row(p.name, '', h('span', '', null, btn('应用', () => ctx.toast('已用于「' + p.name + '」和以后的新游戏')), btn('删除', async () => { if (await ctx.confirm('删除「' + p.name + '」?')) { st.vals.profiles = profiles.filter((x) => x !== p); rr(); } })))), h('button', 'dm-dash', { type: 'button', 'aria-label': '添加模型方案', onclick: () => { profiles.push({ id: 'm' + Date.now(), name: '模型方案 ' + (profiles.length + 1) }); rr(); } }, '＋'));
    const bGroups = (() => {
      const sub = (t) => h('div', 'dm-bsub', null, t);
      const card = (...c) => h('div', 'dsh-tavern-gs-card dm-bcard', null, c);
      return [
        grp('默认模型', '用于新游戏和新的卡片工作台对话,已有对话保持当前配置。', h('div', '', null, bModels)),
        grp('模型方案', '存下常用的一组模型;点「应用」,把它换进正在玩的这一局和以后新开的游戏。', bProfile),
        h('section', 'dsh-tavern-gs-group', null, h('header', 'dsh-tavern-gs-head', null, h('h2', '', null, '开局默认', help('新对局继承开局设置。精修适用于所有对局。'))),
          card(sub('基本信息'), def({ k: 'playerName', t: 'text', l: '默认玩家称呼', ph: '你', h: '用于没有应用人设的新游戏。' }), def({ k: 'statusBar', t: 'menu', l: '状态栏位置(所有对局)', o: [['sidebar', '侧边栏'], ['body', '正文下方']] }), def({ k: 'preset', t: 'menu', l: '默认预设', d: '', o: [['', '不使用酒馆预设']].concat(ctx.data.presets.map((p) => [p.id, p.name])) })),
          card(sub('功能'), def({ k: 'polish', t: 'sw', l: '启用精修', d: false, h: '开启后可在重新生成面板中手动精修。' }), def({ k: 'bgPreset', t: 'sw', l: '后台任务附加预设', d: false, h: '默认关闭。开启后,新游戏的全部后台 Agent 任务在生成时也会附加当前对局的三段预设提示词。' }), def({ k: 'web', t: 'sw', l: '联网搜索', d: false, h: '允许新游戏的前台和后台按需搜索。' }), def({ k: 'white', t: 'sw', l: '白手套默认开启', d: false }))),
      ];
    })();
    const all = [
      grp('默认模型', '用于新游戏和新的卡片工作台对话,已有对话保持当前配置。建议使用 High 推理强度。', h('div', '', null, mdlRows)),
      grp('模型方案', '存下常用的一组模型;点「应用」,把它换进正在玩的这一局和以后新开的游戏。', profile),
      grp('开局默认', '新对局继承开局设置。精修适用于所有对局。', def({ k: 'playerName', t: 'text', l: '默认玩家称呼', ph: '你', h: '用于没有应用人设的新游戏。' }), def({ k: 'statusBar', t: 'menu', l: '状态栏位置(所有对局)', o: [['sidebar', '侧边栏'], ['body', '正文下方']] }), def({ k: 'preset', t: 'menu', l: '默认预设', d: 'p1', o: [['', '不使用酒馆预设']].concat(ctx.data.presets.map((p) => [p.id, p.name])) }), def({ k: 'bgPreset', t: 'sw', l: '后台任务附加预设', d: false, h: '默认关闭。开启后,新游戏的全部后台 Agent 任务在生成时也会附加当前对局的三段预设提示词。' }), def({ k: 'web', t: 'sw', l: '联网搜索', d: false, h: '允许新游戏的前台和后台按需搜索。' }), def({ k: 'white', t: 'sw', l: '白手套默认开启', d: false }), def({ k: 'polish', t: 'sw', l: '启用精修', d: false, h: '开启后可在重新生成面板中手动精修。' })),
      grp('候选项', '', def({ k: 'candidateAutoGenerate', t: 'sw', l: '自动生成候选项', h: '正文写完后自动生成候选项。' }), def({ k: 'fgCand', t: 'sw', l: '前台生成候选项', d: false }), def({ k: 'candN', t: 'menu', l: '候选项数量', d: 'compact', o: [['compact', '少量候选'], ['expanded', '大量候选']] }), def({ k: 'candidatePickMode', t: 'menu', l: '点击候选项', o: [['fill', '填入输入框'], ['send', '直接发送']], rerender: true }), st.vals.candidatePickMode === 'fill' ? def({ k: 'candidateDismissMode', t: 'menu', l: '候选项收起时机', o: [['after-fill', '选择一项后即隐藏'], ['after-send', '可选择多项发送后才隐藏']] }) : null),
      grp('显示与交互', '', def({ k: 'autoOpenStatusPanel', t: 'sw', l: '进入游戏时打开酒馆状态', h: '进入或切换到一局游戏时,右侧面板自动展开。' }), def({ k: 'debug', t: 'sw', l: '调试视图', d: false, h: '显示游玩中的思考、工具调用和执行记录。' }), def({ k: 'uiScale', t: 'menu', l: '界面大小', d: '100', o: [['90', '90%'], ['100', '100%'], ['110', '110%'], ['125', '125%']] }), h('div', 'dm-sub', null, h('h3', 'dsh-tavern-gs-subhead', null, '顶栏设置', help('「顶栏工具」是顶栏自带的按钮;其余与侧栏开始页一致。')), header)),
      grp('防截断', '本区域可以帮助支持工具调用的渠道改善 Gemini 模型输出截断问题。', def({ k: 'retryOnFailure', t: 'sw', l: '请求失败自动重试', h: '失败后自动再发一次(一轮最多两次请求)。' }), def({ k: 'storyInputToolCall', t: 'sw', l: '输入走工具调用', d: false }), def({ k: 'storyOutputToolCall', t: 'sw', l: '输出走工具调用', d: false }), def({ k: 'storyToolThinking', t: 'sw', l: '工具内思考槽', d: false }), def({ k: 'storyToolHistoryMode', t: 'menu', l: '工具回放结构', o: [['story', '双端转调用(默认)'], ['bodies', '仅历史正文转调用'], ['envelope', '全信封模式']] })),
      grp('高级', '', def({ k: 'reasoningStreamOnly', t: 'sw', l: '流式显示思维链' }), def({ k: 'cleanHistoryToolTraces', t: 'sw', l: '清除历史正文工具调用痕迹', d: false, after: (v) => { if (v) ctx.toast('会改写发给模型的历史前缀,可能降低跨轮连贯性'); } }), def({ k: 'longPressSendRegenerate', t: 'sw', l: '长按 1 秒发送键重新生成', d: false }), def({ k: 'disableEnterSend', t: 'sw', l: '关闭回车键发送消息', h: '仅对当前设备生效:手机端默认开启,桌面端默认关闭。' }), def({ k: 'recentReplyFirst', t: 'sw', l: '对话按最新回复排序' }), def({ k: 'minCharsOn', t: 'sw', l: '后台任务最小字数限制', d: false, rerender: true }), st.vals.minCharsOn ? def({ k: 'minChars', t: 'num', l: '后台任务触发最小字数', min: 1, u: '字' }) : null,
        def({ k: 'sqlite', t: 'sw', l: '新存档使用新版格式', h: '新版格式更快更省空间。旧版本打不开新版存档。' }),
        row('升级存档格式(更快更省空间)', '', h('span', '', null, btn('升级所有存档', async () => { if (await ctx.confirm('逐个升级现有存档,校验通过后切换。')) fakeRun(ctx, '升级存档格式', ['逐个读取存档…', '写入新版格式…', '校验后切换…'], () => { st.vals.sqlite = true; info(ctx, { title: '升级完成', rows: [['已升级', ctx.data.sessions.length + ' 个存档'], ['校验', '全部通过'], ['占用空间', '约减少 38%']], note: '旧版本将无法打开这些存档。' }); }); }), btn('全部转回', async () => { if (await ctx.confirm('把所有存档转回旧版格式?')) fakeRun(ctx, '转回原格式', ['导出存档…', '写回旧版格式…'], () => ctx.toast('已转回原格式')); }))),
        row('提示词模板', '调整 EJS 模板运行、兼容性与性能选项。', btn('提示词模板设置', () => { st.sec = 'template'; st.mobile = 'detail'; rr(true); })),
        h('div', 'dsh-tavern-compaction-settings', { role: 'group' }, h('h3', 'dsh-tavern-gs-subhead', null, '上下文压缩', help('把较早的剧情压成摘要;手动模式下只有你主动压缩才执行。原始剧情记录不删。')),
          def({ k: 'cmode', t: 'menu', l: '压缩模式', o: [['manual', '手动压缩(默认,不自动触发)'], ['rounds', '每 N 轮自动压缩'], ['percent', '上下文达到 X% 自动压缩']], rerender: true }),
          st.vals.cmode === 'rounds' ? def({ k: 'crounds', t: 'num', l: '剧情轮数', min: 1, u: '轮' }) : st.vals.cmode === 'percent' ? def({ k: 'cpercent', t: 'num', l: '上下文占用', min: 10, u: '%' }) : null,
          def({ k: 'cretain', t: 'num', l: '保留最近原文', min: 0, u: '轮' }))),
      grp('关于', '', row('关于 DSH Tavern', '', btn('项目引用与免责声明', () => ctx.openModal('about')), 'GNU AGPL-3.0'), row('版本 v3.7.0', '', btn('检查更新', () => ctx.openModal('update-check', { auto: true })))),
    ];
    return B ? [...bGroups, ...all.slice(3, -1)] : all;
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
    const fi = h('input', '', { type: 'file', accept: '.zip', hidden: true, onchange: (e) => { const f = e.target.files[0]; if (!f) return; st.plugins.push({ id: 'z' + Date.now(), name: f.name.replace(/\.zip$/i, ''), ver: '本地 ZIP', on: false }); ctx.toast('已添加「' + f.name + '」(演示只登记,不会真的运行插件)'); rr(); } });
    return [grp('酒馆插件', '插件会运行在你的电脑上,只装信任的作者发布的插件。不支持 SillyTavern 插件。',
      h('div', 'dm-add', null, url, btn('安装', () => { const v = url.value.trim(); if (!/^https:\/\/github\.com\/[^/]+\/[^/]+/.test(v)) return ctx.toast('请填写 GitHub 仓库地址'); st.plugins.push({ id: 'g' + Date.now(), name: v.replace('https://github.com/', ''), ver: 'v1.0.0', on: true }); ctx.toast('已安装,刷新页面后生效'); rr(); }, 'primary'), btn('上传 ZIP', () => fi.click()), fi),
      h('div', 'dm-pts', { style: { padding: '8px 16px' } }, '插件获取:前往 Discord 交流群的插件分享'), btn('打开插件文件夹', () => info(ctx, { title: '插件文件夹', rows: [['位置', '~/.dsh-tavern/plugins'], ['已装', st.plugins.length + ' 个']], note: '网页演示无法打开本机文件夹;正式版会在资源管理器 / Finder 中打开此路径。', actions: [['复制路径', () => window.DemoXfer.copy('~/.dsh-tavern/plugins', ctx)]] }))),
      grp('已装的插件', '', st.plugins.length ? st.plugins.map((p) => row(p.name + ' ' + p.ver, '', h('span', '', null, p.upd ? btn('更新到 ' + p.upd, () => { p.ver = p.upd; p.upd = ''; ctx.toast('已更新,重启 DSH 后生效'); rr(); }) : h('span', 'dm-pts', null, '已是最新'), sw(p.on, (v) => { p.on = v; flash(); }, p.name), btn('删除', async () => { if (await ctx.confirm('删除插件 ' + p.name + '?插件文件夹会移到 plugin-backups。')) { st.plugins = st.plugins.filter((x) => x !== p); rr(); } })))) : h('div', 'dm-empty', null, '还没有安装的插件'),
        row('检查更新', '', btn('检查更新', () => { ctx.toast('检查中…'); setTimeout(() => ctx.toast('mira/dsh-extra-tools 有新版本'), 700); }))), grp('舞台模组', '', row('管理模组', '由模组管理器维护', btn('管理模组', () => { st.sec = 'builtin'; rr(true); })))];
  }

  /* ---- BEFORE (faithful to real dialog) ---- */
  const crow = (title, desc, ctrl) => h('div', 'dsh-tavern-settings-row dm-row dm-brow', null, h('span', 'dsh-tavern-settings-copy', null, h('span', 'dsh-tavern-settings-title', null, title), desc ? h('span', 'dsh-tavern-settings-desc dm-pts', { style: { display: 'block' } }, desc) : null), h('span', 'dsh-tavern-settings-control', null, ctrl));
  const bh = (t, sub) => h('div', 'dm-bh', null, h('h2', '', null, t), sub ? h('p', 'dm-pts', null, sub) : null);
  const dash = (label, fn) => h('button', 'dm-dash', { type: 'button', 'aria-label': label, onclick: fn }, '＋' + (label.length > 4 ? ' ' + label : ''));
  function bGeneral(ctx, st) {
    const v = st.vals, scheme = document.documentElement.getAttribute('data-dsh-color-scheme') || 'light';
    const S = (k, o, d, l) => sel(o, v[k] !== undefined ? v[k] : d, (x) => { v[k] = x; flash(); }, l);
    const tile = (id, l, p) => h('button', 'dm-tile', { type: 'button', 'aria-pressed': String((v.bscheme || scheme) === id), onclick: () => { v.bscheme = id; if (id !== 'system') ctx.setColorScheme(id); else flash(); ctx.rerender(); } }, h('span', 'dm-ico', { html: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + p + '"/></svg>' }), l);
    return [
      crow('权限', '选择新会话的默认权限模式', S('perm', [['full', '完全权限'], ['ask', '每次询问'], ['read', '只读']], 'full', '权限')),
      crow('语言', '', S('bloc', [['zh', '中文'], ['en', 'English']], 'zh', '语言')),
      h('div', 'dm-brow dm-bblock', null, h('div', 'dsh-tavern-settings-title', null, '外观'), h('div', 'dm-tiles', null, tile('light', '浅色', 'M8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM8 1.5v1.2M8 13.3v1.2M1.5 8h1.2M13.3 8h1.2M3.4 3.4l.85.85M11.75 11.75l.85.85M12.6 3.4l-.85.85M4.25 11.75l-.85.85'), tile('dark', '深色', 'M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5z'), tile('system', '跟随系统', 'M2.5 3h11v7.5h-11zM6 13.5h4M8 10.5v3'))),
      crow('字号大小', '仅影响会话内容的字号', inp(v.fontSize || 14, (x) => { v.fontSize = x; flash(); }, { type: 'number', min: 10, unit: 'px', label: '字号大小' })),
      crow('工作步骤展示', '选择希望看到多少工具调用细节', S('steps', [['detail', '详细'], ['brief', '简略'], ['hide', '隐藏']], 'detail', '工作步骤展示')),
      crow('工作步骤收起时机', '选择何时自动收起工作步骤', S('fold', [['end', '回答结束后'], ['never', '不自动收起']], 'end', '收起时机')),
      crow('收起后显示的回复', '工作步骤收起后,保留哪些助手回复', S('keep', [['all', '全部回复'], ['last', '仅最后一条']], 'all', '收起后显示')),
      crow('显示代码工作视图', '开启后,显示轨迹、本轮代码差异,可选择完整的 Agent 预设切换', sw(v.codeView !== false, (x) => { v.codeView = x; flash(); }, '显示代码工作视图')),
      crow('快捷键', '查看和编辑当前可用的快捷键和输入操作', btn('编辑快捷键', () => info(ctx, { title: '快捷键', rows: [['发送', 'Enter'], ['换行', 'Shift + Enter'], ['打开设置', 'Ctrl + ,'], ['新开游玩', 'Ctrl + N']], note: '演示:不能真的修改。' }))),
    ];
  }
  function bAppearance(ctx, st, rr) {
    const v = st.vals, T = st.typo || (st.typo = { size: 14, lh: 1.71, ls: 0, auto: true, per: 2, indent: false });
    const prev = h('div', 'dm-bprev');
    const paras = ['夜色从窗棂上滑下来,落在她的发梢。她抬起头,轻声说:「雨停了,我们走吧。」', '窗外的水声一层层退下去,像有人在很远的地方翻书。她没有等到回答,只是把伞往他那边斜了斜,自己半边肩膀湿在雨里。'];
    const paint = () => { prev.textContent = ''; prev.style.cssText = 'font-size:' + T.size + 'px;line-height:' + T.lh + ';letter-spacing:' + T.ls + 'em'; paras.forEach((t) => prev.append(h('p', '', { style: { margin: '0 0 .8em', textIndent: T.indent ? '2em' : '0' } }, t))); };
    const out = {};
    const sl = (key, label, unit, min, max, step, fmt) => { const o = h('span', 'dm-sval', null, fmt(T[key])); out[key] = o; return h('div', 'dm-slrow', null, h('span', 'dm-sl', null, label, h('small', '', null, ' ' + unit)), h('input', 'dm-range', { type: 'range', min, max, step, value: T[key], 'aria-label': label, oninput: (e) => { T[key] = Number(e.target.value); if (key === 'size') v.fontSize = T.size; o.textContent = fmt(T[key]); paint(); flash(); } }), o); };
    paint();
    const sk = secAppearance(ctx, st, rr);
    return [h('div', 'dsh-tavern-gs-card dm-bcard', null,
      h('div', 'dm-bcardh', null, h('b', '', null, '正文排版'), btn('恢复默认', () => { st.typo = null; rr(); })),
      h('p', 'dm-pts', null, '作用于酒馆正文、你的对话气泡和舞台文本;卡片自带的界面不受影响。字号与「通用设置」里的字号大小是同一个设置。'),
      sl('size', '字号', 'px', 12, 24, 1, (x) => x + 'px'), sl('lh', '行间距', '倍', 1.2, 2.4, 0.01, (x) => x.toFixed(2) + '×'), sl('ls', '字间距', 'em', -0.05, 0.3, 0.01, (x) => x + 'em'),
      crow('自动分段', '正文生成完成后,按句子重新分段;代码块、列表和台词行原样保留。只改显示,不改存档。', sw(T.auto, (x) => { T.auto = x; rr(); }, '自动分段')),
      T.auto ? sl('per', '每段', '句', 1, 6, 1, (x) => x + '句') : null,
      crow('段首缩进', '正文每一段缩进两个字,像纸书排版。', sw(T.indent, (x) => { T.indent = x; paint(); flash(); }, '段首缩进')), prev),
      h('div', 'dm-bh', null, h('h2', '', null, '皮肤')), sk[1].lastChild];
  }
  function bModel(ctx, st, rr) {
    const v = st.vals;
    return [bh('模型'),
      h('div', 'dsh-tavern-gs-card dm-bcard dm-prov', null, h('b', '', null, 'DeepSeek ', h('i', 'dm-dot', { style: { background: v.provKey ? '#2ba55a' : '#e5484d' }, title: v.provKey ? '已配置' : '未配置密钥' })), btn('编辑', () => ctx.toast('演示:提供商编辑'))),
      dash('添加模型提供商', () => ctx.toast('演示:添加模型提供商')),
      h('h2', 'dm-bh2', null, '决策模型'),
      crow('决策模型', '', sel([['gemini-decision-2', 'gemini-decision-2'], ['ds-decision', 'deepseek-decision']], v.decision || 'gemini-decision-2', (x) => { v.decision = x; flash(); }, '决策模型')),
      h('div', 'dm-bsub2', null, '模型与连接'),
      crow('服务提供方', '', sel([['gemini', 'Google Gemini'], ['ds', 'DeepSeek'], ['openai', 'OpenAI 兼容']], v.bprov || 'gemini', (x) => { v.bprov = x; flash(); }, '服务提供方')),
      crow('模型名称', '', inp(v.decision || 'gemini-decision-2', (x) => { v.decision = x; flash(); }, { label: '模型名称' })),
      crow('模型能力', '', h('span', '', null, '概率判断、选项判断、评分')),
      crow('API Key', '', inp(v.provKey || '', (x) => { v.provKey = x; rr(); }, { placeholder: '密钥或环境变量名', label: 'API Key' })),
      h('div', 'dm-btns', null, btn('保存连接', () => ctx.toast('已保存连接')), btn('测试连接', () => fakeRun(ctx, '测试连接', ['连接…', '请求示例…'], () => info(ctx, { title: v.provKey ? '连接成功' : '连接失败', rows: v.provKey ? [['延迟', '142 ms']] : [['原因', '缺少 API Key']], note: '演示:没有真的联网。' }))))];
  }
  function bBuiltin(ctx, st, rr) {
    if (st.mod) return secBuiltin(ctx, st, rr);
    return [bh('内置插件', '查看内置部署的插件列表'), h('div', 'dm-bgrid', null, MODS.map((m) => h('div', 'dsh-tavern-gs-card dm-bcard dm-modcard', { onclick: (e) => { if (!e.target.closest('.dm-sw')) { st.mod = m.id; rr(); } } }, h('div', 'dm-modh', null, h('b', '', null, m.name), sw(st.modOn[m.id], (x) => { st.modOn[m.id] = x; flash(); }, m.name)), h('span', 'dm-pts', null, m.sum))))];
  }
  function bTts(ctx, st, rr) {
    const v = st.vals, SV = v.ttsSvc || (v.ttsSvc = { browser: true });
    const list = (items) => items.map(([id, n, ready]) => h('button', 'dm-svc', { type: 'button', onclick: () => { if (ready) return ctx.toast(n + ' 可用'); SV[id] = !SV[id]; ctx.toast(SV[id] ? '演示:已标记 ' + n + ' 为已设置' : n + ' 未设置'); rr(); } }, h('b', '', null, n), h('span', 'dm-pts', null, h('i', 'dm-dot', { style: { background: ready || SV[id] ? '#2ba55a' : 'transparent', border: ready || SV[id] ? '0' : '1.5px solid #8889' } }), ready || SV[id] ? '可用' : '未设置')));
    const cnt = (t, n) => h('h3', 'dm-bh3', null, t, h('small', 'dm-pts', null, ' ' + n));
    return [h('div', 'dm-bh dm-bhtop', null, h('h2', '', null, '语音后端'), sw(v.ttsOn !== false, (x) => { v.ttsOn = x; flash(); }, '启用语音后端')),
      cnt('语音合成', 4), h('div', 'dm-svcs', null, list([['browser', '浏览器朗读', true], ['fish', 'Fish Audio'], ['qwen', '通义千问'], ['azure', 'Azure']])), dash('添加语音合成', () => ctx.toast('演示:添加语音合成服务')),
      cnt('语音识别', 0), dash('添加语音识别', () => ctx.toast('演示:添加语音识别服务')),
      cnt('音乐生成', 1), h('div', 'dm-svcs', null, list([['google', 'Google']])), dash('添加音乐生成', () => ctx.toast('演示:添加音乐生成服务'))];
  }
  function bPlugins(ctx, st, rr) {
    const url = h('input', 'dm-inp', { type: 'text', placeholder: '粘贴插件的 GitHub 地址,例如 https://github.com/作者/仓库', 'aria-label': '插件地址', style: { flex: 1, minWidth: '0' } });
    const fi = h('input', '', { type: 'file', accept: '.zip', hidden: true, onchange: (e) => { const f = e.target.files[0]; if (!f) return; st.plugins.push({ id: 'z' + Date.now(), name: f.name.replace(/\.zip$/i, ''), ver: '本地 ZIP', on: false }); ctx.toast('已添加「' + f.name + '」(演示只登记)'); rr(); } });
    const path = '/home/you/.dsh-tavern/data/plugins';
    return [h('h2', 'dm-bh2 dm-bh2first', null, '酒馆插件'), h('div', 'dsh-tavern-gs-card dm-bcard dm-pl', null,
      h('p', '', null, '插件获取:前往 ', h('a', '', { href: '#', onclick: (e) => { e.preventDefault(); ctx.toast('演示:打开 Discord 交流群'); } }, 'Discord 交流群'), '的插件分享,查找社区作者发布的插件及使用说明。'),
      h('p', '', null, '给酒馆加功能:粘贴插件作者的 GitHub 地址,或上传 ZIP 安装包。不支持 SillyTavern 插件。'),
      h('div', 'dm-add dm-add0', null, url, btn('安装', () => { const x = url.value.trim(); if (!/^https:\/\/github\.com\/[^/]+\/[^/]+/.test(x)) return ctx.toast('请填写 GitHub 仓库地址'); st.plugins.push({ id: 'g' + Date.now(), name: x.replace('https://github.com/', ''), ver: 'v1.0.0', on: true }); ctx.toast('已安装,刷新页面后生效'); rr(); }), btn('上传 ZIP', () => fi.click()), fi),
      h('p', 'dm-pts', null, '插件会运行在你的电脑上,只装信任的作者发布的插件。有 Release 时安装最新 Release,否则安装默认分支;连不上 GitHub 时会自动改用 jsDelivr,两边都不通时可以在仓库页面下载 ZIP 后上传。'),
      st.plugins.length ? h('div', 'dm-pllist', null, st.plugins.map((p) => row(p.name + ' ' + p.ver, '', h('span', '', null, p.upd ? btn('更新到 ' + p.upd, () => { p.ver = p.upd; p.upd = ''; ctx.toast('已更新,重启后生效'); rr(); }) : null, sw(p.on, (x) => { p.on = x; flash(); }, p.name), btn('删除', async () => { if (await ctx.confirm('删除插件 ' + p.name + '?')) { st.plugins = st.plugins.filter((q) => q !== p); rr(); } }))))) : h('div', 'dm-emp', null, h('span', 'dm-empi', null, '▭'), h('div', '', null, '还没有插件')),
      h('div', 'dm-plfoot', null, h('span', 'dm-pts dm-path', null, '插件文件夹:' + path), btn('打开插件文件夹', () => info(ctx, { title: '插件文件夹', rows: [['位置', path], ['已装', st.plugins.length + ' 个']], note: '网页演示无法打开本机文件夹。', actions: [['复制路径', () => window.DemoXfer.copy(path, ctx)]] }))))];
  }
  function bAbout(ctx, st) {
    const L = st.vals.aboutLang || 'zh', zh = L === 'zh';
    const link = (t) => h('button', 'dsh-tavern-btn dm-lnk', { type: 'button', onclick: () => ctx.toast('演示:打开 ' + t) }, t + ' ↗');
    const items = [['DeepSeek Harness (DSH)', 'Upstream Runtime', '底层 Agent 与插件运行框架;DSH Tavern 基于其插件与运行时生态构建,Android 早期封装架构参考 DSHA 方案。'], ['dsh-web-mobile', 'MIT · © 2026 mexiaosqwq', '移动端竖屏布局与触控体验适配插件(由 mexiaosqwq 开发,随本 Profile 集成与分发)。', 'https://github.com/mexiaosqwq/dsh-web-mobile'], ['dsh-agy-link', 'MIT', '可选 Antigravity (agy) 接入插件,支持多账号池化、配额监控与浏览器 OAuth 登录。', 'https://github.com/bigmalove/dsh-agy-link'], ['dsh-mnemon', 'MIT', 'DSH 生态记忆与检索侧插件依赖。', 'https://github.com/omdsh-dev/dsh-mnemon'], ['SillyTavern (Macros)', 'AGPL-3.0', '酒馆宏引擎(Macros)语法与行为兼容改编来源。', 'https://github.com/SillyTavern/SillyTavern'], ['ST-Prompt-Template', 'AGPL-3.0', 'EJS / 提示词模板引擎兼容改编来源(由 zonde306 开发)。', 'https://github.com/zonde306/ST-Prompt-Template']];
    return [seg([['zh', '中文'], ['en', 'English']], L, (x) => { st.vals.aboutLang = x; ctx.rerender(); }, '语言'),
      h('div', 'dsh-tavern-gs-card dm-bcard', { style: { marginTop: '10px' } }, h('b', '', { style: { fontSize: '16px' } }, 'DSH Tavern'), h('p', '', null, zh ? '本项目整体按 GNU AGPL-3.0 许可发布,所含各独立子模块与第三方组件分别保留其原有开源许可证。完整对应源码(Corresponding Source)可在下方开源仓库获取。' : 'This project is released as a whole under GNU AGPL-3.0; bundled sub-modules and third-party components keep their original licenses. The Corresponding Source is available in the repository below.'), h('div', 'dm-lnks', null, link('项目仓库'), link('AGPL-3.0 协议'), link('完整第三方清单'), btn('复制声明', () => window.DemoXfer.copy('DSH Tavern · GNU AGPL-3.0', ctx)))),
      h('div', 'dm-bsub2', null, '项目引用与开源致谢'),
      h('div', 'dsh-tavern-gs-card dm-bcard dm-credits', null, items.map(([n, lic, d, u]) => h('div', 'dm-cr', null, h('div', '', null, h('b', '', null, n), ' ', h('small', 'dm-lic', null, lic)), h('div', 'dm-pts', null, d), u ? h('div', 'dm-url', null, u + ' ↗') : null))),
      h('div', 'dm-brow', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, h('span', '', null, '版本 v3.7.0'), btn('检查更新', () => ctx.openModal('update-check', { auto: true })))];
  }
  const SECS_B = { bgeneral: bGeneral, appearance: bAppearance, bmodel: bModel, builtin: bBuiltin, tts: bTts, 'dsh-tavern-plugins': bPlugins, 'dsh-tavern-about': bAbout };
  function simple(title, rows) { return (ctx, st) => [grp(title, '', rows.map((d) => R(ctx, st, d)))]; }
  const SECS = {
    appearance: secAppearance, 'dsh-tavern': secTavern, builtin: secBuiltin, 'dsh-tavern-plugins': secPlugins,
    'dsh-tavern-image': simple('配图', [{ k: 'imgOn', t: 'sw', l: '启用配图', d: true }, { k: 'imgProvider', t: 'menu', l: '配图后端', d: 'comfy', o: [['comfy', 'ComfyUI(本机)'], ['nai', 'NovelAI'], ['openai', 'OpenAI 兼容']] }, { k: 'imgStyle', t: 'menu', l: '默认画风', d: '', o: [['', '跟随角色卡'], ['anime', '动画'], ['paint', '厚涂'], ['none', '无画风']], h: '来自卡 / 素材包 / 配图插件的画风,可按用途分别设。' }, { k: 'imgAuto', t: 'sw', l: '每轮自动生成场景图', d: false }, { k: 'imgKey', t: 'text', l: 'API Key', ph: 'sk-…' }, { k: 'imgTest', t: 'btn', l: '测试连接', bl: '测试', fn: (c) => { const v = c.state.settings.vals; fakeRun(c, '测试连接', ['连接 ' + (v.imgProvider || 'comfy') + '…', '请求示例图…'], () => { const bad = v.imgProvider !== 'comfy' && !(v.imgKey || '').trim(); info(c, { title: bad ? '连接失败' : '连接成功', rows: bad ? [['原因', '缺少 API Key'], ['后端', v.imgProvider]] : [['后端', { comfy: 'ComfyUI 127.0.0.1:8188', nai: 'NovelAI', openai: 'OpenAI 兼容' }[v.imgProvider || 'comfy']], ['延迟', '142 ms'], ['示例图', '512×768 已生成']], note: '演示:结果由填写情况推断,没有真的联网。' }); }); } }]),
    tts: simple('语音后端', [{ k: 'ttsEngine', t: 'menu', l: '语音引擎', d: 'edge', o: [['edge', 'Edge TTS(免费)'], ['fish', 'Fish Audio(付费)'], ['openai', 'OpenAI 兼容'], ['browser', '浏览器朗读']] }, { k: 'ttsKey', t: 'text', l: 'API Key', ph: 'Fish Audio API Key' }, { k: 'ttsLang', t: 'menu', l: '配音语言', d: 'zh', o: [['zh', '中文'], ['en', '英语'], ['ja', '日语']] }, { k: 'ttsAuto', t: 'sw', l: '自动朗读新回复', d: false }, { k: 'ttsTry', t: 'btn', l: '试听', bl: '写一句台词来试听', fn: (c) => { const v = c.state.settings.vals, ss = window.speechSynthesis; if (ss && window.SpeechSynthesisUtterance) { const u = new SpeechSynthesisUtterance('雨声里,门铃响了。'); u.lang = 'zh-CN'; ss.cancel(); ss.speak(u); c.toast('试听中(用浏览器朗读代替 ' + (v.ttsEngine || 'edge') + ')'); } else info(c, { title: '试听', rows: [['引擎', v.ttsEngine || 'edge']], note: '这个浏览器没有语音朗读,演示无法发声。' }); } }]),
    'dsh-local-voice': simple('本地模型', [{ k: 'lvOn', t: 'sw', l: '启用本地语音识别', d: false }, { k: 'lvModel', t: 'menu', l: '模型', d: 'small', o: [['tiny', 'tiny(75 MB)'], ['small', 'small(480 MB)'], ['medium', 'medium(1.5 GB)']] }, { k: 'lvDl', t: 'btn', l: '下载模型', bl: '下载', fn: (c) => { const v = c.state.settings.vals, nm = v.lvModel || 'small'; fakeRun(c, '下载 ' + nm + ' 模型', ['连接下载源…', '下载中…', '校验…'], () => { v.lvDownloaded = nm; info(c, { title: '下载完成', rows: [['模型', nm], ['位置', '~/.dsh-tavern/models/' + nm]], note: '演示:没有真的下载文件。' }); }); } }]),
    pocket: simple('手机访问', [{ k: 'phoneOn', t: 'sw', l: '允许同一网络的手机访问', d: false }, { k: 'phoneToken', t: 'sw', l: '需要访问口令', d: true }, { k: 'phoneAddr', t: 'btn', l: '访问地址 http://192.168.1.20:3000', bl: '显示二维码', fn: (c) => { const v = c.state.settings.vals, url = 'http://192.168.1.20:' + (v.port || 3000) + (v.phoneToken ? '/?t=a1b2c3' : ''); info(c, { title: '手机访问', rows: [['状态', v.phoneOn ? '已开启' : '未开启(先打开上面的开关)'], ['地址', url]], node: qrNode(url), note: '示意二维码,图案不能被扫描。', actions: [['复制地址', () => window.DemoXfer.copy(url, c)]] }); } }]),
    'profile-bridge': simple('酒馆启动器', [{ k: 'port', t: 'num', l: '端口', d: 3000, min: 1 }, { k: 'autoStart', t: 'sw', l: '开机自动启动', d: false }, { k: 'restart', t: 'btn', l: '重启酒馆', bl: '重启', fn: (c) => c.openModal('restarting', { label: '正在重启酒馆服务…', done: '酒馆服务已重启' }) }, { k: 'sw', t: 'btn', l: '切换到另一份酒馆', bl: '切换…', fn: (c) => { const v = c.state.settings.vals; const cur = v.activeProfile || 'main'; const list = [['main', '默认酒馆', '~/.dsh-tavern'], ['test', '测试用酒馆', '~/.dsh-tavern-test']]; info(c, { title: '切换到另一份酒馆', rows: [], node: h('div', '', null, list.map(([id, n, pth]) => h('button', 'dsh-tavern-btn', { type: 'button', style: { display: 'block', width: '100%', textAlign: 'left', margin: '6px 0', minHeight: '48px' }, onclick: () => { v.activeProfile = id; c.toast(id === cur ? '已经是当前酒馆' : '已切换到「' + n + '」,重启后生效'); } }, n + (id === cur ? ' · 当前' : ''), h('small', 'dm-pts', { style: { display: 'block' } }, pth)))) }); } }]),
    template: simple('提示词模板调试', [{ k: 'ejs', t: 'sw', l: '运行 EJS 模板', d: true }, { k: 'ejsCompat', t: 'sw', l: '兼容 SillyTavern 宏', d: true }, { k: 'ejsCache', t: 'sw', l: '缓存已编译模板', d: true }, { k: 'ejsRun', t: 'btn', l: '本局模板命令', bl: '打开', fn: (c) => { const vars = c.data.variables, ta = h('textarea', 'dsh-tavern-input', { rows: 3, style: { width: '100%', fontSize: '16px', boxSizing: 'border-box' } }, ''); ta.value = '现在是 <%= 时间 %>,你有 <%= 金币 %> 枚金币。'; const out = h('pre', '', { style: { whiteSpace: 'pre-wrap', margin: '8px 0 0', padding: '8px', borderRadius: '8px', background: 'var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.15))', minHeight: '40px' } }, ''); const run = () => { out.textContent = ta.value.replace(/<%=\s*([^%]+?)\s*%>/g, (m0, k) => (k in vars ? vars[k] : '〈未定义:' + k + '〉')); }; run(); info(c, { title: 'EJS 命令行与变量', size: 'md', rows: Object.entries(vars).map(([k, v]) => [k, String(v)]), node: h('div', '', { style: { marginTop: '10px' } }, ta, out), actions: [['运行', () => run()]], note: '演示:只支持 <%= 变量 %> 的替换。' }); } }]),
    general: simple('通用', [{ k: 'locale', t: 'menu', l: '界面语言 / Language', d: 'zh-CN', o: [['zh-CN', '简体中文'], ['en', 'English']], after: (v) => ctx0 && ctx0.toast(v === 'en' ? 'Language set (labels stay Chinese in this demo)' : '界面语言:简体中文') }, { k: 'safe', t: 'menu', l: '安全区(刘海/手势条)', d: 'auto', o: [['auto', '自动'], ['on', '始终避让'], ['off', '不避让']] }, { k: 'motion', t: 'menu', l: '动画', d: 'full', o: [['full', '完整'], ['reduced', '减少']] }]),
    'dsh-tavern-about': (ctx) => [grp('关于', '', row('DSH Tavern', '', h('span', 'dm-pts', null, 'v3.7.0')), row('开源协议', '', 'GNU AGPL-3.0'), row('检查更新', '', btn('检查更新', () => ctx.openModal('update-check', { auto: true }))), row('项目引用与免责声明', '', btn('查看', () => ctx.openModal('about'))))],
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

.dm-bcard{padding:0}.dm-bcard>p,.dm-bcard>.dm-btns{margin:0;padding:10px 16px}.dm-bsub{padding:12px 16px 2px;font-size:13px;color:var(--dsw-alias-label-secondary,#888)}
.dm-bh{margin:0 2px 10px}.dm-bh h2,.dm-bh2,.dm-bh3{margin:0;font-size:16px;font-weight:600}.dm-bh p{margin:4px 0 0}.dm-bh2{margin:22px 2px 8px}.dm-bh2first{margin-top:0}.dm-bsub2{font-size:14px;font-weight:600;margin:14px 2px 6px}.dm-bh3{margin:22px 2px 8px;font-size:15px}
.dm-bhtop{display:flex;align-items:center;justify-content:space-between}
.dm-dash{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:40px;margin:8px 0;border:1px dashed var(--dsw-alias-border-l2,#8886);border-radius:12px;background:transparent;color:var(--dsw-alias-label-secondary,inherit);font:inherit;cursor:pointer}.dm-profiles .dm-dash{width:44px;margin:12px 16px;min-height:32px;border-radius:8px}
.dm-brow{padding:12px 4px;border-bottom:1px solid var(--dsw-alias-border-l1,#8883)}.dm-bblock{display:block}.dm-brow .dsh-tavern-settings-title{font-size:14px}
.dm-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:10px}.dm-tile{display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 8px;min-height:44px;border:1px solid var(--dsw-alias-border-l2,#8886);border-radius:12px;background:transparent;color:inherit;font:inherit;cursor:pointer}.dm-tile[aria-pressed=true]{border-color:var(--dsh-tavern-accent,#cc785c);box-shadow:0 0 0 1px var(--dsh-tavern-accent,#cc785c)}
.dm-bcardh{display:flex;align-items:center;justify-content:space-between;padding:12px 16px}
.dm-slrow{display:grid;grid-template-columns:64px 1fr 56px;align-items:center;gap:12px;padding:6px 16px;font-size:14px}.dm-sl small{color:var(--dsw-alias-label-tertiary,#888)}.dm-sval{text-align:right;color:var(--dsw-alias-label-secondary,#888);font-size:13px}.dm-range{width:100%;accent-color:var(--dsh-tavern-accent,#cc785c);min-height:24px}
.dm-bcard .dm-brow{padding:10px 16px;border-bottom:0}.dm-bprev{margin:10px 16px 16px;padding:14px 16px;border-radius:10px;background:var(--dsw-alias-bg-layer-1,rgba(128,128,128,.1))}
.dm-prov{display:flex;align-items:center;justify-content:space-between;padding:12px 16px}.dm-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin:0 4px 0 2px;vertical-align:middle}
.dm-bgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.dm-modcard{padding:14px 16px;cursor:pointer;display:flex;flex-direction:column;gap:6px}.dm-modh{display:flex;justify-content:space-between;align-items:center;gap:8px}
.dm-svcs{border-top:1px solid var(--dsw-alias-border-l1,#8883)}.dm-svc{display:flex;width:100%;justify-content:space-between;align-items:center;min-height:48px;padding:0 2px;border:0;border-bottom:1px solid var(--dsw-alias-border-l1,#8883);background:transparent;color:inherit;font:inherit;cursor:pointer}
.dm-pl{padding:14px 16px}.dm-pl p{margin:0 0 12px;font-size:14px;line-height:1.5}.dm-pl p.dm-pts{font-size:12px}.dm-pl a{color:#1a56db}.dm-add0{padding:0 0 10px}.dm-add0 .dm-inp{min-height:36px}
.dm-emp{text-align:center;padding:36px 0;font-size:14px}.dm-empi{display:inline-flex;width:30px;height:30px;border-radius:50%;align-items:center;justify-content:center;background:var(--dsw-alias-bg-layer-1,#8882);margin-bottom:8px}
.dm-plfoot{display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid var(--dsw-alias-border-l1,#8883);padding-top:12px;margin-top:6px}.dm-path{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dm-lnks{display:flex;flex-wrap:wrap;gap:8px;padding:0 16px 14px}.dm-lnk{color:var(--dsh-tavern-accent,#cc785c)}.dm-bcard>.dm-lnks{padding-top:4px}
.dm-credits{padding:4px 16px}.dm-cr{padding:12px 0;border-bottom:1px solid var(--dsw-alias-border-l1,#8883);font-size:13px;line-height:1.5}.dm-cr:last-child{border:0}.dm-lic{color:var(--dsh-tavern-accent,#cc785c)}.dm-url{font-family:ui-monospace,monospace;font-size:12px;color:var(--dsh-tavern-accent,#cc785c);word-break:break-all}
.dm-cfg{margin-left:auto;margin-right:8px;font-size:12px;min-height:28px;padding:0 10px}.dm-btns{display:flex;gap:8px}
@media(max-width:767px){.dm-bgrid{grid-template-columns:1fr}.dm-tiles{gap:6px}.dm-slrow{grid-template-columns:52px 1fr 48px;gap:8px}.dm-plfoot{flex-direction:column;align-items:stretch}}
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
        mdl.el.style.maxWidth = after() ? 'min(1000px,96vw)' : 'min(800px,96vw)'; mdl.el.style.height = after() && phone() ? '92vh' : (after() ? '88vh' : '80vh');
        const old = mdl.body.querySelector('.dm-sbody'), sc = old ? old.scrollTop : 0;
        const body = mdl.body; body.textContent = ''; body.style.padding = '0'; body.style.overflow = 'hidden'; body.style.display = 'flex'; body.style.flexDirection = 'column';
        const q = st.q.trim();
        const A = after(), NV = A ? NAV : NAV_B; if (!NV.some((n) => n[0] === st.sec)) st.sec = A ? 'dsh-tavern' : (st.sec === 'general' ? 'bgeneral' : 'dsh-tavern');
        const navItems = NV.filter((n) => !q || n[1].includes(q));
        const nav = h('nav', 'dm-snav', { 'aria-label': '设置分区' });
        if (after()) nav.append(h('div', 'dm-search dm-search-set', { style: { margin: '4px 4px 8px', minHeight: '40px' } }, ico('search', 15), h('input', '', { type: 'search', placeholder: '搜索设置', value: st.q, 'aria-label': '搜索设置', oninput: (e) => { st.q = e.target.value; const p = e.target.selectionStart; draw(true); const i = mdl.body.querySelector('.dm-snav input'); i.focus(); i.setSelectionRange(p, p); } })));
        for (const [id, label, path] of navItems) nav.append(h('button', '', { type: 'button', 'aria-current': st.sec === id ? 'page' : undefined, onclick: () => { st.sec = id; st.mod = null; st.mobile = 'detail'; draw(); } }, ico2(path), h('span', 't', null, label), after() && phone() ? h('span', '', { style: { marginLeft: 'auto', opacity: .5 } }, ico('right', 14)) : null));
        const c = h('div', 'dsh-tavern-settings-section dsh-tavern-global-settings', { style: { position: 'relative' } });
        const label = (NV.find((n) => n[0] === st.sec) || [])[1];
        if (after()) c.append(h('button', 'dsh-tavern-btn dm-back', { type: 'button', onclick: () => { st.mobile = 'list'; draw(); } }, ico('left', 14), ' 设置'));
        if (A) c.append(h('div', 'dm-top', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, h('h1', '', { style: { margin: 0, fontSize: '18px' } }, label), h('span', 'dm-saved', { role: 'status' }, '')));
        const fn = (A ? SECS : Object.assign({}, SECS, SECS_B))[st.sec];
        if (!A) c.append(h('span', 'dm-saved', { role: 'status', style: { position: 'absolute', right: '16px', top: '4px' } }, ''));
        const hd = mdl.el.querySelector('.demo-md-h'); if (hd) { hd.querySelectorAll('.dm-cfg').forEach((n) => n.remove()); if (!A) hd.insertBefore(btn('打开配置文件', () => info(ctx, { title: '配置文件', rows: [['位置', '~/.dsh-tavern/config.json']], note: '网页演示无法打开本机文件。' }), 'dm-cfg'), hd.querySelector('.demo-md-x')); } let nodes = [];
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
      mdl.el.style.height = after() && phone() ? '92vh' : '88vh'; mdl.el.style.maxWidth = after() ? 'min(1000px,96vw)' : 'min(800px,96vw)';
      const onR = () => { if (document.body.contains(mdl.el)) draw(true); else window.removeEventListener('resize', onR); };
      window.addEventListener('resize', onR);
      // rerender (before/after, theme) rebuilds body through rec.fill(); hook by replacing the body fn
      const rec = ctx._modals && ctx._modals.find((m) => m.el === mdl.el);
      if (rec) { rec.o.body = () => { draw(true); }; rec.fill = () => { rec.foot && 0; draw(true); }; }
      draw();
    },
  });
})();
