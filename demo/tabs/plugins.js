// 插件: 命运之骰 / 叙事阻尼器 / 剧情罗盘 / 侧边导演. Source: tavern-plugin/packages/dsh-tavern-{fate-dice,narrative-damper,plot-compass,story-director}
// (src/client/workbench.js, tab-checks.js, tab-settings.js, panel.js, client.js). Shots 73-76 in ui-map/real/shots.
(function () {
  const D = window.DemoTabs;
  const isA = (a) => a && typeof a === 'object' && !a.nodeType && !Array.isArray(a);
  const h = (tag, cls, a, ...k) => isA(a) ? D.h(tag, cls, a, ...k) : D.h(tag, cls, null, a, ...k);
  const T = 'var(--dsw-alias-label-primary)', T2 = 'var(--dsw-alias-label-secondary)', B1 = 'var(--dsw-alias-border-l1)', L1 = 'var(--dsw-alias-bg-layer-1)', L2 = 'var(--dsw-alias-bg-layer-2)', BR = 'var(--dsw-alias-brand-primary)';

  D.css(`
.pg{padding:4px 12px 28px;color:${T};font-size:13px;line-height:1.5;box-sizing:border-box}
.pg *{box-sizing:border-box}
.pg-head{display:flex;align-items:center;gap:8px;margin:8px 0 6px;flex-wrap:wrap}
.pg-head h3{margin:0;font-size:16px;font-weight:700;display:flex;align-items:center;gap:6px}
.pg-sw{position:relative;flex:none;width:40px;height:24px;border:0;padding:0;border-radius:12px;background:var(--dsw-alias-border-l2,${B1});cursor:pointer}
.pg-sw::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .15s}
.pg-sw[aria-checked=true]{background:${BR}}.pg-sw[aria-checked=true]::after{transform:translateX(16px)}
.pg-st{font-size:12px;color:${T2}}
.pg-sub{font-size:12px;color:${T2};margin:2px 0 8px}
.pg-seg{display:flex;gap:2px;padding:3px;border-radius:10px;background:${L2};border:1px solid ${B1};margin:6px 0}
.pg-seg button{flex:1;border:0;background:transparent;color:${T};font:inherit;font-weight:600;padding:7px 6px;border-radius:8px;cursor:pointer}
.pg-seg button.on{background:color-mix(in srgb,${BR} 22%,${L1});box-shadow:0 0 0 1px ${B1}}
.pg-tags{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 8px}
.pg-tag{font-size:11px;padding:2px 8px;border-radius:6px;border:1px solid;background:${L1};color:${T}}
.pg-tag.w{border-color:#e0a24a;background:color-mix(in srgb,#f59e0b 14%,${L1})}.pg-tag.g{border-color:#4aa57a;background:color-mix(in srgb,#2f9e6b 14%,${L1})}
.pg-card{border:1px solid ${B1};border-radius:10px;background:${L2};padding:10px;margin:8px 0}
.pg-card.warn{border-color:#e0a24a;background:color-mix(in srgb,#f59e0b 12%,${L1})}
.pg-card.dash{border-style:dashed}
.pg-card h4{margin:0 0 6px;font-size:13px;display:flex;align-items:center;gap:6px;justify-content:space-between}
.pg-card h4 small{font-weight:400;color:${T2};font-size:12px}
.pg-btn{font:inherit;font-size:12px;font-weight:600;color:${T};background:${L1};border:1px solid ${B1};border-radius:8px;padding:5px 10px;cursor:pointer}
.pg-btn.p{background:color-mix(in srgb,${BR} 28%,${L1});border-color:color-mix(in srgb,${BR} 55%,${B1})}
.pg-btn[disabled]{opacity:.5;cursor:default}
.pg-btn:active,.pg-sw:active,.pg-seg button:active,.pg-pill:active{transform:scale(.97)}
.pg-q{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;border:1px solid ${B1};background:${L1};color:${T2};font:11px/1 inherit;cursor:pointer;padding:0;flex:none}
.pg-ex{font-size:12px;color:${T2};margin:4px 0 6px;padding:6px 8px;border-left:3px solid ${B1};background:${L1};border-radius:0 6px 6px 0}
.pg-row{display:flex;align-items:center;gap:10px;justify-content:space-between;padding:8px 0;border-top:1px solid ${B1}}
.pg-row:first-of-type{border-top:0}
.pg-row .t{min-width:0;flex:1}.pg-row .t b{display:flex;align-items:center;gap:6px;font-size:13px}.pg-row .t span{display:block;font-size:12px;color:${T2}}
.pg-steps{margin:8px 0 0;padding:0;list-style:none;font-size:12px;color:${T}}.pg-steps li{margin:6px 0}
.pg-stars{display:flex;align-items:center;gap:8px;margin:6px 0}
.pg-star{width:32px;height:32px;border-radius:8px;border:1px solid ${B1};display:flex;align-items:center;justify-content:center;font-size:16px;color:${T2};background:${L1}}
.pg-star.on{color:#c27803;border-color:#e0a24a;background:color-mix(in srgb,#f59e0b 22%,${L1})}
.pg-big{font-size:20px;font-weight:800;margin-left:6px}
.pg-bars{display:flex;gap:6px;margin:6px 0}.pg-bars i{flex:1;height:6px;border-radius:3px;background:${B1}}.pg-bars i.on{background:#e0a24a}
.pg-num{display:flex;align-items:center;gap:6px}
.pg-in,.pg-ta{font:inherit;color:${T};background:${L1};border:1px solid ${B1};border-radius:8px;padding:6px 8px;width:100%}
.pg-in.s{width:110px}
.pg-ta{min-height:80px;resize:vertical}
.pg-foot{font-size:12px;color:${T2};margin:8px 0}
.pg-sel{font:inherit;color:${T};background:${L1};border:1px solid ${B1};border-radius:8px;padding:5px 8px;max-width:100%}
.pg-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.pg-chip{font:inherit;font-size:12px;color:${T};background:${L1};border:1px solid ${B1};border-radius:14px;padding:4px 10px;cursor:pointer}
.pg-chip.on{background:color-mix(in srgb,${BR} 24%,${L1});border-color:${BR}}
.pg-route{border:1px solid ${B1};border-radius:10px;background:${L1};padding:8px 10px;margin:8px 0}
.pg-route b{display:block;margin-bottom:2px}
/* director */
.pg-dir{display:flex;flex-direction:column;height:100%;min-height:420px;padding:0 8px 8px}
.pg-msgs{flex:1;overflow:auto;padding:8px 4px;display:flex;flex-direction:column;gap:8px}
.pg-m{max-width:88%;padding:8px 10px;border-radius:12px;background:${L2};border:1px solid ${B1};white-space:pre-wrap}
.pg-m.u{align-self:flex-end;background:color-mix(in srgb,${BR} 20%,${L1})}
.pg-pills{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}
.pg-pill{font:inherit;font-size:12px;font-weight:700;color:${T};background:${L2};border:1px solid ${B1};border-radius:10px;padding:6px 12px;cursor:pointer}
.pg-pill[disabled]{opacity:.45;cursor:default}
.pg-compose{border:1px solid ${B1};border-radius:12px;background:${L1};padding:8px;position:relative}
.pg-compose textarea{width:100%;border:0;outline:0;resize:none;background:transparent;color:${T};font:inherit;min-height:44px}
.pg-compose .bar{display:flex;justify-content:flex-end;align-items:center;gap:8px}
.pg-send{width:28px;height:28px;border-radius:50%;border:0;background:${BR};color:var(--dsw-alias-label-on-brand,#fff);cursor:pointer;font-size:14px}
.pg-send[disabled]{opacity:.4}
`);
  D.afterCss(`
body.demo-after .pg{padding:8px 16px 32px;font-size:14px}
body.demo-after .pg-head h3{font-size:18px}
body.demo-after .pg-sw{width:52px;height:32px;border-radius:16px}
body.demo-after .pg-sw::after{width:26px;height:26px;top:3px;left:3px}
body.demo-after .pg-sw[aria-checked=true]::after{transform:translateX(20px)}
body.demo-after .pg-seg button,body.demo-after .pg-btn,body.demo-after .pg-pill,body.demo-after .pg-chip{min-height:44px}
body.demo-after .pg-btn,body.demo-after .pg-pill{font-size:14px;padding:8px 14px;border-radius:12px}
body.demo-after .pg-chip{border-radius:22px;padding:8px 14px;font-size:14px}
body.demo-after .pg-card{border-radius:14px;padding:14px;margin:12px 0}
body.demo-after .pg-row{min-height:56px;padding:10px 0}
body.demo-after .pg-row .t span{font-size:13px}
body.demo-after .pg-q{width:28px;height:28px;font-size:13px}
body.demo-after .pg-in,body.demo-after .pg-ta,body.demo-after .pg-sel{min-height:44px;font-size:16px;border-radius:10px}
body.demo-after .pg-star{width:44px;height:44px;font-size:20px}
body.demo-after .pg-bars i{height:8px}
body.demo-after .pg-tag{font-size:12px;padding:4px 10px}
body.demo-after .pg-compose textarea{font-size:16px}
body.demo-after .pg-send{width:44px;height:44px}
body.demo-after .pg-card.sum{display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer}
`);

  const NIL = () => document.createDocumentFragment();
  const ns = (ctx) => (ctx.state.plugins = ctx.state.plugins || {
    fate: { on: false, seg: 'checks', open: false, pts: 2, fail: 0, dice: '2d6', opts: {}, sens: 'mid', tone: 'bal', reveal: 'now', pauseScope: 'both', pauseSec: '18', multi: 2, help: {} },
    damper: { on: false, show: true, mode: 'rp', pace: 'std', r18: true, mvu: true, four: true, th: '0.72', ms: '2500', rule: '', help: {} },
    compass: { on: false, range: 'now', gen: false },
    dir: { model: '', msgs: [], guides: [], chars: [], draft: '', ran: false, busy: false },
  });
  function sw(on, fn, label) { return h('button', 'pg-sw', { type: 'button', role: 'switch', 'aria-checked': String(!!on), 'aria-label': label || '开关', onclick: fn }); }
  function seg(opts, val, fn) { return h('div', 'pg-seg', { role: 'group' }, opts.map(([v, l]) => h('button', val === v ? 'on' : '', { type: 'button', 'aria-pressed': String(val === v), onclick: () => fn(v) }, l))); }
  function qmark(S, key, rerender) { return h('button', 'pg-q', { type: 'button', 'aria-label': '详细说明', title: '详细说明', onclick: () => { S.help[key] = !S.help[key]; rerender(); } }, '?'); }

  // ================= 命运之骰 =================
  const FATE_NOTES = {
    sens: '决定「什么时候该自动发起一次检定」的门槛，越高越少打扰、越低越积极。',
    always: '开启后，只要你发送行动，本轮就一定投一次真骰。',
    tone: '在所有检定目标值上加一个统一偏置，整体调故事的宽容度，不改角色能力加值。',
    crush: '行动难度为「极易」或「容易」且能力稳压时，直接判为「⚡ 稳妥达成（免骰直通）」。',
    duel: '识别到战斗挥砍、格挡、追击等正面交锋时，我方与对手各掷一组真骰对撞。',
    blind: '察觉、侦查、识破谎言等感知型检定自动走「暗骰」，正文只写主观感受。',
    link: '同一决策模型时，检定与阻尼器合并成单趟请求；真骰结果回写阻尼器配额。',
    local: '未配决策模型时改用内置本地动词规则做粗略检定。',
    seq: '每轮预掷 6 组真骰随主正文按顺位取用，零小模型 API 消耗。',
    multi: '默认每回合仅裁定 1 项主检定；开启后一回合最多 2~3 次独立真骰裁定。',
    pause: '检定失败或大失败时，先暂停正文发送，弹窗让你选「✦ 逆命重投 / 🔥 孤注一掷 / 接受命运」。',
  };
  function renderFate(root, ctx) {
    const P = ns(ctx), S = P.fate, after = ctx.isAfter();
    const rr = () => ctx.rerender();
    root.textContent = '';
    const set = (k) => () => { S.opts[k] = !S.opts[k]; rr(); };
    const O = (k, d) => (k in S.opts ? S.opts[k] : d);
    const row = (key, title, desc, def) => h('div', 'pg-row', null, h('div', 't', null, h('b', '', null, title, qmark(S, key, rr)), h('span', '', null, desc), S.help[key] ? h('div', 'pg-ex', null, FATE_NOTES[key]) : NIL()), sw(O(key, def), set(key), title));
    const kids = [];
    kids.push(h('div', 'pg-head', null, h('h3', '', null, '🎲 命运之骰'), sw(S.on, () => { S.on = !S.on; rr(); }, '命运之骰总开关'), h('span', 'pg-st', null, S.on ? '已开启' : '已关闭')));
    kids.push(seg([['checks', '检定与能力'], ['settings', '检定设置']], S.seg, (v) => { S.seg = v; rr(); }));
    if (S.seg === 'checks') {
      kids.push(h('div', 'pg-tags', null, h('span', 'pg-tag w', null, '⚠️ 待配置阻尼决策模型'), h('span', 'pg-tag g', null, '⛓ 叙事阻尼器双向联动')));
      const exp = S.open === undefined ? !after : S.open;
      const notice = h('div', 'pg-card warn', null);
      notice.append(h('div', '', { style: { fontWeight: 700 } }, '⚠️ 需先在「设置 → DSH Tavern → 决策模型」中设置决策模型才能使用 AI 检定'),
        h('div', '', { style: { display: 'flex', justifyContent: 'flex-end', gap: '8px', margin: '8px 0' } },
          h('button', 'pg-btn p', { type: 'button', onclick: () => ctx.stub('重新检测模型') }, '↻ 重新检测模型'),
          h('button', 'pg-btn', { type: 'button', onclick: () => { S.open = !exp; rr(); } }, exp ? '收起详情' : '展开详情')));
      if (exp) {
        notice.append(h('ol', 'pg-steps', null,
          h('li', '', null, '1. 打开酒馆左侧/顶栏「设置 › DSH Tavern › 决策模型」；'),
          h('li', '', null, '2. 选择决策模型提供方（如 gemini / jev / openai-compatible），填入模型与 API Key 并点击「测试连接」；'),
          h('li', '', null, '3. 配好密钥后命运之骰即可直接复用该决策模型自动判难与选技能（无需强行打开「启用叙事阻尼器」拦截开关也能独立使用；若启用阻尼器联动且使用同一决策模型则自动合并为单趟请求并双向联动配额）；'),
          h('li', '', null, '4. 若暂不想配置决策模型，也可前往「检定设置」开启「宿命序列真骰带」实现零小模型开销的多检定。')),
          h('div', 'pg-foot', null, '诊断信息：NOT_CONFIGURED'));
      }
      kids.push(notice);
      const pts = S.pts;
      const c2 = h('div', 'pg-card', null, h('h4', '', null, h('span', '', null, '✦ 命运点与逆命重投 ', qmark(S, 'fp', rr)), h('small', '', null, `当前可用 ${pts}/3 点`)));
      if (S.help.fp) c2.append(h('div', 'pg-ex', null, '每局开局自带 2 点命运点（上限 3 点）。✦ 逆命重投耗 1 点无惩罚重掷；🔥 孤注一掷不耗点但失败恶化为大失败。不重投认栽才会回充。'));
      const inner = h('div', 'pg-card warn', null, h('div', '', null, '当前可用命运点（每局初始 2 点 · 上限 3 点）'),
        h('div', 'pg-stars', null, [0, 1, 2].map((i) => h('span', 'pg-star' + (i < pts ? ' on' : ''), null, i < pts ? '✦' : '✧')), h('span', 'pg-big', null, `${pts} / 3`)),
        h('div', '', null, pts > 0 ? `✨ 可用 ${pts} 次无惩罚逆命重投 · 请在下方「当前最新回合操作」点按钮触发` : '🔥 命运点已耗尽：本轮若需重投，请点击高风险「孤注一掷」'),
        h('div', 'pg-card', null, h('h4', '', null, h('span', '', null, '厄运回充进度'), h('small', '', null, `受挫累计 ${S.fail} / 2`)),
          h('div', 'pg-bars', null, h('i', S.fail > 0 ? 'on' : ''), h('i', S.fail > 1 ? 'on' : '')),
          h('div', 'pg-sub', null, '不重投认栽：1 次大失败 或 累计 2 次失败 → 自动 +1 ✦')));
      c2.append(inner); kids.push(c2);
      kids.push(h('div', 'pg-card', null, h('h4', '', null, '🎯 当前最新回合操作'),
        h('div', 'pg-sub', null, '发送一条行动消息触发检定后，若未达成功，将在此出现「✦ 逆命重投 / 🔥 孤注一掷」操作按钮。'),
        h('div', '', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
          h('button', 'pg-btn p', { type: 'button', onclick: () => { if (S.pts > 0) { S.pts--; ctx.toast('✦ 已消耗 1 点命运点(示例,未真实掷骰)'); } else ctx.toast('命运点已耗尽'); rr(); } }, '✦ 逆命重投'),
          h('button', 'pg-btn', { type: 'button', onclick: () => { S.fail = Math.min(2, S.fail + 1); if (S.fail >= 2) { S.fail = 0; S.pts = Math.min(3, S.pts + 1); ctx.toast('累计 2 次失败 → 回充 +1 ✦'); } rr(); } }, '认栽 · 接受失败')),
        h('details', '', { style: { marginTop: '10px' } }, h('summary', '', { style: { cursor: 'pointer', minHeight: after ? '44px' : '', display: 'flex', alignItems: 'center' } }, '📖 锁骰与重投规则说明'),
          h('div', 'pg-sub', null, '• 锁骰防刷：未改行动直接点「重新生成正文」必锁原骰；仅【最新楼层 · 非暗骰 · 首次未成功】开放 1 次重投，认栽吃瘪才能攒回命运点。'),
          h('div', 'pg-sub', null, '• 两种改命：耗 1 点命运点可无惩罚「逆命重投」；0 点「孤注一掷」若败强制恶化为大失败，就算翻盘也封顶普通成功且正文必写挂彩代价。'))));
      const auto = h('div', 'pg-card', null, h('h4', '', null, h('span', '', null, '⚡ 自动行动检定 ', qmark(S, 'auto', rr)), h('small', '', null, '发送前定难并投掷真骰')));
      if (S.help.auto) auto.append(h('div', 'pg-ex', null, '发送行动后，决策模型评估不确定性并裁定 5 档难度（极难 / 困难 / 普通 / 容易 / 极易），再由密码学真随机数投骰。关闭后正文照常生成，没有骰子。'));
      auto.append(h('div', 'pg-row', null, h('div', 't', null, h('b', '', null, '自动行动检定'), h('span', '', null, '发送行动前毫秒定难并投掷密码学真骰，不额外占用对话轮次')), sw(O('auto', true), set('auto'), '自动行动检定')));
      auto.append(h('div', 'pg-sub', null, '🎲 检定骰制'), seg([['2d6', '2d6'], ['d10', 'd10'], ['d20', 'd20'], ['d100', 'd100']], S.dice, (v) => { S.dice = v; rr(); }));
      auto.append(h('div', 'pg-sub', null, '🤖 AI 动态角色能力画像：尚未建档'), h('button', 'pg-btn', { type: 'button', onclick: () => ctx.stub('从本局设定与正文重新提取') }, '✨ 从本局设定与正文重新提取'));
      kids.push(auto);
    } else {
      const c = h('div', 'pg-card', null, h('h4', '', null, '⚙️ 检定设置', h('small', '', null, '改动即时生效 · 自动保存')));
      c.append(h('div', 'pg-sub', null, '触发灵敏度', qmark(S, 'sens', rr)), S.help.sens ? h('div', 'pg-ex', null, FATE_NOTES.sens) : NIL(),
        seg([['high', '积极'], ['mid', '适中（默认）'], ['low', '谨慎']], S.sens, (v) => { S.sens = v; rr(); }));
      c.append(row('always', '每轮必检定', '默认关闭：AI 判为日常动作时不掷骰', false));
      c.append(h('div', 'pg-sub', null, '叙事基调修正', qmark(S, 'tone', rr)), S.help.tone ? h('div', 'pg-ex', null, FATE_NOTES.tone) : NIL(),
        seg([['hero', '英雄 +1'], ['bal', '平衡 +0'], ['hard', '严苛 -1']], S.tone, (v) => { S.tone = v; rr(); }));
      c.append(h('div', 'pg-sub', null, '结果揭晓时机'), seg([['now', '判定即播（默认）'], ['after', '随正文落定揭晓']], S.reveal, (v) => { S.reveal = v; rr(); }));
      c.append(row('crush', '实力碾压免骰直通', '默认开启：能力稳压常规难度时直接达成', true), row('duel', '正面交锋双骰对抗', '默认开启：战斗拼刀/追逃/迎战时双边同台对撞掷骰', true),
        row('blind', '感知类动作自动暗骰', '观察 / 察觉类行动默认盖罩', true), row('link', '叙事阻尼器双向联动', '检定与阻尼配额互通，双向反馈', true),
        row('local', '无决策模型时使用本地关键词兜底', '默认关闭：未配决策模型时不自动检定', false), row('seq', '无决策模型时启用宿命序列真骰带', '默认关闭：每轮预掷 6 组真骰随主正文按需顺位取用', false),
        row('multi', '🎲 单回合多判定', O('multi', false) ? '已开启 · 支持一回合多次检定' : '默认关闭 · 每回合仅裁定 1 项主检定', false));
      if (O('multi', false)) c.append(h('div', 'pg-sub', null, '单回合判定上限'), seg([[2, '最多 2 次'], [3, '最多 3 次（默认）']], S.multi, (v) => { S.multi = v; rr(); }));
      c.append(row('pause', '✦ 失败时暂停发送', O('pause', false) ? '开启 · 失败先问你要不要逆命' : '默认关闭 · 开启后失败先问你要不要逆命', false));
      if (O('pause', false)) c.append(h('div', 'pg-sub', null, '暂停触发范围'), seg([['both', '失败与大失败都暂停'], ['crit', '仅大失败时暂停']], S.pauseScope, (v) => { S.pauseScope = v; rr(); }),
        h('div', 'pg-sub', null, '暂停等待时长'), seg([['10', '10 秒'], ['18', '18 秒（默认）'], ['24', '24 秒']], S.pauseSec, (v) => { S.pauseSec = v; rr(); }));
      kids.push(c, h('div', 'pg-foot', null, '以上改动即时生效并自动保存，无需手动提交；面板重新打开或切换对话都会保留。'));
    }
    root.append(h('div', 'pg', null, ...kids));
  }

  // ================= 叙事阻尼器 =================
  const DAMP_NOTES = {
    show: '开启（默认）后，每轮回复楼层顶部会展示一枚紧凑的裁定状态胶囊。关闭后仅隐藏楼层界面的胶囊，后台裁定照常执行。',
    mode: '角色扮演（默认）：你只控制自己的角色；写作 · 上帝视角：允许你替任意角色落笔，仅拦截与既定设定矛盾的吃书。',
    pace: '标准拉扯：常规推进单轮上限 ±5、突破 ±12；慢热严苛：常规 ±3、突破 ±8，阈值再收紧 0.08。',
    r18: '开启（默认）后，发往云端决策模型的临时评估副本会自动脱敏，保留原文给主写作模型。',
    mvu: '开启（默认）后，后台结算层把变量写回楼层前按本轮裁定档位限制好感/防线单轮涨跌。',
    four: '开启（默认）后，无 MVU 变量表的普通卡自动维护 信任 / 防线 / 张力 / 筹码 四维状态，支持回退。',
    th: '触发裁定干预的概率门槛，范围 0.50–0.95，默认 0.72；越低越严格。',
    ms: '单次决策请求允许等待的最长时间，范围 300–30000 毫秒，默认 2500；超时静默放行，不阻塞正文。',
    rule: '可选补充规则（最多 2000 字），随状态快照一同发给决策模型，留空使用内置通用规则。',
  };
  function renderDamper(root, ctx) {
    const S = ns(ctx).damper, rr = () => ctx.rerender(), after = ctx.isAfter();
    root.textContent = '';
    const ex = (k) => S.help[k] ? h('div', 'pg-ex', null, DAMP_NOTES[k]) : NIL();
    const trow = (k, title, desc) => h('div', 'pg-row', null, h('div', 't', null, h('b', '', null, title, qmark(S, k, rr)), h('span', '', null, desc), ex(k)), sw(S[k], () => { S[k] = !S[k]; rr(); }, title));
    const clamp = (key, lo, hi, def, int) => (e) => { let v = parseFloat(e.target.value); if (isNaN(v)) { ctx.toast('请填写数字'); v = def; } v = Math.min(hi, Math.max(lo, v)); S[key] = int ? String(Math.round(v)) : String(v); ctx.toast('已保存'); rr(); };
    const kids = [];
    kids.push(h('div', 'pg-head', null, h('h3', '', null, '⚖️ 叙事阻尼器', qmark(S, 'about', rr)), sw(S.on, () => { S.on = !S.on; rr(); }, '启用叙事阻尼器'), h('span', 'pg-st', null, S.on ? '已开启' : '已关闭')));
    if (S.help.about) kids.push(h('div', 'pg-ex', null, '通用「防口胡与状态惯性」引擎：每轮正文生成前，轻量决策模型识别「替 NPC 强行落笔反应 / 无依据篡改事实」并限制数值涨跌。顶栏总开关控制是否介入正文。'));
    kids.push(h('div', 'pg-sub', null, `跟随全局默认（${S.on ? '已开启' : '已关闭'}）· 切换后只记住本局`));
    const c = h('div', 'pg-card', null, h('h4', '', null, h('span', '', null, '⚙️ 裁定与惯性设置 ', qmark(S, 'cfg', rr)), h('small', '', null, '改动即时生效 · 自动保存')));
    if (S.help.cfg) c.append(h('div', 'pg-ex', null, '每项标题右侧的 ? 可展开详细说明，点「收起」或 × 即可折叠。'));
    c.append(trow('show', '在对话楼层显示裁定结果', '默认开启：在每轮回复顶部展示状态胶囊与钳制摘要'));
    c.append(h('div', 'pg-sub', null, '判定模式', qmark(S, 'mode', rr)), ex('mode'), seg([['rp', '角色扮演'], ['god', '写作 · 上帝视角']], S.mode, (v) => { S.mode = v; rr(); }),
      h('div', 'pg-sub', null, S.mode === 'rp' ? '当前：你只控制主角，替 NPC 落笔反应或调用场外情报会被剥离' : '当前：可为任意角色落笔与切镜头，仅拦截与既定设定矛盾的吃书'));
    c.append(h('div', 'pg-sub', null, '阻尼模式', qmark(S, 'pace', rr)), ex('pace'), seg([['std', '标准拉扯（推荐）'], ['slow', '慢热严苛']], S.pace, (v) => { S.pace = v; rr(); }),
      h('div', 'pg-sub', null, S.pace === 'std' ? '当前：标准拉扯（常规 ±5 / 突破 ±12，适合大多数恋爱与剧情向游玩）' : '当前：慢热严苛（常规 ±3 / 突破 ±8，内部判定阈值自动再收紧 0.08）'));
    c.append(trow('r18', 'R18 送审语义分级脱敏', '默认开启：仅对决策副本三级脱敏，主写作提示词保留原文'),
      trow('mvu', '后台 MVU 数值涨跌钳制', '默认开启：结算落盘前按配额限制好感/防线单轮跳变'),
      trow('four', '无 MVU 卡自动维护四维状态', '默认开启：普通卡自动追踪信任 / 防线 / 张力 / 筹码，支持回退'));
    kids.push(c);
    const p = h('div', 'pg-card', null, h('h4', '', null, h('span', '', null, '判定参数'), h('small', '', null, '在「设置 → DSH Tavern → 决策模型」中管理连接')));
    p.append(h('div', 'pg-num', null, h('span', '', null, '决策模型'), h('select', 'pg-sel', { 'aria-label': '决策模型' }, h('option', '', null, '跟随默认'), h('option', '', null, '自定义（示例）'))));
    p.append(h('div', 'pg-sub', null, '判定阈值', qmark(S, 'th', rr)), ex('th'), h('input', 'pg-in s', { value: S.th, inputmode: 'decimal', 'aria-label': '判定阈值', onchange: clamp('th', 0.5, 0.95, 0.72) }), h('div', 'pg-sub', null, '范围 0.50–0.95，越低越严格，默认 0.72'));
    p.append(h('div', 'pg-sub', null, '请求超时上限', qmark(S, 'ms', rr)), ex('ms'), h('div', 'pg-num', null, h('input', 'pg-in s', { value: S.ms, inputmode: 'numeric', 'aria-label': '请求超时上限', onchange: clamp('ms', 300, 30000, 2500, true) }), h('span', 'pg-st', null, '毫秒')), h('div', 'pg-sub', null, '范围 300–30000 毫秒，超时静默放行，不阻塞正文'));
    p.append(h('div', 'pg-sub', null, '附加裁判准则', qmark(S, 'rule', rr)), ex('rule'), h('textarea', 'pg-ta', { placeholder: '留空使用内置通用规则', maxlength: 2000, 'aria-label': '附加裁判准则', value: S.rule, onchange: (e) => { S.rule = e.target.value; ctx.toast('已保存'); } }));
    kids.push(p, h('div', 'pg-foot', null, '以上改动即时生效并自动保存，无需手动提交；面板重新打开或切换对话都会保留。'));
    root.append(h('div', 'pg', null, ...kids));
  }

  // ================= 剧情罗盘 =================
  const ROUTES = {
    now: [['软铺垫 · 今期（2–5 轮）', '先让对方主动靠近：安排一次共同行动，埋下未说完的话。', '入线'], ['强牵引 · 今期', '让世界书里未触发的暗线人物提前露面，逼出主角选择。', '抉择'], ['硬性兑现 · 今期', '兑现上一轮埋下的承诺，把关系推到新阶段。', '升级']],
    mid: [['中期（5–20 轮）· 篇章弧转折', '隐藏支线浮出水面，阶段里程碑：信任被迫公开检验。', '高潮'], ['中期 · 副线', '反派获得情报优势，主线冲突升级。', '升级']],
    long: [['长期 · 终局蓝图', '终局结果：和解 / 决裂 / 共犯。每条分支都标出必须在中期完成的伏笔。', '抉择']],
  };
  function renderCompass(root, ctx) {
    const S = ns(ctx).compass, rr = () => ctx.rerender();
    root.textContent = '';
    const kids = [h('div', 'pg-head', null, h('h3', '', null, '🧭 剧情罗盘', h('button', 'pg-q', { type: 'button', 'aria-label': '详细说明', title: '结合人物卡、当前剧情与未触发的世界书暗线，推演今期 / 中期 / 长期多路线。', onclick: () => ctx.toast('结合人物卡、当前剧情与未触发的世界书暗线，推演多路线') }, '?')), sw(S.on, () => { S.on = !S.on; rr(); }, '剧情罗盘'), h('span', 'pg-st', null, S.on ? '已开启' : '已关闭'))];
    if (!S.on) {
      kids.push(h('div', 'pg-card dash', null, h('h4', '', null, '剧情罗盘已关闭'),
        h('div', 'pg-sub', null, '开启后，剧情罗盘会结合人物卡、当前剧情与未触发的世界书暗线，为您推演今期 / 中期 / 长期多路线分支方向，并支持点亮导向、脑暴讨论与一键分叉试玩。'),
        h('button', 'pg-btn p', { type: 'button', onclick: () => { S.on = true; rr(); } }, '开启剧情罗盘')));
    } else {
      kids.push(h('div', 'pg-sub', null, S.gen ? '状态：已推演（示例数据）' : '状态：已开启，尚未推演'));
      kids.push(seg([['now', '今期'], ['mid', '中期'], ['long', '长期'], ['brain', '脑暴'], ['book', '拆书']], S.range, (v) => { S.range = v; rr(); }));
      if (S.range === 'brain') {
        kids.push(h('div', 'pg-chips', null, ['🔍 挖掘未触发暗线', '⚡ 加一个冲突反转', '🎭 探讨角色真实动机', '🗝️ 设计破局契机', '🎭 给反派加反制', '🔥 压缩为1轮爆发', '🪝 埋中期伏笔', '🔀 改和解分支'].map((t) => h('button', 'pg-chip', { type: 'button', onclick: () => ctx.stub('脑暴: ' + t) }, t))));
      } else if (S.range === 'book') {
        kids.push(h('div', 'pg-card', null, h('h4', '', null, '小说拆书'), h('div', 'pg-sub', null, '拆解段数：单段 (~0.8万字) / 4段 (~3.2万字) / 10段 (~8万字) / 连拆全书'), h('button', 'pg-btn', { type: 'button', onclick: () => ctx.stub('小说拆书(需上传文件与模型)') }, '选择小说文件')));
      } else {
        kids.push(h('button', 'pg-btn p', { type: 'button', onclick: () => { ctx.stub('全层推演(真实模型调用)'); S.gen = true; rr(); } }, S.gen ? '重试推演' : '全层推演'));
        if (S.gen) (ROUTES[S.range] || []).forEach(([t, d, tag]) => kids.push(h('div', 'pg-route', null, h('b', '', null, t, h('span', 'pg-tag', { style: { marginLeft: '6px' } }, tag)), h('div', 'pg-sub', null, d), h('button', 'pg-btn', { type: 'button', onclick: () => ctx.toast('已点亮导向: ' + t) }, '应用'))));
      }
    }
    root.append(h('div', 'pg', null, ...kids));
  }

  // ================= 侧边导演 =================
  const MODELS = ['gemini-2.5-pro', 'gpt-4.1', 'claude-sonnet-4.5', 'deepseek-chat'];
  const PROMPTS = {
    plot: '和我商量接下来几轮的剧情走向：有哪些冲突、伏笔值得推进？',
    pace: '和我商量接下来几轮怎么调整节奏。看看哪些发展该加快，哪些该放慢，以及铺垫与阻力怎么安排。',
    char: '请为本局设计一位重要人物，并同步写入本局世界书。',
  };
  function renderDirector(root, ctx) {
    const S = ns(ctx).dir, rr = () => ctx.rerender(), after = ctx.isAfter();
    root.textContent = '';
    const msgs = h('div', 'pg-msgs', { 'aria-live': 'polite' }, S.msgs.map((m) => h('div', 'pg-m' + (m.u ? ' u' : ''), null, m.t)));
    const ta = h('textarea', '', { rows: 2, placeholder: '和导演聊剧情…', 'aria-label': '和导演聊剧情', oninput: (e) => { S.draft = e.target.value; send.disabled = !S.model || S.busy || !S.draft.trim(); } });
    ta.value = S.draft;
    const send = h('button', 'pg-send', { type: 'button', 'aria-label': '发送', disabled: !S.model || !S.draft.trim() }, '↑');
    const fill = (k) => () => { S.draft = (S.draft ? S.draft + '\n' : '') + PROMPTS[k]; ta.value = S.draft; send.disabled = !S.model || S.busy; ta.focus(); };
    const doSend = () => {
      if (!S.model) { ctx.toast('请先选择侧边导演的模型。'); return; }
      const t = S.draft.trim(); if (!t) return;
      S.msgs.push({ u: true, t }); S.draft = ''; S.busy = true; rr();
      setTimeout(() => {
        let r = '我看了最近几轮的正文。建议：先让冲突在下一轮自然升温，不要急着揭晓真相；把那条未触发的暗线作为中期伏笔，下一轮 Guide 可以写「保留角色自主反应，关系渐进变化」。要我把它排进待用 Guide 吗？';
        if (/人物|人物设计/.test(t)) { S.chars.push({ name: '青灯客', role: '剧情作用：为主角提供不可信的情报来源' }); r = '已设计人物档案「青灯客」，并同步写入本局世界书（非常驻条目）。可在「人物档案」中查看与编辑。'; }
        else if (/节奏/.test(t)) r = '节奏建议：第 1–2 轮放慢，铺垫环境与关系；第 3 轮加一次小阻力；第 4 轮再给出推进窗口。已整理为 Guide，可在「Guide」中查看。';
        if (/Guide|节奏|剧情/.test(t) && !/人物/.test(t)) S.guides.push(r.slice(0, 28) + '…');
        S.msgs.push({ t: r }); S.busy = false; S.ran = true; ctx.toast('导演回复为示例文本(未调用真实模型)'); rr();
      }, 600);
    };
    send.onclick = doSend;
    ta.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); doSend(); } };
    const pill = (label, fn, dis) => h('button', 'pg-pill', { type: 'button', onclick: fn, disabled: !!dis }, label);
    const listModal = (title, items, empty) => ctx.modal({ title, size: 'sm', body: (el) => { el.append(items.length ? h('div', '', null, items.map((x, i) => h('div', 'pg-route', null, `${i + 1}. ${x}`))) : h('div', 'pg-sub', null, empty)); } });
    const pills = h('div', 'pg-pills', null,
      pill('Guide', () => listModal('Guide 队列', S.guides, '待用 Guide 为空。')),
      pill('人物档案', () => listModal('人物档案', S.chars.map((c) => `${c.name} — ${c.role}`), '本局还没有人物档案。点击下方「人物设计」让导演生成。')),
      pill('查看轨迹', () => ctx.stub('查看子代理轨迹'), !S.ran),
      pill('重开对话', async () => { if (await ctx.confirm('重开对话将清空本局导演对话和 Guide 队列,保留已生成正文与模型选择。')) { S.msgs = []; S.guides = []; S.ran = false; rr(); } }),
      pill('讨论后续剧情', fill('plot')), pill('调控剧情节奏', fill('pace')), pill('人物设计', fill('char')));
    let mh; const pick = h('button', 'pg-btn', { type: 'button', onclick: () => { mh = ctx.modal({ title: '侧边导演模型', size: 'sm', body: (el, m) => { el.append(h('div', '', null, MODELS.map((m2) => h('button', 'pg-pill', { type: 'button', style: { display: 'block', width: '100%', margin: '6px 0', textAlign: 'left' }, onclick: () => { S.model = m2; mh && mh.close(); rr(); } }, (S.model === m2 ? '✓ ' : '') + m2)))); } }); } }, S.model || '选择导演模型');
    const bar = h('div', 'bar', null, pick, send);
    root.append(h('div', 'pg-dir', null, msgs, S.model ? NIL() : h('div', 'pg-sub', null, '请先选择侧边导演的模型。'), pills, h('div', 'pg-compose', null, ta, bar)));
    if (S.busy) msgs.append(h('div', 'pg-m', null, '导演正在回复…'));
    msgs.scrollTop = msgs.scrollHeight;
  }

  D.register({ id: 'fate-dice', title: '命运之骰', render: renderFate });
  D.register({ id: 'narrative-damper', title: '叙事阻尼器', render: renderDamper });
  D.register({ id: 'plot-compass', title: '剧情罗盘', render: renderCompass });
  D.register({ id: 'story-director', title: '侧边导演', render: renderDirector });
})();
