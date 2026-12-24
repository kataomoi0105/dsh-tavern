// Tabs: skills (Skill 库), player-personas (人设管理), resources (剧本库).
(function () {
  const DH = window.DemoTabs.h;
  const isAttrs = x => x && typeof x === 'object' && !x.nodeType && !Array.isArray(x);
  const h = (tag, cls, a, ...kids) => isAttrs(cls) ? DH(tag, '', cls, a, ...kids) : isAttrs(a) ? DH(tag, cls, a, ...kids) : DH(tag, cls, null, a, ...kids);
  const btn = (label, cls, onclick, attrs) => h('button', 'dsh-tavern-btn' + (cls ? ' ' + cls : ''), Object.assign({ type: 'button', onclick }, attrs || {}), label);
  const icoBtn = (label, glyph, onclick, cls) => h('button', 'ap-icon-button dsh-card-row-icon' + (cls ? ' ' + cls : ''), { type: 'button', 'aria-label': label, title: label, onclick: e => { e.stopPropagation(); onclick(e); } }, glyph);
  const sw = (on, onclick, label) => h('button', 'dsh-tavern-prompt-state is-toggle ' + (on ? 'on' : 'off'), { type: 'button', role: 'switch', 'aria-checked': on ? 'true' : 'false', 'aria-label': label, title: label, onclick: e => { e.stopPropagation(); onclick(); } }, on ? '开' : '关');
  const sel = (value, options, onchange, label) => h('select', 'dm-select', { 'aria-label': label, onchange: e => onchange(e.target.value) }, options.map(([v, t]) => h('option', { value: v, selected: v === value }, t)));
  const cardName = (ctx, id) => (ctx.data.cards.find(c => c.id === id) || {}).name || id;
  const Q = (el, fn) => el;

  // =============== Skill 库 ===============
  const ROLES = [['card', '卡片 Agent'], ['foreground', '前台'], ['background', '后台']];
  function seedSkills() {
    const sk = (name, source, description, agents, defaultEnabled, content, refs) => ({ name, source, description, agents, defaultEnabled, content: '---\nname: ' + name + '\ndescription: ' + description + '\n---\n' + content, references: refs || [] });
    return {
      skills: [
        sk('image-prompt', 'builtin', '卡片工作台生图，以及创建或修改配图共用人物库与服装库。按实际渠道选择标签、自然语言或结构化提示词。', ['card'], undefined, '# 生图提示词\n\n按渠道选择提示词风格。先查人物库，再查服装库，最后组合。', [{ path: 'references/channels.md', content: '## 渠道\n- 标签式\n- 自然语言\n- 结构化' }]),
        sk('stcontext-preset', 'builtin', '在卡片工作台诊断 STcontext 正文生成器与 SillyTavern 预设的兼容问题，区分酒馆共享库和插件导入库。', ['card'], undefined, '# 预设兼容诊断\n\n1. 读取预设\n2. 对照 STcontext 支持的宏\n3. 列出不支持项'),
        sk('冷峻悬疑文风', 'user', '短句、留白、少形容词，适合侦探与悬疑题材。', ['foreground'], true, '# 冷峻悬疑文风\n\n多用短句，让动作替代心理描写。'),
        sk('细腻日常文风', 'user', '关注光线、气味和小动作，节奏舒缓。', ['foreground'], false, '# 细腻日常文风\n\n每段至少一处感官细节。'),
        sk('剧情摘要', 'user', '后台整理每轮剧情要点，更新变量与时间线。', ['background'], undefined, '# 剧情摘要\n\n只记录事实，不加评论。'),
      ], opened: null, draft: null, preview: false, notice: '',
    };
  }
  const SK = ctx => (ctx.state.skillsArea = ctx.state.skillsArea || seedSkills());
  const inRole = (sk, g) => sk.agents.includes(g);
  const body = t => t.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '');
  const md = text => h('div', 'dsh-skill-document-md', body(text).split('\n').map(l => l.startsWith('# ') ? h('h3', null, l.slice(2)) : l.startsWith('## ') ? h('h4', null, l.slice(3)) : l.trim() ? h('p', null, l) : null));

  function importSkill(ctx) {
    const i = h('input', '', { type: 'file', accept: '.md', style: { display: 'none' } });
    i.onchange = () => { const f = i.files && i.files[0]; i.remove(); if (!f) return; const r = new FileReader(); r.onload = () => { const s = SK(ctx), tx = String(r.result), nm = (tx.match(/^name:\s*(.+)$/m) || [])[1] || f.name.replace(/\.md$/i, ''), ds = (tx.match(/^description:\s*(.+)$/m) || [])[1] || ''; s.items.push({ name: nm.trim(), source: 'user', description: ds.trim(), agents: ['foreground'], defaultEnabled: false, content: tx, references: [] }); ctx.toast('已导入 Skill「' + nm.trim() + '」(.zip 压缩包演示不解析)'); ctx.rerender(); }; r.readAsText(f); };
    document.body.append(i); i.click();
  }
  function renderSkills(root, ctx) {
    root.textContent = '';
    const s = SK(ctx), after = ctx.isAfter();
    if (s.opened) return renderSkillDetail(root, ctx, s, after);
    const setAgents = (sk, agents) => { sk.agents = agents; ctx.rerender(); };
    const headBtns = [btn(after ? '导入' : '导入 Skill', '', () => importSkill(ctx), { title: '导入 SKILL.md，或包含 SKILL.md 与 references/ 的文件夹压缩包' }), btn('刷新', '', () => { ctx.toast('已刷新'); })];
    const rowOf = (sk, group) => {
      const open = () => { s.opened = sk; s.draft = null; ctx.rerender(); };
      const defaultSw = group === 'foreground' && typeof sk.defaultEnabled === 'boolean' ? h('div', 'dsh-tavern-skill-default', h('label', null, '新游戏默认开启'), sw(sk.defaultEnabled, () => { sk.defaultEnabled = !sk.defaultEnabled; s.notice = '已保存，新游戏生效'; ctx.rerender(); }, sk.name + '：新游戏默认开启')) : null;
      const del = sk.source !== 'builtin' ? btn('删除', 'danger', async () => { if (await ctx.confirm('删除 Skill「' + sk.name + '」？')) { s.skills = s.skills.filter(x => x !== sk); ctx.rerender(); } }) : null;
      const assign = after
        ? h('div', 'dm-roles', { role: 'group', 'aria-label': '用途' }, ROLES.map(([r, l]) => h('button', 'dm-role' + (inRole(sk, r) ? ' on' : ''), { type: 'button', 'aria-pressed': inRole(sk, r) ? 'true' : 'false', disabled: sk.agents.length === 1 && inRole(sk, r), onclick: () => setAgents(sk, inRole(sk, r) ? sk.agents.filter(x => x !== r) : sk.agents.concat(r)) }, l)))
        : h('details', 'dsh-tavern-skill-options', h('summary', null, '调整用途'), h('div', 'dsh-tavern-skill-assignments', ROLES.map(([r, l]) => h('label', null, h('input', { type: 'checkbox', checked: inRole(sk, r), disabled: sk.agents.length === 1 && inRole(sk, r), onchange: e => setAgents(sk, e.target.checked ? sk.agents.concat(r) : sk.agents.filter(x => x !== r)) }), l))));
      const dragging = {};
      return h('section', 'dsh-tavern-skill-row', { draggable: after ? null : 'true', ondragstart: e => { e.dataTransfer.setData('text/plain', sk.name); s.drag = { name: sk.name, group }; }, ondragend: () => { s.drag = null; } },
        h('div', 'dsh-tavern-resource-group-title', after ? null : h('span', 'dsh-tavern-skill-grip', { 'aria-hidden': 'true' }, '⠿'), h('button', 'dsh-tavern-resource-name dsh-tavern-resource-open', { type: 'button', onclick: open }, sk.name), h('span', 'dsh-tavern-resource-meta', sk.source === 'builtin' ? '内置' : '自定义'), del),
        h('button', 'dsh-tavern-question-sub dsh-tavern-skill-description', { type: 'button', onclick: open }, sk.description), defaultSw, assign);
    };
    const groupEl = ([g, title]) => {
      const items = s.skills.filter(sk => inRole(sk, g));
      return h('details', 'dsh-tavern-skill-group', { open: true, ondragover: e => { if (s.drag) e.preventDefault(); }, ondrop: e => { e.preventDefault(); const d = s.drag; if (!d || d.group === g) return; const sk = s.skills.find(x => x.name === d.name); sk.agents = Array.from(new Set(sk.agents.filter(r => r !== d.group).concat(g))); s.drag = null; ctx.rerender(); } },
        h('summary', null, title, h('span', 'dsh-tavern-skill-count', items.length)), items.length ? items.map(sk => rowOf(sk, g)) : h('div', 'dsh-tavern-skill-empty', '拖动 Skill 到这里'));
    };
    if (after) {
      const f = s.filter || 'foreground';
      const list = s.skills.filter(sk => inRole(sk, f));
      return root.append(h('div', 'dsh-tavern-resources dsh-tavern-skills dm-skills-after',
        h('div', 'dsh-tavern-status-head', h('div', 'dsh-tavern-status-title', 'Skill 库'), h('span', 'dsh-tavern-spacer'), headBtns[0]),
        h('div', 'dm-seg', { role: 'tablist' }, ROLES.map(([g, t]) => h('button', 'dm-seg-b' + (g === f ? ' on' : ''), { type: 'button', role: 'tab', 'aria-selected': g === f ? 'true' : 'false', onclick: () => { s.filter = g; ctx.rerender(); } }, t, h('span', 'dm-seg-n', s.skills.filter(sk => inRole(sk, g)).length)))),
        s.notice ? h('p', 'dsh-tavern-question-sub', { role: 'status' }, s.notice) : null,
        h('div', 'dsh-tavern-resource-body', list.length ? list.map(sk => rowOf(sk, f)) : h('div', 'dsh-tavern-skill-empty', '这里还没有 Skill；在其他分组的 Skill 上点本组名称即可加入'))));
    }
    root.append(h('div', 'dsh-tavern-resources dsh-tavern-skills',
      h('div', 'dsh-tavern-status-head', h('div', 'dsh-tavern-status-title', 'Skill 库'), headBtns),
      h('p', 'dsh-tavern-question-sub', '拖动 Skill 调整用途，不需要的 Skill 可直接删除。'),
      s.notice ? h('p', 'dsh-tavern-question-sub', { role: 'status' }, s.notice) : null,
      h('div', 'dsh-tavern-resource-body', ROLES.map(groupEl), s.skills.length ? null : h('div', 'dsh-tavern-status-empty', '还没有 Skill'))));
  }
  function renderSkillDetail(root, ctx, s, after) {
    const o = s.opened, d = s.draft || o;
    const edit = (label, value, on) => h('textarea', 'dsh-skill-editor', { 'aria-label': label, spellcheck: 'false', oninput: e => on(e.target.value) }, value);
    const editing = !!s.draft;
    root.append(h('div', 'dsh-tavern-resources dsh-tavern-skills',
      h('div', 'dsh-tavern-status-head dsh-skill-toolbar', btn('← 返回', '', async () => { if (s.draft && !(await ctx.confirm('放弃未保存的修改？'))) return; s.draft = null; s.opened = null; ctx.rerender(); }), h('div', 'dsh-tavern-status-title', o.name), h('span', 'dsh-tavern-spacer'),
        editing ? [btn(s.preview ? '继续编辑' : '预览', '', () => { s.preview = !s.preview; ctx.rerender(); }), btn('取消', '', () => { s.draft = null; ctx.rerender(); }), btn('保存', 'primary', () => { Object.assign(o, JSON.parse(JSON.stringify(s.draft))); s.draft = null; ctx.toast('已保存'); ctx.rerender(); })]
          : btn('编辑', '', () => { s.preview = false; s.draft = JSON.parse(JSON.stringify(o)); ctx.rerender(); })),
      h('div', 'dsh-tavern-resource-body dsh-tavern-skill-content', h('article', 'dsh-skill-document', editing && !s.preview ? edit('Skill 正文', d.content, v => (s.draft.content = v)) : md(d.content)),
        d.references.map((r, i) => h('details', 'dsh-skill-reference', h('summary', null, r.path), h('div', 'dsh-skill-document', editing && !s.preview ? edit(r.path, r.content, v => (s.draft.references[i].content = v)) : md(r.content)))))));
  }

  // =============== 人设管理 ===============
  function seedPersonas(ctx) {
    return { items: [{ id: 'u1', name: '旅人', description: '{{user}} 是一名刚到雾港的年轻人，带着一只旧皮箱。' }, { id: 'u2', name: '阿澈', description: '{{user}} 是沉默寡言的前军医，随身带着一把旧手术刀。' }, { id: 'u3', name: '旅行医师', description: '{{user}} 是一名旅行医师，曾在 {{char}} 的家乡行医。' }], defaultId: 'u1', cardDefaults: { c1: 'u2', c3: 'u1' }, query: '', draft: null, notice: '' };
  }
  const PP = ctx => (ctx.state.personasArea = ctx.state.personasArea || seedPersonas(ctx));
  function renderPersonas(root, ctx) {
    root.textContent = '';
    const s = PP(ctx), after = ctx.isAfter();
    const saved = s.draft && s.items.find(i => i.id === s.draft.id);
    const dirty = s.draft && (!saved || s.draft.name !== saved.name || s.draft.description !== saved.description);
    const feedback = () => s.notice ? h('div', 'dsh-tavern-gs-notice', { role: 'status' }, s.notice) : null;
    if (s.draft) {
      const dr = s.draft;
      const saveB = btn('保存设定', 'primary', null, { type: 'submit', disabled: !dirty || !dr.name.trim() });
      const upd = () => { saveB.disabled = !(!saved || dr.name !== saved.name || dr.description !== saved.description) || !dr.name.trim(); };
      const back = async () => { if (dirty && (saved || dr.name.trim() || dr.description.trim()) && !(await ctx.confirm('返回列表会丢弃这次修改。'))) return; s.draft = null; s.notice = ''; ctx.rerender(); };
      const bound = Object.entries(s.cardDefaults).filter(([, id]) => id === dr.id).map(([c]) => c);
      const choices = ctx.data.cards.filter(c => s.cardDefaults[c.id] !== dr.id);
      const bind = async cid => { if (!cid) return; const old = s.items.find(i => i.id === s.cardDefaults[cid]); if (old && !(await ctx.confirm('「' + cardName(ctx, cid) + '」当前使用「' + old.name + '」。换为「' + saved.name + '」？'))) return ctx.rerender(); s.cardDefaults[cid] = dr.id; ctx.rerender(); };
      return root.append(h('section', 'fork-tab-scroll dsh-wbd-detail-scroll', { 'aria-label': '人设管理' }, h('div', 'ap-ui dsh-wbd-detail dsh-tavern-player-personas',
        h('div', 'ap-subhead dm-subhead', h('button', 'ap-icon-button', { type: 'button', 'aria-label': '返回', onclick: back }, '←'), h('span', 'dm-subpar', '人设管理'), h('b', null, saved ? saved.name : '新建玩家设定')),
        feedback(),
        h('form', 'dsh-tavern-player-persona-form', { onsubmit: e => { e.preventDefault(); if (saveB.disabled) return; if (saved) Object.assign(saved, { name: dr.name, description: dr.description }); else { dr.id = 'u' + Date.now(); s.items.push(Object.assign({}, dr)); } s.draft = s.items.find(i => i.id === dr.id); s.notice = '已保存'; ctx.rerender(); } },
          h('label', null, '名称', h('input', { type: 'text', value: dr.name, maxlength: 80, oninput: e => { dr.name = e.target.value; upd(); } })),
          h('label', null, '设定描述', h('textarea', { rows: 4, maxlength: 16000, placeholder: '例如：{{user}} 是一名旅行医师，曾在 {{char}} 的家乡行医。', oninput: e => { dr.description = e.target.value; upd(); } }, dr.description)),
          h('div', 'dsh-tavern-player-persona-actions', saveB, saved ? btn('删除设定', 'danger', async () => { if (await ctx.confirm('删除「' + saved.name + '」？删除后将解除全局默认和人物卡绑定。已有对局仍使用存档中的人设。')) { s.items = s.items.filter(i => i !== saved); if (s.defaultId === saved.id) s.defaultId = ''; Object.keys(s.cardDefaults).forEach(k => s.cardDefaults[k] === saved.id && delete s.cardDefaults[k]); s.draft = null; s.notice = '已删除'; ctx.rerender(); } }) : null)),
        saved ? h('div', 'dm-section', h('h3', 'dm-sec-h', '全局'), h('div', 'dm-switchrow', h('span', null, '🌐 设为全局默认'), sw(s.defaultId === saved.id, () => { s.defaultId = s.defaultId === saved.id ? '' : saved.id; ctx.rerender(); }, '设为全局默认')), after ? null : h('small', 'dm-hint', '人物卡没有单独绑定时，对局会使用这套人设，并将人设名称填入玩家称呼。全局默认只能选一套。')) : null,
        saved ? h('div', 'dm-section', h('h3', 'dm-sec-h', '人物卡', h('span', 'dm-count', bound.length)),
          bound.length ? h('ul', 'dsh-wbd-cards', { 'aria-label': '已绑定的人物卡' }, bound.map(c => h('li', 'dsh-wbd-card', h('span', 'dsh-wbd-card-link', h('span', 'dsh-wbd-card-name', cardName(ctx, c))), icoBtn('解绑「' + cardName(ctx, c) + '」', '×', () => { delete s.cardDefaults[c]; ctx.rerender(); })))) : null,
          h('select', 'dm-select', { 'aria-label': '绑定人物卡', onchange: e => bind(e.target.value) }, h('option', { value: '' }, '绑定人物卡'), choices.map(c => h('option', { value: c.id }, c.name + (s.cardDefaults[c.id] ? '（已绑定 ' + s.items.find(i => i.id === s.cardDefaults[c.id]).name + '）' : ''))))) : null)));
    }
    const needle = s.query.trim().toLowerCase();
    const shown = s.items.filter(i => i.name.toLowerCase().includes(needle));
    const counts = {}; Object.values(s.cardDefaults).forEach(id => (counts[id] = (counts[id] || 0) + 1));
    const edit = i => { s.draft = Object.assign({}, i); s.notice = ''; ctx.rerender(); };
    const list = !s.items.length ? h('div', 'dsh-tavern-status-empty', '还没有玩家设定') : !shown.length ? h('div', 'dsh-tavern-status-empty', '没有匹配的结果 ', btn('清空', '', () => { s.query = ''; ctx.rerender(); }))
      : h('ul', 'ap-pack-list dsh-tavern-wblib-list', { 'aria-label': '玩家设定' }, shown.map(i => {
        const n = counts[i.id] || 0;
        return h('li', 'ap-pack-row dsh-tavern-wblib-row is-openable', { onclick: () => edit(i) },
          after ? h('span', 'dm-avatar', i.name.slice(0, 1)) : null,
          h('span', 'ap-pack-title', h('button', 'ap-pack-name', { type: 'button', 'aria-label': '打开 ' + i.name, onclick: e => { e.stopPropagation(); edit(i); } }, i.name), after ? h('small', 'dm-desc', i.description) : null),
          i.id === s.defaultId ? h('span', 'dsh-tavern-wblib-where', after ? '★ 全局默认' : '全局默认') : null,
          n ? h('span', 'dsh-tavern-wblib-count', '绑定 ' + n + ' 张人物卡') : null);
      }));
    const search = h('input', 'dm-search', { type: 'search', placeholder: '搜索人设', 'aria-label': '搜索人设', value: s.query, oninput: e => { s.query = e.target.value; const pos = e.target.selectionStart; ctx.rerender(); const n = root.querySelector('.dm-search'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } } });
    root.append(h('section', 'fork-tab-scroll dsh-tavern-wblib', { 'aria-label': '人设管理' }, h('div', 'ap-ui ap-library',
      h('header', 'ap-head', h('h2', null, '人设管理')),
      h('div', 'ap-pack-toolbar dm-toolbar', search, btn(after ? '＋ 新建' : '新建玩家设定', after ? 'primary' : '', () => { s.draft = { name: '', description: '' }; s.notice = ''; ctx.rerender(); })),
      feedback(), list)));
  }

  // =============== 剧本库 ===============
  function seedRes() {
    const mk = (title, kind, tag, chapters, chars, text, extra) => Object.assign({ path: kind + '/' + title + '.txt', title, kind, tag, chapterCount: chapters, sourceChars: chars, text, boundCard: '', styleCards: [], global: false }, extra || {});
    return {
      items: [
        mk('雾港纪事（小说）', 'novels', '悬疑', 42, 186000, '第一章 雨夜\n\n雾港的雨下了三天。码头尽头的灯塔在雨里只剩一团模糊的光，像一枚被水泡软的月亮。\n\n他把皮箱放在柜台上，没有说话。', { styleCards: ['c1'], global: true }),
        mk('白鹭号航行日志', 'scripts', '科幻', 18, 64000, '第一幕 跃迁前十分钟\n\n舰桥的警报灯无声地闪烁。副舰长抬起头，看见领航员正盯着一份不该出现的星图。', { boundCard: 'c2' }),
        mk('山茶屋四季大纲', 'outlines', '日常', 0, 8200, '春：第一位客人带来一包种子。\n夏：祭典前夜的雨。\n秋：旧友的来信。\n冬：关店前的最后一壶茶。'),
        mk('旧港口线索表', 'outlines', '悬疑', 0, 3100, '线索一：怀表停在 3:17。\n线索二：账本缺页。\n线索三：灯塔守夜人失踪。'),
      ],
      tags: ['悬疑', '科幻', '日常'], query: '', tagFilter: '', sort: 'name', reversed: false, opened: null, reading: false, page: 1, notice: '',
      reader: { fontSize: 16, lineHeight: 1.8, typo: false },
    };
  }
  const RS = ctx => (ctx.state.resourcesArea = ctx.state.resourcesArea || seedRes());
  const chars = n => !n ? '' : n >= 10000 ? (n / 10000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + ' 万字' : n.toLocaleString('zh-CN') + ' 字';
  const stats = it => [it.chapterCount ? '共 ' + it.chapterCount + ' 章' : '', it.sourceChars ? it.sourceChars.toLocaleString('zh-CN') + ' 字' : ''].filter(Boolean).join(' · ');
  const KIND = { novels: '小说', scripts: '剧本', outlines: '大纲' };

  function menuPop(label, items) {
    const pop = h('div', 'dm-pop', { role: 'menu', hidden: true }, items.map(it => it === 'sep' ? h('div', 'ap-menu-sep', { role: 'separator' }) : h('button', 'dm-pop-i' + (it.danger ? ' danger' : ''), { type: 'button', role: 'menuitem', onclick: e => { e.stopPropagation(); pop.hidden = true; it.on(); } }, it.label)));
    const t = icoBtn(label, '⋯', e => { document.querySelectorAll('.dm-pop').forEach(p => p !== pop && (p.hidden = true)); pop.hidden = !pop.hidden; }, 'dm-more');
    t.setAttribute('aria-haspopup', 'menu');
    return h('span', 'dm-popwrap', t, pop);
  }
  if (!window.__dmPopClose) { window.__dmPopClose = 1; document.addEventListener('click', () => document.querySelectorAll('.dm-pop').forEach(p => (p.hidden = true))); }

  function importNovel(ctx) {
    const i = h('input', '', { type: 'file', accept: '.txt,.md,.jsonl', style: { display: 'none' } });
    i.onchange = () => { const f = i.files && i.files[0]; i.remove(); if (!f) return; const r = new FileReader(); r.onload = () => { const s = RS(ctx), t = f.name.replace(/\.[^.]+$/, ''), tx = String(r.result); s.items.unshift({ path: 'novels/' + f.name, title: t, kind: 'novels', tag: '导入', chapterCount: Math.max(1, (tx.match(/^第.{1,6}[章回幕]/gm) || []).length), sourceChars: tx.length, text: tx, boundCard: '', styleCards: [], global: false }); ctx.toast('已导入「' + t + '」(' + tx.length + ' 字)'); ctx.rerender(); }; r.readAsText(f); };
    document.body.append(i); i.click();
  }
  function renderResources(root, ctx) {
    root.textContent = '';
    const s = RS(ctx), after = ctx.isAfter();
    const item = s.opened && s.items.find(i => i.path === s.opened);
    const rename = async it => { const n = window.prompt('重命名文件', it.title); if (n) { it.title = n; ctx.rerender(); } };
    const del = async it => { const style = it.global || it.styleCards.length; if (await ctx.confirm('删除剧本“' + it.title + '”？' + (style ? '工作版和原版都会删除，并解除文风参考绑定。' : '工作版和原版都会删除。'))) { s.items = s.items.filter(x => x !== it); if (s.opened === it.path) s.opened = null; ctx.rerender(); } };
    const mention = it => { const c = ctx.state.chat = ctx.state.chat || { input: '' }; c.input = (c.input ? c.input + '\n' : '') + '@「' + it.title + '」 '; ctx.toast('已引用「' + it.title + '」到输入框'); ctx.rerender(); };
    if (item && s.reading) return renderReader(root, ctx, s, item, after);
    if (item) return renderResDetail(root, ctx, s, item, after, { rename, del, mention });

    const sorters = { name: (a, b) => a.title.localeCompare(b.title, 'zh'), size: (a, b) => a.sourceChars - b.sourceChars, kind: (a, b) => a.kind.localeCompare(b.kind) };
    let vis = s.items.filter(i => (!s.query || i.title.toLowerCase().includes(s.query.toLowerCase())) && (!s.tagFilter || (s.tagFilter === '__none' ? !i.tag : i.tag === s.tagFilter)));
    vis.sort(sorters[s.sort]); if (s.reversed) vis.reverse();
    const search = h('input', 'dm-search', { type: 'search', placeholder: '搜索', 'aria-label': '搜索', value: s.query, oninput: e => { s.query = e.target.value; const pos = e.target.selectionStart; ctx.rerender(); const n = root.querySelector('.dm-search'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } } });
    const tagSel = sel(s.tagFilter, [['', '全部'], ...s.tags.map(t => [t, t]), ['__none', '未分组']], v => { s.tagFilter = v; ctx.rerender(); }, '按分组筛选');
    const sortSel = sel(s.sort, [['name', '名称'], ['size', '字数'], ['kind', '类型']], v => { s.sort = v; ctx.rerender(); }, '排序');
    const revB = btn(s.reversed ? '倒序' : '正序', '', () => { s.reversed = !s.reversed; ctx.rerender(); });
    const importB = after ? btn('＋ 导入', 'primary', () => importNovel(ctx)) : icoBtn('导入小说或剧本', '⤓', () => importNovel(ctx));
    const rowEl = it => {
      const bound = it.boundCard ? cardName(ctx, it.boundCard) : '';
      const open = () => { s.opened = it.path; s.reading = false; ctx.rerender(); };
      const badges = [it.global ? h('span', 'dsh-tavern-script-badge is-global', { title: '当前设为全局默认文风参考' }, '全局文风') : null, bound ? h('span', 'dsh-tavern-script-badge is-script', '剧本 · ' + bound) : null, it.styleCards.length ? h('span', 'dsh-tavern-script-badge is-style', it.styleCards.length === 1 ? '文风 · ' + cardName(ctx, it.styleCards[0]) : '文风 · ' + it.styleCards.length + ' 张卡') : null];
      return h('li', 'ap-pack-row dsh-tavern-wblib-row dsh-tavern-script-row is-openable', { onclick: e => { if (!e.target.closest('button,[role=menu]')) open(); } },
        after ? h('span', 'dm-kind dm-kind-' + it.kind, KIND[it.kind]) : null,
        h('span', 'ap-pack-title', h('button', 'ap-pack-name', { type: 'button', title: it.title, 'aria-label': '打开 ' + it.title, onclick: e => { e.stopPropagation(); open(); } }, it.title), badges),
        h('span', 'dsh-tavern-wblib-count', { title: stats(it) }, it.chapterCount ? it.chapterCount + ' 章' : chars(it.sourceChars)),
        menuPop('更多操作：' + it.title, [{ label: '打开', on: open }, { label: '查看完整内容', on: () => { s.opened = it.path; s.reading = true; s.page = 1; ctx.rerender(); } }, { label: '在对话中引用', on: () => mention(it) }, { label: '重命名', on: () => rename(it) }, 'sep', { label: '删除…', danger: true, on: () => del(it) }]));
    };
    const list = !s.items.length ? h('div', 'dsh-tavern-status-empty', '还没有剧本') : !vis.length ? h('div', 'dsh-tavern-status-empty', '没有匹配的剧本') : h('ul', 'ap-pack-list dsh-tavern-wblib-list dsh-tavern-script-list', { 'aria-label': '剧本' }, vis.map(rowEl));
    const guide = h('span', 'dm-popwrap', h('button', 'ap-icon-button dm-q', { type: 'button', 'aria-label': '剧本库说明', onclick: e => { e.stopPropagation(); g.hidden = !g.hidden; } }, '?'),
      h('div', 'dm-pop dm-guide', { hidden: true }, h('b', null, '剧本库'), h('ol', null, h('li', null, h('b', null, '剧本绑定'), ' 一对一绑定到人物卡。绑定后，新开的游玩按剧本分段推进剧情。'), h('li', null, h('b', null, '文风参考'), ' 可设为全局默认，或单独绑定给多张人物卡。每轮用当前输入和前情做 BM25 关键词匹配，选取最相关的一段原文交给正文模型模仿文风，无需额外调用模型。')), h('ul', null, h('li', null, '自由游玩、剧本游玩和纯净写作均可使用文风参考。'), h('li', null, '人物卡详情里也可单独切换文风参考（选书、沿用全局默认或关闭）。'))));
    const g = guide.querySelector('.dm-guide');
    root.append(h('div', 'fork-tab-scroll dsh-tavern-wblib dsh-tavern-script-lib', h('div', 'ap-ui ap-library',
      h('header', 'ap-head', h('h2', null, '剧本库', after ? null : guide)),
      h('div', 'ap-pack-toolbar dm-toolbar', search, tagSel, sortSel, revB, importB),
      list)));
  }

  function renderResDetail(root, ctx, s, it, after, fx) {
    const bound = it.boundCard;
    const availCards = ctx.data.cards.filter(c => !ctx.state.resourcesArea.items.some(x => x.boundCard === c.id));
    const otherGlobal = s.items.find(x => x.global && x !== it);
    const cardLi = (cid, onX, label) => h('li', 'dsh-wbd-card', h('span', 'dsh-wbd-card-link', '🗂 ', h('span', 'dsh-wbd-card-name', cardName(ctx, cid))), icoBtn(label + '「' + cardName(ctx, cid) + '」', '×', onX));
    const addSel = (label, choices, on) => h('select', 'dm-select', { 'aria-label': label, onchange: e => on(e.target.value) }, h('option', { value: '' }, '绑定人物卡'), choices.map(c => h('option', { value: c.id }, c.name)));
    const sec = (title, meta, help, ...kids) => h('div', 'dm-section', h('h3', 'dm-sec-h', title, meta ? h('span', 'dm-count', meta) : null, after && help ? h('span', 'dm-help', { tabindex: 0, title: help, 'aria-label': help }, '?') : null), after ? null : h('small', 'dm-hint', help), kids);
    const excerpt = it.text.length > 320 ? it.text.slice(0, 320) + '…' : it.text;
    const read = () => { s.reading = true; s.page = 1; ctx.rerender(); };
    root.append(h('div', 'fork-tab-scroll dsh-wbd-detail-scroll', h('section', 'ap-ui dsh-wbd-detail dsh-script-detail', { 'aria-label': it.title },
      h('header', 'dsh-wbd-head', h('div', 'dsh-card-title-row',
        h('button', 'ap-icon-button dsh-card-back', { type: 'button', 'aria-label': '返回剧本库', title: '返回剧本库', onclick: () => { s.opened = null; ctx.rerender(); } }, '←'),
        h('h2', 'dsh-card-name', h('span', 'dsh-card-name-text', { title: it.title }, it.title), icoBtn('重命名', '✎', () => fx.rename(it), 'dsh-card-rename')),
        menuPop(it.title + ' 操作', [{ label: '查看完整内容', on: read }, { label: '在对话中引用', on: () => fx.mention(it) }, { label: '重命名文件…', on: () => fx.rename(it) }, 'sep', { label: '删除剧本…', danger: true, on: () => fx.del(it) }])),
        stats(it) ? h('p', 'dsh-wbd-sub', stats(it)) : null,
        h('div', 'dsh-script-detail-tags', after ? h('span', 'dm-kind dm-kind-' + it.kind, KIND[it.kind]) : null, h('select', 'dm-select', { 'aria-label': '分组', onchange: e => { it.tag = e.target.value; ctx.rerender(); } }, [['', '未分组'], ...s.tags.map(t => [t, t])].map(([v, t]) => h('option', { value: v, selected: v === it.tag }, t))))),
      sec('剧本绑定', bound ? '已绑定' : 0, '绑定后，新开的游玩按剧本分段推进；一本剧本只能绑定一张人物卡。',
        bound ? h('ul', 'dsh-wbd-cards', { 'aria-label': '已绑定剧本的人物卡' }, cardLi(bound, async () => { if (await ctx.confirm('解除剧本《' + it.title + '》与人物卡“' + cardName(ctx, bound) + '”的绑定吗？')) { it.boundCard = ''; ctx.rerender(); } }, '解绑')) : addSel('绑定剧本人物卡', availCards, v => { if (v) { it.boundCard = v; ctx.rerender(); } })),
      sec('文风参考', [it.global ? '全局默认' : '', it.styleCards.length ? it.styleCards.length + ' 张卡' : ''].filter(Boolean).join(' · '), '每轮用当前输入和前情做 BM25 关键词匹配，选取最相关的一段原文供正文模仿文风，无需额外调用模型。自由游玩、剧本游玩和纯净写作均可使用。',
        h('div', 'dm-switchrow', h('span', null, '🌐 设为全局默认'), sw(it.global, () => { if (!it.global) s.items.forEach(x => (x.global = false)); it.global = !it.global; ctx.rerender(); }, '设为全局默认')),
        after ? (otherGlobal && !it.global ? h('small', 'dm-hint', '当前：' + otherGlobal.title) : null) : h('small', 'dm-hint', otherGlobal && !it.global ? '所有沿用全局默认的人物卡都会使用这本书作为文风参考。当前全局默认是「' + otherGlobal.title + '」，开启后将改用本书。' : '所有沿用全局默认的人物卡都会使用这本书作为文风参考。全局默认同时只能设一本。'),
        it.styleCards.length ? h('ul', 'dsh-wbd-cards', { 'aria-label': '已绑定文风参考的人物卡' }, it.styleCards.map(c => cardLi(c, () => { it.styleCards = it.styleCards.filter(x => x !== c); ctx.rerender(); }, '解除文风参考绑定'))) : null,
        addSel('绑定文风参考人物卡', ctx.data.cards.filter(c => !it.styleCards.includes(c.id)), v => { if (v) { it.styleCards.push(v); ctx.rerender(); } })),
      sec('正文内容', it.chapterCount ? '共 ' + it.chapterCount + ' 章' : '', '先查看开头节选，需要浏览完整正文时再打开阅读器（有章节标题时自动按章阅读）。',
        h('div', 'dsh-script-excerpt-card', h('div', 'dsh-script-excerpt-body', { onclick: read }, h('p', 'dsh-script-excerpt-text', excerpt)), h('div', 'dsh-script-excerpt-foot', h('span', 'dsh-script-excerpt-meta', stats(it)), btn('查看完整内容', after ? 'primary' : '', read)))))));
  }

  function renderReader(root, ctx, s, it, after) {
    const rd = s.reader;
    const pages = it.chapterCount || Math.max(1, Math.ceil(it.sourceChars / 7500));
    const unit = it.chapterCount ? '章' : '页';
    const go = n => { s.page = Math.max(1, Math.min(pages, n)); ctx.rerender(); };
    const sample = i => (it.chapterCount ? '第 ' + i + ' 章\n\n' : '') + it.text + '\n\n（demo 示例文本：正文共 ' + pages + ' ' + unit + '，此处仅重复开头节选。）';
    const tool = (l, label, on) => h('button', 'dsh-script-reader-tool', { type: 'button', 'aria-label': label, onclick: on }, l);
    root.append(h('div', 'dsh-tavern-resources dsh-tavern-script-reader',
      h('header', 'ap-ui dsh-script-reader-head', h('div', 'dsh-card-title-row', h('button', 'ap-icon-button dsh-card-back', { type: 'button', 'aria-label': '返回详情', title: '返回详情', onclick: () => { s.reading = false; ctx.rerender(); } }, '←'), h('h2', 'dsh-card-name', h('span', 'dsh-card-name-text', it.title)), h('span', 'dsh-script-reader-count', '第 ' + s.page + ' / ' + pages + ' ' + unit),
        h('button', 'dsh-script-reader-tool' + (rd.typo ? ' active' : ''), { type: 'button', 'aria-pressed': rd.typo ? 'true' : 'false', title: '阅读排版设置', onclick: () => { rd.typo = !rd.typo; ctx.rerender(); } }, 'Aa')),
        rd.typo ? h('div', 'dsh-script-reader-typo', h('span', 'dsh-script-reader-typo-group', '字号', tool('−', '减小字号', () => { rd.fontSize = Math.max(12, rd.fontSize - 1); ctx.rerender(); }), h('span', 'dsh-script-reader-typo-val', rd.fontSize), tool('+', '增大字号', () => { rd.fontSize = Math.min(24, rd.fontSize + 1); ctx.rerender(); })),
          h('span', 'dsh-script-reader-typo-group', '行距', tool('−', '减小行距', () => { rd.lineHeight = Math.max(1.4, Math.round((rd.lineHeight - .1) * 10) / 10); ctx.rerender(); }), h('span', 'dsh-script-reader-typo-val', rd.lineHeight.toFixed(1)), tool('+', '增大行距', () => { rd.lineHeight = Math.min(2.4, Math.round((rd.lineHeight + .1) * 10) / 10); ctx.rerender(); }))) : null),
      h('div', 'dsh-tavern-resource-body dsh-tavern-script-reading-area', { role: 'region', 'aria-label': '剧本正文', tabindex: 0 }, h('pre', 'dsh-tavern-script-preview', { style: { fontSize: rd.fontSize + 'px', lineHeight: rd.lineHeight, whiteSpace: 'pre-wrap' } }, sample(s.page))),
      h('nav', 'dsh-tavern-script-pages', { 'aria-label': '剧本翻页' }, btn('上一' + unit, '', () => go(s.page - 1), { disabled: s.page <= 1 }), h('span', { role: 'status' }, '第 ' + s.page + ' / ' + pages + ' ' + unit), btn('下一' + unit, '', () => go(s.page + 1), { disabled: s.page >= pages }))));
  }

  window.DemoTabs.css(`
.dm-select { min-height: 32px; max-width: 100%; border: 1px solid var(--dsw-alias-border-l2, var(--dsh-ui-border)); border-radius: 6px; background: var(--dsw-specific-input-major, var(--dsh-ui-surface-lowest)); color: var(--dsw-alias-label-primary, var(--dsh-ui-text)); font: inherit; padding: 4px 8px; }
.dm-search { flex: 1; min-width: 120px; min-height: 32px; border: 1px solid var(--dsw-alias-border-l2, var(--dsh-ui-border)); border-radius: 6px; background: var(--dsw-specific-input-major, var(--dsh-ui-surface-lowest)); color: var(--dsw-alias-label-primary, var(--dsh-ui-text)); font: inherit; padding: 4px 8px; }
.dm-toolbar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 8px 0; }
.dm-popwrap { position: relative; display: inline-block; }
.dm-pop { position: absolute; right: 0; top: 100%; z-index: 30; min-width: 150px; padding: 4px; border: 1px solid var(--dsw-alias-border-l2, var(--dsh-ui-border)); border-radius: 8px; background: var(--dsw-specific-input-major, var(--dsh-ui-surface)); color: var(--dsw-alias-label-primary, var(--dsh-ui-text)); box-shadow: 0 8px 24px rgba(0,0,0,.25); }
.dm-pop[hidden] { display: none; }
.dm-pop-i { display: block; width: 100%; text-align: left; border: 0; background: none; color: inherit; font: inherit; padding: 8px 10px; border-radius: 6px; cursor: pointer; }
.dm-pop-i:hover { background: var(--dsh-ui-hover, rgba(128,128,128,.15)); } .dm-pop-i.danger { color: var(--dsh-ui-error, #c0392b); }
.dm-guide { width: 280px; font-size: 12px; font-weight: 400; left: 0; right: auto; padding: 10px; }
.dm-section { padding: 14px 0 4px; } .dm-sec-h { font-size: 14px; margin: 0 0 6px; display: flex; align-items: center; gap: 6px; }
.dm-count { font-size: 11px; opacity: .7; font-weight: 400; } .dm-hint { display: block; opacity: .7; margin: 4px 0 8px; font-size: 12px; }
.dm-switchrow { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 4px 0; }
.dm-subhead { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; } .dm-subpar { opacity: .65; }
.dsh-skill-document-md h3 { margin: 4px 0; font-size: 15px; } .dsh-skill-document-md h4 { margin: 4px 0; } .dsh-skill-document-md p { margin: 4px 0; }
.dsh-tavern-script-row .dm-popwrap, .dsh-tavern-script-row { overflow: visible; }
`);
  window.DemoTabs.afterCss(`
body.demo-after .dm-seg { display: flex; gap: 4px; padding: 4px; margin: 8px 0; border-radius: 12px; background: var(--dsh-ui-surface-sunken); }
body.demo-after .dm-seg-b { flex: 1; min-height: 44px; border: 0; border-radius: 10px; background: transparent; color: var(--dsh-ui-text-secondary); font: inherit; font-weight: 600; cursor: pointer; transition: transform .12s ease; }
body.demo-after .dm-seg-b:active { transform: scale(.97); }
body.demo-after .dm-seg-b.on { background: var(--dsh-ui-surface-lowest); color: var(--dsh-ui-text); box-shadow: 0 1px 3px rgba(0,0,0,.18); }
body.demo-after .dm-seg-n { margin-left: 6px; font-size: 11px; padding: 1px 7px; border-radius: 999px; background: var(--dsh-ui-accent-soft); color: var(--dsh-ui-text); }
body.demo-after .dm-roles { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
body.demo-after .dm-role { min-height: 36px; padding: 0 12px; border: 1px solid var(--dsh-ui-border); border-radius: 999px; background: var(--dsh-ui-surface-lowest); color: var(--dsh-ui-text-secondary); font: inherit; font-size: 12px; cursor: pointer; }
body.demo-after .dm-role.on { background: var(--dsh-ui-accent-soft); border-color: var(--dsh-ui-accent); color: var(--dsh-ui-text); font-weight: 600; }
body.demo-after .dm-role:disabled { opacity: var(--dsh-ui-disabled-opacity, .5); }
body.demo-after .dsh-tavern-skill-row { padding: 12px; margin-bottom: 8px; border: 1px solid var(--dsh-ui-border); border-radius: 14px; background: var(--dsh-ui-surface-lowest); }
body.demo-after .dm-avatar { flex: 0 0 40px; width: 40px; height: 40px; display: grid; place-items: center; border-radius: 12px; background: var(--dsh-ui-accent-soft); color: var(--dsh-ui-text); font-weight: 700; }
body.demo-after .dm-desc { display: block; margin-top: 2px; color: var(--dsh-ui-text-secondary); font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 52vw; }
body.demo-after .dm-kind { flex: 0 0 auto; font-size: 11px; padding: 2px 8px; border-radius: 6px; background: var(--dsh-ui-accent-soft); color: var(--dsh-ui-text); }
body.demo-after .dm-help { display: inline-grid; place-items: center; width: 18px; height: 18px; border-radius: 50%; border: 1px solid var(--dsh-ui-border-strong); background: var(--dsh-ui-surface-lowest); color: var(--dsh-ui-text-secondary); font-size: 11px; cursor: help; }
body.demo-after .dm-q { display: inline-grid; }
body.demo-after .dsh-tavern-btn, body.demo-after .dm-select, body.demo-after .dm-search, body.demo-after .ap-icon-button { min-height: 44px; border-radius: 10px; }
body.demo-after .ap-icon-button { min-width: 44px; }
body.demo-after .dm-search, body.demo-after .dm-select, body.demo-after .dsh-tavern-player-persona-form input, body.demo-after .dsh-tavern-player-persona-form textarea { font-size: 16px; }
body.demo-after .dsh-tavern-prompt-state.is-toggle { min-height: 44px; min-width: 44px; }
body.demo-after .dsh-tavern-wblib-row { min-height: 60px; }
body.demo-after .dm-toolbar .dm-search { flex: 1 1 100%; }
body.demo-after .dm-toolbar .dm-select { flex: 1 1 88px; min-width: 88px; }
body.demo-after .dm-toolbar .dsh-tavern-btn { white-space: nowrap; flex: none; }
body.demo-after .dm-seg-b { min-width: 0; padding: 0 4px; font-size: 13px; white-space: nowrap; }
body.demo-after .dm-seg-n { margin-left: 4px; padding: 1px 5px; }
body.demo-after .dm-desc { max-width: 100%; }
body.demo-after .dsh-tavern-wblib-row { flex-wrap: wrap; row-gap: 2px; }
body.demo-after .dsh-tavern-wblib-row > .ap-pack-title { flex: 1 1 120px; min-width: 0; }
body.demo-after .dsh-tavern-wblib-where, body.demo-after .dsh-tavern-wblib-count { white-space: nowrap; }
body.demo-after .dsh-tavern-script-row { flex-wrap: nowrap; gap: 8px; }
body.demo-after .dsh-tavern-script-row .ap-pack-title { flex: 1; min-width: 0; flex-wrap: wrap; }
body.demo-after .dsh-tavern-script-badge { color: var(--dsh-ui-text); }
body.demo-after .dm-pop-i { min-height: 44px; }
`);
  window.DemoTabs.register({ id: 'skills', title: 'Skill 库', render: renderSkills });
  window.DemoTabs.register({ id: 'player-personas', title: '人设管理', render: renderPersonas });
  window.DemoTabs.register({ id: 'resources', title: '剧本库', render: renderResources });
})();
