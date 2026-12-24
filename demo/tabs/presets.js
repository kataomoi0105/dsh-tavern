// Tabs: presets (预设库 hub + 酒馆预设库 + 系统提示词 + 卡片工作台性格), system-prompts (standalone 系统提示词).
(function () {
  const DH = window.DemoTabs.h;
  const isAttrs = x => x && typeof x === 'object' && !x.nodeType && !Array.isArray(x);
  const h = (tag, cls, a, ...kids) => isAttrs(cls) ? DH(tag, '', cls, a, ...kids) : isAttrs(a) ? DH(tag, cls, a, ...kids) : DH(tag, cls, null, a, ...kids);
  const btn = (label, cls, onclick, attrs) => h('button', 'dsh-tavern-btn' + (cls ? ' ' + cls : ''), Object.assign({ type: 'button', onclick }, attrs || {}), label);

  // ---- local mock data (real field names: title, phaseCounts, entries[{entryKey,name,role,content,enabled}], regex) ----
  const E = (k, name, role, content, enabled = true) => ({ entryKey: k, name, role, content, enabled });
  function seed() {
    return {
      section: '', exporting: null, notice: '', openRows: {},
      activePresetPath: 'presets/猫猫文风.json', activePersonaId: 'cp1',
      presets: [
        { path: 'presets/猫猫文风.json', title: '猫猫文风', front: [E('a1', '身份与背景', 'system', '你是一位擅长细腻心理描写的小说作者。故事发生在{{char}}的世界。'), E('a2', '通用规则', 'system', '不替玩家行动；不总结；保持第三人称有限视角。')], middle: [E('b1', '文风要求', 'system', '多用短句和感官细节，少用形容词堆叠。'), E('b2', '叙事节奏', 'system', '每轮推进一个小事件，留一个钩子。', false)], back: [E('c1', '输出格式', 'system', '只输出正文，300–600 字，不加标题。')], regex: [{ regexKey: 'r1', name: '清理括号注释', findRegex: '/\\（[^）]*\\）/g', replaceString: '', enabled: true }, { regexKey: 'r2', name: '统一引号', findRegex: '/"([^"]*)"/g', replaceString: '“$1”', enabled: false }] },
        { path: 'presets/短句快节奏.json', title: '短句快节奏', front: [E('d1', '写作者', 'system', '你是节奏明快的网文作者。')], middle: [E('e1', '节奏', 'system', '一句一事，不铺垫。'), E('e2', '对话占比', 'user', '对话不少于正文的一半。')], back: [], regex: [] },
        { path: 'presets/长篇沉浸.json', title: '长篇沉浸', front: [E('f1', '世界观', 'system', '保持世界设定一致。')], middle: [], back: [E('g1', '篇幅', 'system', '800 字以上。')], regex: [{ regexKey: 'r3', name: '去除重复空行', findRegex: '/\\n{3,}/g', replaceString: '\n\n', enabled: true }] },
      ],
      detailPath: '', newEntry: null,
      promptSets: { activeId: 'ps1', sets: [{ id: 'ps1', name: '默认方案' }, { id: 'ps2', name: '我的精简方案' }] },
      promptDrafts: {}, systemAppendEnabled: true, promptNotice: '',
      prompts: [
        { name: 'system-append', label: 'system附加指令', description: '默认开启，可按需关闭。内容会添加到前台、后台及卡片 Agent 的 system 提示词最前面（位于酒馆预设之前），修改后从下一次请求生效。', text: '请始终使用简体中文回复。', customized: false },
        { name: 'story', label: '正文 Agent 核心提示词', description: '控制普通游玩正文的续写规则。', text: '你是正文作者。根据玩家输入续写下一段正文，保持人物与世界设定一致……', customized: true },
        { name: 'script-story', label: '剧本模式正文补充', description: '控制绑定剧本时追加给正文 Agent 的规则。', text: '按剧本当前分段推进剧情，不要提前泄露后续章节。', customized: false },
        { name: 'polish', label: '正文精修原则', description: '重写面板点「精修」时使用：模型按这份标准审读最后一轮正文，列出修改并直接替换。', text: '去掉重复的句式与口头禅，保留原意。', customized: false },
        { name: 'polish-guidance', label: '精修按意见修改', description: '重写面板填了意见再点「精修」时使用：先按「正文精修原则」改完，再按这份要求只照玩家的意见改一次。', text: '只按玩家意见修改一次。', customized: false },
        { name: 'candidate-story', label: '普通剧情候选项', description: '用于大量候选模式，控制角色行动、事件、场景与精选组合。', text: '生成 5 条候选：行动、对话、事件、场景切换、组合。', customized: false },
        { name: 'candidate-script', label: '剧本候选项', description: '控制剧本模式候选项的生成规则。', text: '候选项必须贴合当前剧本分段。', customized: false },
        { name: 'story-compaction', label: '前台上下文压缩', description: '用于前台手动和自动压缩：把更早的剧情写成摘要，最近 10 轮原文原样附在摘要后。', text: '把更早的剧情压缩成不超过 800 字的摘要。', customized: false },
        { name: 'card-workspace', label: '卡片 Agent 工作区说明', description: '仅注入卡片 Agent 的 system。可编辑完整说明；{{resourceRoot}} 自动替换为当前资源根目录。', text: '资源根目录：{{resourceRoot}}\n你可以读取和修改人物卡、世界书、预设。', customized: false },
      ],
      personas: [{ id: 'cp1', name: '耐心的编辑', text: '你是一位耐心、爱提问的卡片编辑，先确认需求再动手。' }, { id: 'cp2', name: '直率的审稿人', text: '直接指出问题，不绕弯子。' }],
      personaDraft: null,
    };
  }
  const S = ctx => (ctx.state.presetsArea = ctx.state.presetsArea || seed());

  const presetTitle = (s, p) => (s.presets.find(x => x.path === p) || {}).title || '未选择';
  const counts = p => '前 ' + p.front.length + ' · 中 ' + p.middle.length + ' · 后 ' + p.back.length + ' · 正则 ' + p.regex.length;
  const switchBtn = (on, onclick, label) => h('button', 'dsh-tavern-prompt-state is-toggle ' + (on ? 'on' : 'off'), { type: 'button', role: 'switch', 'aria-checked': on ? 'true' : 'false', 'aria-label': label, title: label, onclick: e => { e.stopPropagation(); onclick(); } }, on ? '已启用' : '已停用');
  const sel = (value, options, onchange, label) => h('select', 'dm-select', { 'aria-label': label, onchange: e => onchange(e.target.value) }, options.map(([v, t]) => h('option', { value: v, selected: v === value }, t)));
  const menuRow = (opts) => sel(opts.value, opts.options, opts.onchange, opts.label);

  // ---- shared: system prompts body (before = faithful; after = grouped, search-free, toggle first) ----
  function importPreset(ctx, s) {
    window.DemoXfer.importDialog(ctx, { title: '导入预设', hint: '选择酒馆预设 .json', sampleName: '示例预设.json',
      sample: () => ({ name: '示例:冷峻侦探', prompts: [{ name: '写作者', role: 'system', content: '你是冷峻的悬疑作者。' }] }),
      onData(o) { const name = String(o.name || o.title || '导入的预设'), pr = Array.isArray(o.prompts) ? o.prompts : [];
        s.presets.push({ path: 'presets/' + name + '.json', title: name, front: pr.map((e, i) => ({ entryKey: 'i' + i + Date.now() % 9999, name: String(e.name || '条目' + (i + 1)), role: e.role || 'system', content: String(e.content || ''), enabled: e.enabled !== false })), middle: [], back: [], regex: [] });
        return '已导入预设「' + name + '」(' + pr.length + ' 条)'; } });
  }
  function renderSystemPrompts(root, ctx, s, after, opts) {
    const sets = s.promptSets;
    const dirtyCount = () => Object.keys(s.promptDrafts).length;
    const draft = it => (it.name in s.promptDrafts ? s.promptDrafts[it.name] : it.text);
    const setAct = async (action) => {
      const active = sets.sets.find(x => x.id === sets.activeId);
      if (action === 'create') { sets.sets.push({ id: 'ps' + (sets.sets.length + 1 + Math.random().toString(16).slice(2, 4)), name: '新方案' + (sets.sets.length + 1) }); sets.activeId = sets.sets[sets.sets.length - 1].id; s.promptNotice = '已新建方案。'; }
      if (action === 'duplicate') { sets.sets.push({ id: 'ps' + Math.random().toString(16).slice(2, 6), name: active.name + ' 副本' }); sets.activeId = sets.sets[sets.sets.length - 1].id; s.promptNotice = '已复制方案。'; }
      if (action === 'rename') { const n = window.prompt('重命名方案', active.name); if (!n) return; active.name = n; s.promptNotice = '已重命名。'; }
      if (action === 'export') { window.DemoXfer.exportDialog(ctx, { title: '导出方案 · ' + active.name, filename: active.name + '.json', obj: { name: active.name, items: sets.items || sets.sets } }); return; }
      if (action === 'delete') { if (sets.sets.length < 2) return; if (!(await ctx.confirm('删除方案“' + active.name + '”？删除后切换到另一个方案，此操作不能撤销。'))) return; sets.sets = sets.sets.filter(x => x !== active); sets.activeId = sets.sets[0].id; s.promptNotice = '方案已删除，已切换到其他方案。'; }
      ctx.rerender();
    };
    const selectSet = async id => { if (dirtyCount() && !(await ctx.confirm('切换方案会丢弃未保存的修改，是否继续？'))) return ctx.rerender(); s.promptDrafts = {}; sets.activeId = id; s.promptNotice = '已切换方案，将从下一次请求开始生效。'; ctx.rerender(); };
    const save = it => { it.text = draft(it); it.customized = true; delete s.promptDrafts[it.name]; s.promptNotice = it.name === 'system-append' && !s.systemAppendEnabled ? '内容已保存，开启开关后生效。' : '已保存，将从下一次相关调用开始生效。'; ctx.rerender(); };
    const restore = async it => { if (it.customized && !(await ctx.confirm('恢复“' + it.label + '”的系统默认内容？'))) return; it.text = '（系统默认内容）' + it.label; it.customized = false; delete s.promptDrafts[it.name]; s.promptNotice = '已恢复该项默认内容。'; ctx.rerender(); };
    const restoreAll = async () => { if (!(await ctx.confirm('把当前方案的全部系统提示词恢复为默认内容？此操作会清除该方案的全部自定义修改。'))) return; s.prompts.forEach(p => { if (p.customized) { p.text = '（系统默认内容）' + p.label; p.customized = false; } }); s.promptDrafts = {}; s.promptNotice = '全部系统提示词已恢复默认。'; ctx.rerender(); };
    const anyCustom = s.prompts.some(p => p.customized);
    const row = it => {
      const v = draft(it), dirty = v !== it.text;
      const tg = it.name === 'system-append' ? switchBtn(s.systemAppendEnabled, () => { s.systemAppendEnabled = !s.systemAppendEnabled; s.promptNotice = s.systemAppendEnabled ? '已开启，将从下一次请求开始生效。' : '已关闭，已保存的内容仍然保留。'; ctx.rerender(); }, s.systemAppendEnabled ? '点击关闭 system附加指令' : '点击开启 system附加指令') : (it.customized ? h('span', 'dm-chip', '已修改') : null);
      const d = h('details', 'dsh-tavern-prompt-row dsh-tavern-system-prompt-row role-system', { open: !!s.openRows['sp:' + it.name], ontoggle: e => { s.openRows['sp:' + it.name] = e.target.open; } },
        h('summary', 'dsh-tavern-prompt-head', h('span', 'dsh-tavern-prompt-title', h('b', null, it.label), after ? null : h('span', null, it.description)), tg),
        h('div', 'dsh-tavern-prompt-editor',
          after ? h('div', 'dm-help-line', h('span', 'dm-help', { tabindex: 0, title: it.description, 'aria-label': it.description }, '?'), h('small', null, it.name)) : null,
          h('label', 'dsh-tavern-prompt-editor-field full', '内容', h('textarea', { 'aria-label': it.label, oninput: e => { s.promptDrafts[it.name] = e.target.value; if (e.target.value === it.text) delete s.promptDrafts[it.name]; syncDirty(); } }, v)),
          h('div', 'dsh-tavern-prompt-editor-actions', btn('恢复默认', '', () => restore(it), { disabled: !it.customized && !dirty }), btn('保存', 'primary', () => save(it), { disabled: !dirty, 'data-save': it.name }))));
      return d;
    };
    function syncDirty() { root.querySelectorAll('[data-save]').forEach(b => { const it = s.prompts.find(p => p.name === b.dataset.save); b.disabled = !(it.name in s.promptDrafts); }); }
    const head = opts.embedded ? null : h('div', 'dsh-tavern-status-head dsh-tavern-system-prompt-head', h('div', 'dsh-tavern-status-title', '系统提示词'), after ? null : h('div', 'dsh-tavern-question-sub', '选中的方案对所有游戏生效'));
    const bar = h('div', 'dsh-tavern-profile-library-bar dsh-tavern-prompt-set-bar',
      menuRow({ label: '系统提示词方案', value: sets.activeId, options: sets.sets.map(x => [x.id, x.name]), onchange: selectSet }),
      btn('新建', '', () => setAct('create'), { title: after ? null : '新建一套默认内容的方案' }), btn('复制', '', () => setAct('duplicate')), btn('重命名', '', () => setAct('rename')), btn('导出', '', () => setAct('export')),
      btn('删除', 'danger', () => setAct('delete'), { disabled: sets.sets.length < 2, title: sets.sets.length < 2 ? '至少保留一个方案' : null }));
    const body = h('div', 'dsh-tavern-preset-detail dsh-tavern-system-prompt-body',
      h('div', 'dsh-tavern-system-prompt-warning', { role: 'note' }, after ? '修改可能导致生成异常，出问题请恢复默认。' : '修改系统提示词可能导致正文生成异常、人物卡指令冲突、后台任务失败或输出格式失效。不了解其作用时请保持默认；出现问题时请恢复默认。'),
      h('div', 'dsh-tavern-preset-detail-actions', btn('当前方案全部恢复默认', 'danger', restoreAll, { disabled: !anyCustom })),
      s.promptNotice ? h('div', 'dsh-tavern-system-prompt-status', { role: 'status' }, s.promptNotice) : null,
      s.prompts.map(row));
    root.append(h('div', 'dsh-tavern-presets', head, bar, body));
  }

  // ---- 酒馆预设库 ----
  function renderPresetLibrary(root, ctx, s, after) {
    const wrap = h('div', 'dsh-tavern-presets');
    root.append(wrap);
    const cur = s.presets.find(p => p.path === s.detailPath);
    if (cur) return renderPresetDetail(wrap, ctx, s, after, cur);
    const active = s.presets.find(p => p.path === s.activePresetPath);
    const selectPreset = v => { s.activePresetPath = v; s.notice = '新游戏默认预设已更新。'; ctx.rerender(); };
    wrap.append(h('div', 'dsh-tavern-status-head', h('div', 'dsh-tavern-status-title', after ? '预设库' : '酒馆预设库'), after ? null : h('div', 'dsh-tavern-question-sub', '导入、选择和修改酒馆预设'), after ? null : btn('导入', '', () => importPreset(ctx, s))));
    wrap.append(h('div', 'dsh-tavern-preset-list',
      h('div', 'dsh-tavern-preset-selector', h('span', 'dsh-tavern-preset-selector-label', '新游戏默认预设'),
        h('div', 'dsh-tavern-preset-selector-controls', sel(s.activePresetPath, [['', '不使用酒馆预设（默认）']].concat(s.presets.map(p => [p.path, p.title])), selectPreset, '新游戏默认预设'),
          btn(after ? '编辑' : '编辑当前预设', '', () => { s.detailPath = s.activePresetPath; ctx.rerender(); }, { disabled: !active }))),
      after ? null : h('details', 'dsh-tavern-preset-summary dsh-tavern-external-preset-notice dsh-tavern-help',
        h('summary', null, h('strong', null, active ? '当前预设：' + active.title : '当前使用内置设置')),
        h('p', 'dsh-tavern-preset-warning', h('strong', null, '使用建议：'), '一般用内置设置就够了。想改文风或写法，可以在卡片模式里让 Agent 修改人物卡，也可以在游玩时用 Guide 告诉它你的要求。酒馆预设也会影响模型怎么写，使用前先看看里面写了什么。'),
        h('p', null, '预设分成前、中、后三段，区别是放进提示词的位置：'),
        h('p', null, h('strong', null, '前段：'), '放在系统提示词开头，先告诉模型它是谁、故事背景是什么、要遵守哪些通用规则。'),
        h('p', null, h('strong', null, '中段：'), '放进每轮的任务说明，提醒模型这一轮该怎么写，比如叙事方式和文风。'),
        h('p', null, h('strong', null, '后段：'), '放在本轮发给模型的内容最末尾，最后再强调输出格式、篇幅等要求。')),
      s.presets.map(p => h('div', 'dsh-tavern-preset-row' + (after && p.path === s.activePresetPath ? ' is-active' : ''),
        h('div', 'dsh-tavern-preset-row-head', h('button', 'dsh-tavern-preset-row-main', { type: 'button', onclick: () => { s.detailPath = p.path; ctx.rerender(); } }, h('b', null, p.title), h('span', null, counts(p)))),
        h('div', 'dsh-tavern-preset-row-actions', btn(after ? '打开 ›' : '打开预设 ›', '', () => { s.detailPath = p.path; ctx.rerender(); }), btn('导出', '', () => window.DemoXfer.exportDialog(ctx, { title: '导出预设', filename: p.title + '.json', obj: p })),
          btn('重命名', '', () => { const n = window.prompt('重命名酒馆预设', p.title); if (n) { p.title = n; ctx.rerender(); } }),
          btn('删除', 'danger', async () => { if (await ctx.confirm('删除酒馆预设“' + p.title + '”？工作版和原版都会删除；已有对话保留。')) { if (s.activePresetPath === p.path) s.activePresetPath = ''; s.presets = s.presets.filter(x => x !== p); ctx.rerender(); } })))),
      s.presets.length ? null : h('div', 'dsh-tavern-status-empty', '还没有外部预设')));
  }
  function renderPresetDetail(wrap, ctx, s, after, p) {
    const phases = [['front', '前段', '放在系统提示词的开头，在 DSH 自带说明和聊天历史之前。适合写模型身份、世界背景和通用规则。'], ['middle', '中段', '放进每轮的任务说明里，和这一轮的写作要求一起发给模型。适合写需要每轮提醒的叙事和文风要求。'], ['back', '后段', '放在发给模型的内容最末尾，在本轮输入和任务说明之后。适合最后再强调输出格式、篇幅等要求。']];
    const move = (e, from, to, before) => { p[from] = p[from].filter(x => x !== e); const i = before ? p[to].indexOf(before) : -1; if (i < 0) p[to].push(e); else p[to].splice(i, 0, e); ctx.rerender(); };
    const total = p.front.length + p.middle.length + p.back.length;
    const entryRow = (e, phase) => {
      const key = 'e:' + e.entryKey, arr = p[phase], idx = arr.indexOf(e);
      e._d = e._d || {};
      const val = k => (k in e._d ? e._d[k] : e[k]);
      const dirty = () => Object.keys(e._d).some(k => e._d[k] !== e[k]);
      const saveBtn = btn('保存此条目', '', () => { Object.assign(e, e._d); e._d = {}; ctx.toast('已保存'); ctx.rerender(); }, { disabled: true });
      const upd = (k, v) => { e._d[k] = v; saveBtn.disabled = !dirty(); };
      const grip = h('button', 'dsh-tavern-preset-drag', { type: 'button', title: '拖动排序或移到其他分段', 'aria-label': '拖动条目：' + e.name, onclick: ev => ev.stopPropagation() }, '⠿');
      return h('details', 'dsh-tavern-prompt-row role-' + e.role, { open: !!s.openRows[key], ontoggle: ev => { s.openRows[key] = ev.target.open; } },
        h('summary', 'dsh-tavern-prompt-head', after ? null : grip, h('span', 'dsh-tavern-prompt-role', e.role.toUpperCase()), h('span', 'dsh-tavern-prompt-title', h('b', null, e.name), h('span', null, e.content.slice(0, 40))), switchBtn(e.enabled, () => { e.enabled = !e.enabled; ctx.rerender(); }, e.enabled ? '点击停用此条目' : '点击启用此条目')),
        h('div', 'dsh-tavern-prompt-editor',
          h('div', 'dsh-tavern-prompt-editor-actions',
            h('label', null, after ? '分段 ' : '移动到', sel(phase, phases.map(x => [x[0], x[1]]), v => move(e, phase, v), e.name + '所在分段')),
            btn(after ? '↑' : '上移', '', () => { if (idx > 0) move(e, phase, phase, arr[idx - 1]); }, { disabled: idx === 0, 'aria-label': '上移' }), btn(after ? '↓' : '下移', '', () => { if (idx < arr.length - 1) move(e, phase, phase, arr[idx + 2]); }, { disabled: idx === arr.length - 1, 'aria-label': '下移' })),
          h('label', 'dsh-tavern-prompt-editor-field', '名称', h('input', { type: 'text', value: e.name, oninput: ev => upd('name', ev.target.value) })),
          h('label', 'dsh-tavern-prompt-editor-field', '角色', h('select', { onchange: ev => upd('role', ev.target.value) }, ['system', 'user', 'assistant'].map(r => h('option', { value: r, selected: r === e.role }, r)))),
          h('label', 'dsh-tavern-prompt-editor-field full', '内容', h('textarea', { oninput: ev => upd('content', ev.target.value) }, e.content)),
          h('label', 'dsh-tavern-prompt-editor-toggle', h('input', { type: 'checkbox', checked: e.enabled, onchange: ev => upd('enabled', ev.target.checked) }), '启用此条目'),
          h('div', 'dsh-tavern-prompt-editor-actions', saveBtn)));
    };
    const regexRow = r => {
      const key = 'r:' + r.regexKey; r._d = r._d || {};
      const save = btn('保存此正则', '', () => { Object.assign(r, r._d); r._d = {}; ctx.toast('已保存'); ctx.rerender(); }, { disabled: true });
      const upd = (k, v) => { r._d[k] = v; save.disabled = !Object.keys(r._d).some(x => r._d[x] !== r[x]); };
      return h('details', 'dsh-tavern-prompt-row role-regex', { open: !!s.openRows[key], ontoggle: ev => { s.openRows[key] = ev.target.open; } },
        h('summary', 'dsh-tavern-prompt-head dsh-tavern-preset-regex-head', h('span', 'dsh-tavern-prompt-role', 'REGEX'), h('span', 'dsh-tavern-prompt-title', h('b', null, r.name), h('span', null, r.findRegex || '空查找规则')), switchBtn(r.enabled, () => { r.enabled = !r.enabled; ctx.rerender(); }, r.enabled ? '点击停用此正则' : '点击启用此正则')),
        h('div', 'dsh-tavern-prompt-editor',
          h('label', 'dsh-tavern-prompt-editor-field full', '名称', h('input', { type: 'text', value: r.name, oninput: ev => upd('name', ev.target.value) })),
          h('label', 'dsh-tavern-prompt-editor-field full', '查找规则', h('textarea', { oninput: ev => upd('findRegex', ev.target.value) }, r.findRegex)),
          h('label', 'dsh-tavern-prompt-editor-field full', '替换内容', h('textarea', { oninput: ev => upd('replaceString', ev.target.value) }, r.replaceString)),
          h('label', 'dsh-tavern-prompt-editor-toggle', h('input', { type: 'checkbox', checked: r.enabled, onchange: ev => upd('enabled', ev.target.checked) }), '启用此正则'),
          h('div', 'dsh-tavern-prompt-editor-actions', save)));
    };
    const phaseSec = ([ph, title, desc]) => h('section', 'dsh-tavern-preset-phase phase-' + ph, { 'aria-label': title },
      h('div', 'dsh-tavern-preset-phase-head', h('div', null, h('div', 'dsh-tavern-preset-phase-title', title, after ? h('span', 'dm-help', { tabindex: 0, title: desc, 'aria-label': desc }, '?') : null), after ? null : h('div', 'dsh-tavern-preset-phase-description', desc)), h('span', 'dsh-tavern-preset-phase-count', p[ph].length + ' 条')),
      p[ph].map(e => entryRow(e, ph)), p[ph].length ? null : h('div', 'dsh-tavern-preset-phase-empty', after ? '暂无条目' : '此段暂无提示词，可将条目拖到这里'));
    const openNew = () => { const m = ctx.modal({ title: '在预设中新建条目（默认中段）', size: 'md', body: el => {
      const f = { path: p.path, name: '', role: 'system', content: '' };
      const err = h('div', 'dsh-tavern-dock-error', { role: 'alert', hidden: true });
      el.append(h('form', 'dsh-tavern-new-entry-form', { onsubmit: ev => ev.preventDefault() },
        h('label', 'dsh-tavern-prompt-editor-field full', '目标预设', h('select', { onchange: e => (f.path = e.target.value) }, s.presets.map(x => h('option', { value: x.path, selected: x.path === p.path }, x.title)))),
        h('label', 'dsh-tavern-prompt-editor-field full', '条目标题', h('input', { type: 'text', placeholder: '例如：世界书召回规则', oninput: e => (f.name = e.target.value) })),
        h('label', 'dsh-tavern-prompt-editor-field full', '角色', h('select', { onchange: e => (f.role = e.target.value) }, [['system', 'system（系统指令）'], ['user', 'user（用户）'], ['assistant', 'assistant（助手）']].map(([v, t]) => h('option', { value: v }, t)))),
        h('label', 'dsh-tavern-prompt-editor-field full', '条目内容（作为深度注入放入中段）', h('textarea', { placeholder: '写入要在中段注入的提示词……', oninput: e => (f.content = e.target.value) })),
        err,
        h('div', 'dsh-tavern-preset-detail-actions', btn('新建条目', 'primary', () => {
          if (!f.name.trim()) { err.hidden = false; err.textContent = '请填写条目标题'; return; }
          if (!f.content.trim()) { err.hidden = false; err.textContent = '请填写条目内容'; return; }
          const t = s.presets.find(x => x.path === f.path); t.middle.push(E('n' + Date.now(), f.name.trim(), f.role, f.content)); s.detailPath = t.path; s.openRows = {}; ctx.rerender(); ctx.toast('已新建条目');
          m.close();
        }))));
    } }); };
    wrap.append(h('div', 'dsh-tavern-status-head', btn(after ? '← 返回' : '← 返回酒馆预设库', '', () => { s.detailPath = ''; ctx.rerender(); }), h('div', 'dsh-tavern-status-title', p.title)));
    wrap.append(h('div', 'dsh-tavern-preset-detail',
      after ? null : h('div', 'dsh-tavern-preset-summary', h('b', null, '编辑前／中／后三段预设'), h('p', null, '前、中、后表示这些内容放在提示词的什么位置。点击条目就能修改；拖动左侧手柄可调整顺序或跨段移动，松开后自动保存。')),
      h('div', 'dsh-tavern-preset-detail-actions', btn('新建条目', 'primary', openNew), btn('导出', '', () => window.DemoXfer.exportDialog(ctx, { title: '导出预设', filename: 'preset.json', obj: s.presets.find(q => q.path === (s.detailPath || '')) || s.presets[0] }))),
      h('div', 'dsh-tavern-preset-section-title', '提示词三段 · ' + total + ' 个源条目'),
      phases.map(phaseSec),
      h('div', 'dsh-tavern-preset-section-title', '正则脚本 · ' + p.regex.length), p.regex.map(regexRow)));
  }

  // ---- 卡片工作台性格 ----
  function renderCardPersonas(root, ctx, s, after) {
    const active = s.personas.find(x => x.id === s.activePersonaId) || null;
    const text = active ? (s.personaDraft === null ? active.text : s.personaDraft) : '';
    const dirty = active && s.personaDraft !== null && s.personaDraft !== active.text;
    const man = async (action) => {
      if (dirty && !(await ctx.confirm('当前性格有未保存的修改，继续会丢弃这些修改。是否继续？'))) return;
      s.personaDraft = null;
      if (action === 'create') { const id = 'cp' + Date.now(); s.personas.push({ id, name: window.prompt('新性格名称', '新性格') || '新性格', text: '' }); s.activePersonaId = id; s.notice = '已新建性格并切换使用。'; }
      if (action === 'duplicate') { const id = 'cp' + Date.now(); s.personas.push({ id, name: active.name + ' 副本', text: active.text }); s.activePersonaId = id; s.notice = '已复制并切换使用。'; }
      if (action === 'rename') { const n = window.prompt('重命名性格', active.name); if (n) active.name = n; s.notice = '已重命名。'; }
      if (action === 'delete') { if (!(await ctx.confirm('删除性格“' + active.name + '”？此操作不能撤销。'))) return; s.personas = s.personas.filter(x => x !== active); s.activePersonaId = ''; s.notice = '性格已删除，已切换为空白。'; }
      ctx.rerender();
    };
    const saveBtn = btn('保存', 'primary', () => { active.text = s.personaDraft; s.personaDraft = null; s.notice = '已保存，将从下一次卡片 Agent 请求开始生效。'; ctx.rerender(); }, { disabled: !dirty });
    const body = !active ? h('div', 'dsh-tavern-status-empty', s.personas.length ? '当前为空白：卡片 Agent 不带自定义性格。从上方选择一个性格，或新建一个。' : '当前为空白：卡片 Agent 不带自定义性格。点击上方「新建」添加。')
      : h('div', 'dsh-tavern-prompt-editor', h('label', 'dsh-tavern-prompt-editor-field full', '内容', h('textarea', { 'aria-label': '性格内容', rows: 8, oninput: e => { s.personaDraft = e.target.value; saveBtn.disabled = !(s.personaDraft !== active.text); } }, text)), h('div', 'dsh-tavern-prompt-editor-actions', saveBtn));
    root.append(h('div', 'dsh-tavern-presets',
      h('div', 'dsh-tavern-status-head dsh-tavern-system-prompt-head', h('div', 'dsh-tavern-status-title', '卡片工作台性格'), after ? null : h('div', 'dsh-tavern-question-sub', '选中的性格作为卡片 Agent 的自定义 system 指令，对所有卡片会话生效')),
      h('div', 'dsh-tavern-profile-library-bar dsh-tavern-prompt-set-bar',
        sel(s.activePersonaId, [['', '空白（默认）']].concat(s.personas.map(x => [x.id, x.name])), v => { s.activePersonaId = v; s.personaDraft = null; s.notice = v ? '已切换性格，将从下一次卡片 Agent 请求开始生效。' : '已切换为空白。'; ctx.rerender(); }, '卡片工作台性格'),
        btn('新建', '', () => man('create')), btn('复制', '', () => man('duplicate'), { disabled: !active }), btn('重命名', '', () => man('rename'), { disabled: !active }), btn('删除', 'danger', () => man('delete'), { disabled: !active })),
      h('div', 'dsh-tavern-preset-detail dsh-tavern-system-prompt-body', s.notice ? h('div', 'dsh-tavern-system-prompt-status', { role: 'status' }, s.notice) : null, body)));
  }

  // ---- hub ----
  function renderHub(root, ctx) {
    root.textContent = '';
    const s = S(ctx), after = ctx.isAfter();
    if (!root.classList.contains('dm-root')) root.classList.add('dm-root');
    const sections = [['preset', '酒馆预设', '新游戏默认使用；每局可在本局设置中单独切换', 'M10 4a2 2 0 1 0 4 0a2 2 0 1 0-4 0M3 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M17 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M8 6l-3 8M16 6l3 8M9 19h6'], ['systemPrompts', '系统提示词', '对所有游戏生效', 'M10 3L6 21M18 3l-4 18M3 9h18M2 15h18'], ['cardPersonas', '卡片工作台性格', '卡片 Agent 使用；对所有卡片会话生效', 'M12 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 21c0-4 3.6-7 8-7s8 3 8 7']];
    const names = { preset: '酒馆预设', systemPrompts: '系统提示词' };
    const available = { preset: !!s.activePresetPath, systemPrompts: true };
    const current = part => part === 'preset' ? presetTitle(s, s.activePresetPath) : (s.promptSets.sets.find(x => x.id === s.promptSets.activeId) || {}).name;
    const exportPanel = () => {
      const ex = s.exporting; const chosen = ['preset', 'systemPrompts'].filter(p => ex[p] && available[p]);
      return h('section', 'dsh-tavern-preset-hub-export', { 'aria-label': '选择导出内容' }, h('b', null, '选择要导出的内容'),
        ['preset', 'systemPrompts'].map(p => h('div', available[p] ? '' : 'is-disabled',
          h('button', 'dsh-tavern-prompt-state is-toggle ' + (ex[p] && available[p] ? 'on' : 'off'), { type: 'button', role: 'switch', disabled: !available[p], 'aria-label': '导出' + names[p], onclick: () => { ex[p] = !ex[p]; ctx.rerender(); } }, ''),
          h('span', null, names[p]), h('small', null, available[p] ? current(p) : '未选择，无法导出'))),
        h('div', 'dsh-tavern-preset-hub-export-actions', btn('取消', '', () => { s.exporting = null; ctx.rerender(); }), btn('导出所选', 'primary', () => { window.DemoXfer.exportDialog(ctx, { title: '导出设置包', filename: 'settings.dshpreset.json', obj: { kind: 'dshpreset', parts: chosen.map(c => names[c]), preset: chosen.includes('preset') ? s.presets.find(q => q.path === s.activePresetPath) : undefined, systemPrompts: chosen.includes('systemPrompts') ? s.promptSets.sets : undefined } }); s.exporting = null; s.notice = '已导出 ' + chosen.map(c => names[c]).join('、') + '。'; ctx.rerender(); }, { disabled: !chosen.length })));
    };
    const importBtn = btn('导入', '', () => importPreset(ctx, s));
    const exportBtn = btn('导出…', 'primary', () => { s.exporting = { preset: available.preset, systemPrompts: true }; s.notice = ''; ctx.rerender(); }, { disabled: !!s.exporting });

    if (after) return renderHubAfter(root, ctx, s, { importBtn, exportBtn, exportPanel, sections });

    if (s.section) {
      const detail = h('div');
      if (s.section === 'preset') renderPresetLibrary(detail, ctx, s, false);
      else if (s.section === 'systemPrompts') renderSystemPrompts(detail, ctx, s, false, {});
      else renderCardPersonas(detail, ctx, s, false);
      return root.append(h('div', 'dsh-tavern-preset-hub-detail', h('div', 'dsh-tavern-preset-hub-back', btn('← 返回预设', '', () => { s.section = ''; ctx.rerender(); })), detail));
    }
    const row = ([part, title, hint, icon]) => {
      const opts = part === 'preset' ? { value: s.activePresetPath, options: [['', '不使用酒馆预设（默认）']].concat(s.presets.map(p => [p.path, p.title])), onchange: v => { s.activePresetPath = v; s.notice = '新游戏默认预设已更新。'; ctx.rerender(); }, label: '新游戏默认预设' }
        : part === 'systemPrompts' ? { value: s.promptSets.activeId, options: s.promptSets.sets.map(x => [x.id, x.name]), onchange: v => { s.promptSets.activeId = v; s.notice = '已切换系统提示词方案，将从下一次请求开始生效。'; ctx.rerender(); }, label: '系统提示词方案' }
          : { value: s.activePersonaId, options: [['', '空白（默认）']].concat(s.personas.map(x => [x.id, x.name])), onchange: v => { s.activePersonaId = v; s.notice = v ? '已切换卡片工作台性格，将从下一次卡片 Agent 请求开始生效。' : '卡片工作台性格已切换为空白。'; ctx.rerender(); }, label: '卡片工作台性格' };
      return h('section', 'dsh-tavern-preset-hub-row', { 'aria-label': title },
        h('button', 'dsh-tavern-preset-hub-head', { type: 'button', title: '查看' + title, onclick: () => { s.section = part; ctx.rerender(); } },
          h('span', 'dsh-tavern-preset-hub-icon', { 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + icon + '"/></svg>' }),
          h('span', 'dsh-tavern-preset-hub-titles', h('b', null, title), h('small', null, hint)), h('span', 'dsh-tavern-preset-hub-open', '详情 ›')),
        h('div', 'dsh-tavern-preset-hub-body', menuRow(opts)));
    };
    root.append(h('div', 'dsh-tavern-presets dsh-tavern-preset-hub',
      h('div', 'dsh-tavern-status-head', h('div', 'dsh-tavern-status-title', '预设'), h('div', 'dsh-tavern-system-prompt-top-actions', importBtn, exportBtn)),
      s.exporting ? exportPanel() : null,
      s.notice ? h('div', 'dsh-tavern-system-prompt-status', { role: 'status' }, s.notice) : null,
      h('div', 'dsh-tavern-preset-hub-list', sections.map(row))));
  }

  // after: one page, segmented control instead of drill-down hub; active item summary on top; actions in a "more" row.
  function renderHubAfter(root, ctx, s, p) {
    const seg = s.section || 'preset';
    const tabs = [['preset', '酒馆预设'], ['systemPrompts', '系统提示词'], ['cardPersonas', '工作台性格']];
    const cards = p.sections.map(([part, title]) => {
      const val = part === 'preset' ? presetTitle(s, s.activePresetPath) : part === 'systemPrompts' ? (s.promptSets.sets.find(x => x.id === s.promptSets.activeId) || {}).name : ((s.personas.find(x => x.id === s.activePersonaId) || {}).name || '空白');
      return h('button', 'dm-hubcard' + (part === seg ? ' is-on' : ''), { type: 'button', 'aria-pressed': part === seg ? 'true' : 'false', onclick: () => { s.section = part; s.detailPath = ''; ctx.rerender(); } },
        h('small', null, title), h('b', null, val));
    });
    const detail = h('div', 'dm-hubdetail');
    if (seg === 'preset') renderPresetLibrary(detail, ctx, s, true);
    else if (seg === 'systemPrompts') renderSystemPrompts(detail, ctx, s, true, { embedded: true });
    else renderCardPersonas(detail, ctx, s, true);
    root.append(h('div', 'dsh-tavern-presets dsh-tavern-preset-hub dm-hub-after',
      h('div', 'dsh-tavern-status-head', h('div', 'dsh-tavern-status-title', '预设'), h('div', 'dsh-tavern-system-prompt-top-actions', p.importBtn, p.exportBtn)),
      s.exporting ? p.exportPanel() : null,
      h('div', 'dm-hubcards', cards), detail));
  }

  window.DemoTabs.css(`
.dm-select { min-height: 32px; max-width: 100%; border: 1px solid var(--dsw-alias-border-l2, var(--dsh-ui-border)); border-radius: 6px; background: var(--dsw-specific-input-major, var(--dsh-ui-surface-lowest)); color: var(--dsw-alias-label-primary, var(--dsh-ui-text)); font: inherit; padding: 4px 8px; }
.demo-tabroot .dsh-tavern-prompt-head .dm-chip { display: inline-flex; align-items: center; height: auto; min-height: 0; line-height: 1.5; padding: 2px 10px; flex: none; }
body:not(.demo-after) .demo-tabroot .dsh-tavern-system-prompt-row > summary.dsh-tavern-prompt-head { display: flex; align-items: center; gap: 10px; }
.dm-default-row .dm-select { flex: 1 1 120px; min-width: 100px; }
.dm-chip { align-self: center; justify-self: end; white-space: nowrap; font-size: 11px; padding: 1px 8px; border-radius: 999px; background: var(--dsh-ui-accent-soft); color: var(--dsh-ui-accent); }
.dsh-tavern-preset-hub-body .dm-select { width: 100%; }
.dsh-tavern-preset-selector-controls .dm-select { flex: 1 1 120px; min-width: 0; }
body:not(.demo-after) .demo-tabroot .dsh-tavern-prompt-set-bar, body:not(.demo-after) .demo-tabroot .dsh-tavern-prompt-set-bar .dsh-tavern-btn { flex-wrap: wrap; white-space: nowrap; }
body:not(.demo-after) .demo-tabroot .dsh-tavern-system-prompt-row .dsh-tavern-prompt-head { flex-wrap: wrap; row-gap: 6px; }
body:not(.demo-after) .demo-tabroot .dsh-tavern-system-prompt-row .dsh-tavern-prompt-title { flex: 1 1 140px; min-width: 120px; }
body:not(.demo-after) .demo-tabroot .dsh-tavern-preset-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; }
body:not(.demo-after) .demo-tabroot .dsh-tavern-preset-row > * { position: static; min-width: 0; }
body:not(.demo-after) .demo-tabroot .dsh-tavern-preset-row-actions { display: flex; flex-wrap: wrap; gap: 6px; flex: 1 1 100%; max-width: 100%; position: static; }
body:not(.demo-after) .demo-tabroot .dsh-tavern-preset-selector, body:not(.demo-after) .demo-tabroot .dsh-tavern-preset-selector-controls { display: flex; flex-wrap: wrap; gap: 6px 8px; }
body:not(.demo-after) .demo-tabroot .dsh-tavern-preset-selector-controls { flex: 1 1 100%; }
body:not(.demo-after) .demo-tabroot .dsh-tavern-prompt-set-bar .dm-select { flex: 1 1 100%; min-width: 0; }
`);
  window.DemoTabs.afterCss(`
body.demo-after .dm-hubcards { display: grid; grid-template-columns: repeat(auto-fit, minmax(112px, 1fr)); gap: 8px; margin: 12px 0; }
body.demo-after .dm-hubcard { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; min-height: 56px; padding: 8px 12px; border: 1px solid var(--dsh-ui-border); border-radius: 10px; background: var(--dsh-ui-surface-lowest); color: var(--dsh-ui-text); font: inherit; text-align: left; cursor: pointer; transition: transform .12s ease, opacity .12s ease; }
body.demo-after .dm-hubcard small { color: var(--dsh-ui-text-secondary); font-size: 11px; }
body.demo-after .dm-hubcard b { font-size: 13px; font-weight: 600; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
body.demo-after .dm-hubcard:active { transform: scale(.97); }
body.demo-after .dm-hubcard.is-on { border-color: var(--dsh-ui-accent); background: var(--dsh-ui-accent-soft); }
body.demo-after .dm-help { display: inline-grid; place-items: center; width: 18px; height: 18px; margin-left: 6px; border-radius: 50%; border: 1px solid var(--dsh-ui-border-strong); background: var(--dsh-ui-surface-lowest); color: var(--dsh-ui-text-secondary); font-size: 11px; cursor: help; }
body.demo-after .dm-help-line { display: flex; align-items: center; gap: 8px; color: var(--dsh-ui-text-secondary); }
body.demo-after .dsh-tavern-preset-row.is-active { border-color: var(--dsh-ui-accent); }
body.demo-after .dsh-tavern-btn, body.demo-after .dm-select { min-height: 44px; border-radius: 10px; }
body.demo-after .dsh-tavern-prompt-head { min-height: 52px; gap: 8px; }
body.demo-after .dsh-tavern-prompt-role { display: none; }
body.demo-after .dsh-tavern-preset-row { display: flex; flex-direction: column; align-items: stretch; gap: 8px; padding: 12px; }
body.demo-after .dsh-tavern-preset-row-head, body.demo-after .dsh-tavern-preset-row-main { position: static; width: 100%; text-align: left; }
body.demo-after .dsh-tavern-preset-row-main { display: flex; flex-direction: column; gap: 2px; min-height: 44px; background: none; border: 0; color: var(--dsh-ui-text); font: inherit; padding: 0; }
body.demo-after .dsh-tavern-preset-row-main span { color: var(--dsh-ui-text-secondary); font-size: 12px; }
body.demo-after .demo-tabroot .dsh-tavern-prompt-head .dm-chip { display: inline-flex; align-items: center; align-self: center; height: auto; min-height: 0; line-height: 1.5; padding: 2px 10px; border-radius: 999px; }
body.demo-after .dm-chip, body.demo-after .dm-seg-n, body.demo-after .dm-kind { color: var(--dsh-ui-text); }
body.demo-after .dsh-tavern-preset-row-actions { flex-wrap: wrap; gap: 8px; }
body.demo-after .dsh-tavern-prompt-editor textarea, body.demo-after .dsh-tavern-prompt-editor input, body.demo-after .dsh-tavern-prompt-editor select { font-size: 16px; }
body.demo-after .dsh-tavern-prompt-state.is-toggle { min-height: 44px; min-width: 44px; }
@media (pointer:coarse) { body.demo-after .demo-tabroot button.dsh-tavern-prompt-state.is-toggle::after { top: 50%; left: 7px; width: 16px; height: 16px; transform: translateY(-50%); } body.demo-after .demo-tabroot button.dsh-tavern-prompt-state.is-toggle.on::after { transform: translate(16px, -50%); } }
body.demo-after .dm-default-row, body.demo-after .dsh-tavern-preset-selector-controls { flex-wrap: wrap; gap: 8px; }
body.demo-after .dsh-tavern-preset-selector { display: flex; flex-direction: column; align-items: stretch; gap: 8px; }
body.demo-after .dsh-tavern-preset-selector-controls { flex: 1 1 100%; min-width: 0; }
body.demo-after .dsh-tavern-preset-phase { border-radius: 14px; }
body.demo-after .dsh-tavern-prompt-set-bar { flex-wrap: wrap; gap: 8px; }
body.demo-after .dsh-tavern-prompt-set-bar .dm-select { flex: 1 1 100%; }
@media (max-width: 480px) { body.demo-after .dm-hubcards { grid-template-columns: 1fr; } body.demo-after .dm-hubcard { flex-direction: row; align-items: center; justify-content: space-between; min-height: 48px; } }
`);

  window.DemoTabs.register({ id: 'presets', title: '预设', render: renderHub });
  window.DemoTabs.register({ id: 'system-prompts', title: '系统提示词', render(root, ctx) { root.textContent = ''; renderSystemPrompts(root, ctx, S(ctx), ctx.isAfter(), {}); } });
})();
