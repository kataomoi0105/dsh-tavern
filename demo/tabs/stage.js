// 舞台设置 (dsh-tavern:bubbles) + 舞台引擎 (dsh-tavern:stage-config). Source: tavern-plugin/packages/dsh-tavern-stage/src/client
// (asset-pack-card-ui.js StagePanel/StagePage, asset-pack-engine-ui.js EnginePage, global-settings.js, config-*.cjs, mixer.cjs, mod-manager.js)
// + src/client/asset-pack-widgets.js (StageSection, SwitchRow). Tab ids: 'bubbles', 'stage-config'.
(function () {
  const D = window.DemoTabs;
  const isAttrs = (a) => a && typeof a === 'object' && !a.nodeType && !Array.isArray(a);
  const h = (tag, cls, a, ...kids) => isAttrs(a) ? D.h(tag, cls, a, ...kids) : D.h(tag, cls, null, a, ...kids);

  // ---------- local data (real labels from source) ----------
  const SKINS = [['classic', '经典'], ['crt', '显像管'], ['aero', '千禧晴空']];
  const DIM_GROUPS = [['场景与转场', [['scene', '场景'], ['transitions', '转场'], ['weather', '天气'], ['lighting.time', '时段调色'], ['lighting.mood', '氛围调色']]],
    ['镜头', [['camera', '镜头'], ['camera.close', '近景'], ['dof', '景深']]],
    ['人物', [['cast', '出场'], ['outfit', '服装'], ['position', '站位'], ['gaze', '视线'], ['actorLight', '人物光照'], ['figure.light', '随景补光'], ['acts', '动作'], ['emotes', '漫符']]],
    ['效果', [['screenEffects', '画面效果'], ['titles', '标题']]], ['CG', [['cg', 'CG']]]];
  const FONTS = [['follow', '跟随皮肤'], ['sys', '系统字体'], ['hei', '黑体'], ['song', '宋体 · 仿宋'], ['kai', '楷体 · 手写'], ['round', '圆体'], ['fun', '趣味']];
  const FONT_CSS = { follow: 'inherit', sys: 'system-ui,sans-serif', hei: '"Microsoft YaHei","Noto Sans SC",sans-serif', song: '"Songti SC","Noto Serif SC",serif', kai: '"KaiTi","Kaiti SC",serif', round: '"Yuanti SC","Noto Sans SC",sans-serif', fun: '"Comic Sans MS","Noto Sans SC",cursive' };
  const MODS = [['phone', '手机', true], ['dice', 'AI检定', false], ['redaction', '数据删除', false], ['textcard', '文字演出', false], ['timer', '计时器', false]];
  const PACKS = [['示例卡 · 本卡素材包', '本卡使用', 14], ['通用背景', '全局', 32], ['通用音效', '全局', 21], ['配音试验包', '关闭', 6]];
  const SCRIPT = [
    { who: '', text: '夕阳把走廊染成了橘色。她停下脚步，回头看了你一眼。' },
    { who: '她', text: '今天……可以一起回去吗？', mood: '害羞' },
    { who: '', text: '(选择) 点头答应 / 假装没听见', choice: ['点头答应', '假装没听见'] }];

  function init(ctx) {
    const st = ctx.state;
    if (st.stage) return st.stage;
    return st.stage = {
      view: 'page', cfgTab: 'text', afterTab: 'switch', fold: {}, step: 0, auto: false,
      card: (ctx.data.cards && ctx.data.cards[0] && ctx.data.cards[0].name) || '示例人物卡',
      sw: { dialogue: { g: true, c: null }, voice: { g: true, c: null }, stage: { g: false, c: 'on' }, auto: { g: false, c: null } },
      narrator: { g: false, c: null }, mods: { phone: { g: false, c: null } },
      theme: 'classic', cardSkin: '', textScale: 100, textSpeed: 30, autoSpeed: 1.3, autoWait: 1.5, skipTitle: false, font: 'follow', subFont: 'follow',
      vol: { master: 80, bgm: 60, sfx: 70, ambience: 50, voice: 90, ui: 40 }, mute: {}, autoMix: true,
      quality: 'auto', fps: 'screen', reduceMotion: false, photo: true, topbar: 'follow', tbAuto: true,
      injection: { where: 'after', extra: '', template: '', parts: { 格式要求: true, 角色表: true, 情绪表: true } }, emotions: [],
      judge: { enabled: true, threshold: 0.5, cap: 30, timeout: 8000, pre: '' }, dims: {}, caps: { beat: 3, act: 2 }, dirty: false,
      voiceDef: '浏览器默认声音', voiceNar: '不配音', models: { director: '默认模型', judge: '决策模型', call: '默认模型' },
      runtime: { cubism: false, spine: false }, installed: { phone: true, dice: true, redaction: true, textcard: true, timer: true },
      packLamp: { 0: 'on', 1: 'on', 2: 'on', 3: 'off' }, openings: [{ name: '开场白 1', bg: '放学后的走廊', time: '黄昏', cg: '无', bgm: '日常' }, { name: '备选开场白 2', bg: '无背景', time: '自动', cg: '无', bgm: '无' }],
      cast: [{ name: '小夏', color: '#d9798a', outfits: ['校服', '便服'], voice: '默认' }, { name: '前辈', color: '#5c86c9', outfits: ['校服'], voice: '默认' }],
      searchPack: '',
    };
  }
  const eff = (x) => x.c != null ? x.c === 'on' : !!x.g;
  const word = (x) => x.c != null ? (x.c === 'on' ? '本卡开启' : '本卡关闭') : (x.g ? '全局开启' : '全局关闭');

  // ---------- css (both versions) ----------
  D.css(`
.stg-root input[role="switch"]:not(.x){appearance:none;-webkit-appearance:none;position:relative;flex:0 0 36px;width:36px;height:20px;margin:0;padding:0;border:0;border-radius:10px;background:#64748b;cursor:pointer;vertical-align:middle}
.stg-root input[role="switch"]::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .15s}
.stg-root input[role="switch"]:checked{background:#16766b}.stg-root input[role="switch"]:checked::after{transform:translateX(16px)}
.stg-root input[role="switch"]:focus-visible{outline:2px solid #16766b;outline-offset:3px}.stg-root input[role="switch"]:disabled{opacity:.6}
.stg-pk-row .ap-ui select,.stg-pk select{min-height:36px}.demo-md .ap-ui{background:transparent}.stg-f>input[type=checkbox]{justify-self:start;margin:0 0 4px}.stg-pk-row>select{flex:0 0 auto;max-width:9em}.stg-f{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}.stg-f>label{flex:0 0 auto}.ap-voice-row>span:first-child{flex:0 0 auto!important;min-width:3.5em;white-space:nowrap}.ap-voice-row>select{flex:1;min-width:0}
.stg-root{display:block}
.stg-pv{position:relative;border:1px solid var(--fork-line,var(--dsh-ui-border,rgba(0,0,0,.14)));border-radius:10px;overflow:hidden;background:#222;color:#fff;font-size:13px;isolation:isolate}
.stg-pv-bar{position:absolute;top:0;left:0;right:0;display:flex;gap:4px;padding:6px;z-index:3;transition:opacity .2s}
.stg-pv-bar button{min-height:28px;border:0;border-radius:6px;background:rgba(0,0,0,.45);color:#fff;padding:0 8px;font-size:12px;cursor:pointer}
.stg-root .ap-switch-main{flex-direction:row!important;display:flex!important;align-items:center;gap:8px;grid-template-columns:none!important}.stg-root .ap-switch-main>.ap-switch-name{order:0}.stg-root .ap-switch-main>.ap-kind-jump{order:1}.stg-root .ap-switch-main>:last-child:not(.ap-switch-name):not(.ap-kind-jump){order:3;margin-left:auto}.stg-root .ap-switch-main>span[style*=relative]{order:3;margin-left:auto}.stg-pv{max-width:760px}.stg-pv-bar .sp{flex:1}@media(max-width:560px){.stg-pv-bar .lbl{display:none}}
.ap-switch-main>.fork-mod-switch,.ap-switch-main>span:last-child:not(.ap-switch-name){margin-left:auto}.ap-switch-main>span[style*=relative]{margin-left:auto}
.stg-pv-stage{position:relative;aspect-ratio:16/9;background:linear-gradient(180deg,#f6c28b,#d9798a 55%,#4a3b5c);overflow:hidden}
.stg-pv[data-q=saver] .stg-pv-stage{background:linear-gradient(180deg,#e6b98a,#9a6a80)}
.stg-bgshape{position:absolute;left:0;right:0;bottom:0;height:34%;background:linear-gradient(180deg,rgba(0,0,0,.12),rgba(0,0,0,.4))}
.stg-win{position:absolute;top:18%;width:14%;height:30%;border-radius:4px;background:linear-gradient(180deg,#ffe9b8,#ffc58a);opacity:.8}
.stg-fig{position:absolute;bottom:0;left:50%;width:22%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;animation:stg-breathe 4s ease-in-out infinite}
.stg-pv[data-rm="1"] .stg-fig{animation:none}
.stg-fig i{display:block;width:44%;aspect-ratio:1;border-radius:50%;background:linear-gradient(180deg,#fbe3d3,#e7b9a0)}
.stg-fig b{display:block;width:100%;height:calc(var(--pvh,200px)*.42);margin-top:-4%;border-radius:40% 40% 4px 4px/30% 30% 4px 4px;background:linear-gradient(180deg,var(--fc,#d9798a),#7b3d56)}
@keyframes stg-breathe{50%{transform:translateX(-50%) translateY(-1.5%)}}
.stg-box{position:absolute;left:3%;right:3%;bottom:4%;padding:8px 12px 10px;border-radius:8px;background:rgba(20,18,30,.78);border:1px solid rgba(255,255,255,.25);min-height:30%}
.stg-name{display:inline-block;margin:-18px 0 4px -4px;padding:1px 10px;border-radius:6px;background:var(--fc,#d9798a);color:#fff;font-weight:600;font-size:12px}
.stg-name:empty{display:none}
.stg-text{line-height:1.6;min-height:3.2em}
.stg-ch{display:flex;flex-direction:column;gap:4px;margin-top:6px}
.stg-ch button{min-height:30px;border-radius:6px;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.12);color:#fff;cursor:pointer}
.stg-pv[data-skin=crt] .stg-pv-stage{filter:contrast(1.1) saturate(.8)}
.stg-pv[data-skin=crt] .stg-pv-stage::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 1px,transparent 1px 3px);pointer-events:none;z-index:2}
.stg-pv[data-skin=crt] .stg-box{background:rgba(0,16,4,.85);border-color:#4cff7a;color:#9dffb4;border-radius:2px;font-family:ui-monospace,monospace}
.stg-pv[data-skin=aero] .stg-box{background:linear-gradient(180deg,rgba(255,255,255,.7),rgba(190,225,255,.55));color:#12304f;border-color:#fff;border-radius:14px;backdrop-filter:blur(3px)}
.stg-pv[data-skin=aero] .stg-ch button{color:#12304f;background:rgba(255,255,255,.6);border-color:#fff}
.stg-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:4}
.stg-flash.go{animation:stg-fl .5s}
@keyframes stg-fl{0%{opacity:var(--fi,.9)}100%{opacity:0}}
.stg-shake.go{animation:stg-sh .4s}
@keyframes stg-sh{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.stg-pv-foot{display:flex;flex-wrap:wrap;gap:6px;padding:6px;background:var(--fork-bg,var(--dsh-ui-surface,#fff));color:var(--fork-ink,var(--dsh-ui-text,#222));align-items:center;font-size:12px}
.stg-pv-foot button{min-height:30px;padding:0 10px;border-radius:6px;border:1px solid var(--fork-line,var(--dsh-ui-border,rgba(0,0,0,.18)));background:transparent;color:inherit;cursor:pointer}
.stg-pv-foot .meta{margin-left:auto;opacity:.7}
.stg-auto-bar{height:3px;background:rgba(255,255,255,.2);position:absolute;left:0;right:0;bottom:0;z-index:3}.stg-auto-bar i{display:block;height:100%;width:0;background:#7fd1ff}
.stg-chat{padding:10px;background:var(--fork-bg-2,var(--dsh-ui-bg,#f4f1ec));color:var(--fork-ink,var(--dsh-ui-text,#222));display:flex;flex-direction:column;gap:8px;min-height:180px}
.stg-chat .nar{opacity:.75;font-size:13px}
.stg-chat .row{display:flex;gap:8px;align-items:flex-start}
.stg-chat .av{flex:none;width:32px;height:32px;border-radius:50%;background:var(--fc,#d9798a);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:600}
.stg-chat .bb{padding:6px 10px;border-radius:4px 12px 12px 12px;background:var(--fork-bg,var(--dsh-ui-surface,#fff));border:1px solid var(--fork-line,var(--dsh-ui-border,rgba(0,0,0,.12)))}
.stg-chat .mood{font-size:11px;margin-left:6px;padding:0 6px;border-radius:8px;background:var(--fc,#d9798a);color:#fff}
.stg-cfg{border:1px solid var(--fork-line,var(--dsh-ui-border,rgba(0,0,0,.14)));border-radius:10px;overflow:hidden;background:var(--fork-bg,var(--dsh-ui-surface,#fff));color:var(--fork-ink,var(--dsh-ui-text,#222))}
.stg-cfg-tabs{display:flex;border-bottom:1px solid var(--fork-line,var(--dsh-ui-border,rgba(0,0,0,.14)))}
.stg-cfg-tabs button{flex:1;min-height:40px;border:0;background:none;color:inherit;font-weight:600;cursor:pointer;border-bottom:2px solid transparent}
.stg-cfg-tabs button[aria-selected=true]{border-bottom-color:var(--fork-accent,#c06c52);color:var(--fork-accent,#c06c52)}
.stg-cfg-body{padding:10px 12px;display:flex;flex-direction:column;gap:10px}
.stg-cfg-lead{opacity:.7;font-size:12px}
.stg-f{display:grid;grid-template-columns:110px 1fr;gap:6px 10px;align-items:center}
.stg-f>label{font-weight:500}.stg-f .hint{grid-column:2;font-size:12px;opacity:.65;margin-top:-2px}
.stg-f input[type=range]{width:100%}.stg-f select,.stg-f input[type=text],.stg-f textarea,.stg-f input[type=number]{width:100%;min-height:32px;box-sizing:border-box}
.stg-val{font-variant-numeric:tabular-nums;opacity:.8;font-size:12px}
.stg-seg{display:inline-flex;border:1px solid var(--fork-line,var(--dsh-ui-border,rgba(0,0,0,.2)));border-radius:8px;overflow:hidden}
.stg-seg button{min-height:30px;border:0;border-right:1px solid var(--fork-line,var(--dsh-ui-border,rgba(0,0,0,.15)));background:none;color:inherit;padding:0 10px;cursor:pointer}.stg-seg button:last-child{border-right:0}
.stg-seg button[aria-pressed=true]{background:var(--fork-accent,#c06c52);color:#fff}
.stg-menu{position:absolute;z-index:50;background:var(--fork-bg,var(--dsh-ui-surface,#fff));color:var(--fork-ink,var(--dsh-ui-text,#222));border:1px solid var(--fork-line,var(--dsh-ui-border,rgba(0,0,0,.2)));border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.25);padding:4px;min-width:130px}
.stg-menu button{display:flex;width:100%;gap:6px;align-items:center;min-height:32px;border:0;background:none;color:inherit;text-align:left;padding:0 8px;border-radius:6px;cursor:pointer}
.stg-menu button:hover{background:var(--fork-hover,color-mix(in srgb,currentColor 9%,transparent))}
.stg-tip{margin:6px 0;padding:8px 10px;border-radius:8px;background:var(--fork-bg-2,color-mix(in srgb,currentColor 7%,transparent));font-size:12px}
.stg-mixrow{display:grid;grid-template-columns:70px 1fr 40px 32px;gap:6px;align-items:center}
.stg-mixrow button{min-height:28px}
.stg-chips{display:flex;flex-wrap:wrap;gap:6px}
.stg-chip{min-height:30px;padding:0 10px;border-radius:15px;border:1px solid var(--fork-line,var(--dsh-ui-border,rgba(0,0,0,.2)));background:none;color:inherit;cursor:pointer}
.stg-chip[aria-checked=true]{background:var(--fork-accent,#c06c52);border-color:transparent;color:#fff}
.stg-op-thumb{width:46px;height:28px;border-radius:3px;background:radial-gradient(circle at 50% 30%,#3a2a5c,#120d24 80%);margin:6px 0}
.ap-section:not([data-folded]) .stg-op-thumb{display:none}
.stg-op-big{width:240px;max-width:100%;aspect-ratio:16/9;border-radius:3px;background:radial-gradient(circle at 50% 30%,#3a2a5c,#120d24 80%)}
.stg-op-sub{font-size:12px;opacity:.7;margin-top:6px}.stg-op{grid-template-columns:70px 1fr}
.stg-wz-tabs{display:flex;border-bottom:1px solid rgba(128,128,128,.3);margin-bottom:10px}.stg-wz-tabs button{border:0;background:none;color:inherit;padding:8px 10px;border-bottom:2px solid transparent;cursor:pointer}.stg-wz-tabs button[aria-selected=true]{color:#c06c52;border-color:#c06c52;font-weight:600}
.stg-wz-bar{display:flex;gap:8px;margin-bottom:8px}.stg-wz-bar input{flex:1;min-height:32px}.stg-wz-pk{border:0;background:none;color:inherit}
.stg-wz-sub{color:#c06c52;border-bottom:1px solid rgba(128,128,128,.3);padding:6px 0;font-weight:600}
.stg-wz-row{display:flex;align-items:center;gap:8px;min-height:40px}.stg-wz-cards{display:flex;gap:14px;padding:6px 0;border-bottom:1px solid rgba(128,128,128,.3);margin-bottom:10px}.stg-wz-card{display:flex;align-items:center;gap:6px;font-size:13px}.stg-wz-card i{width:24px;height:24px;border-radius:6px}.stg-wz-card small{opacity:.7;margin-left:8px}
.stg-wz-add{width:54px;height:54px;border:1px dashed rgba(128,128,128,.5);border-radius:8px;background:none;color:inherit;font-size:20px}
.stg-wz-nav{display:flex;margin-top:12px;padding-top:10px;border-top:1px solid rgba(128,128,128,.3)}.stg-wz-next{background:#c9775c!important;color:#fff!important;border-color:transparent!important}
.stg-pk-empty{text-align:center;padding:36px 0;opacity:.8}
.ap-switch-main .fork-mod-switch[data-w=本卡开启]{color:#18a058}.ap-switch-main .fork-mod-switch[data-w=全局开启]{color:#3b6fd4}.ap-switch-main .fork-mod-switch[data-w=全局关闭],.ap-switch-main .fork-mod-switch[data-w=本卡关闭]{opacity:.65}
.stg-thumb{display:inline-block;width:46px;height:28px;border-radius:5px;vertical-align:middle;margin-right:6px;border:1px solid rgba(0,0,0,.2)}
`);

  // ---------- small builders ----------
  function help(text, label) { return h('button', 'ap-help', { type: 'button', 'aria-label': (label || '') + ' 说明', title: text, onclick: (e) => { e.stopPropagation(); window.__stgCtx.toast(text); } }, '?'); }
  function mkSection(S, title, kids, o) {
    o = o || {}; const key = o.key || title, folded = !!S.fold[key];
    const sec = h('section', 'ap-section' + (o.cls ? ' ' + o.cls : ''), { 'data-folded': folded || null, 'data-level': 1 });
    const body = h('div', 'ap-section-body', { hidden: folded || null }, kids);
    const tg = h('button', 'ap-section-toggle', { type: 'button', 'aria-expanded': !folded, onclick: () => { S.fold[key] = !S.fold[key]; sec.dataset.folded = S.fold[key] ? 'true' : ''; if (!S.fold[key]) sec.removeAttribute('data-folded'); body.hidden = !!S.fold[key]; tg.setAttribute('aria-expanded', !S.fold[key]); } },
      h('span', 'ap-section-title', title), o.meta != null ? h('span', 'ap-section-meta', o.meta) : null, h('span', 'ap-section-chevron', { 'aria-hidden': 'true' }, '⌄'));
    sec.append(h('header', 'ap-section-head', null, h('h3', '', null, tg, o.help ? help(o.help, title) : null), o.action || null), body);
    return sec;
  }
  function sw(checked, onChange, label, disabled) { return h('input', '', { type: 'checkbox', role: 'switch', 'aria-label': label, checked: checked || null, disabled: disabled || null, onchange: (e) => onChange(e.target.checked) }); }
  function row(label, value, hp, cls) { return h('div', 'fork-inline-field' + (cls ? ' ' + cls : ''), { 'data-kind': 'custom' }, h('span', 'fork-inline-label', null, h('span', 'fork-inline-label-text', label), hp ? help(hp, label) : null), h('span', 'fork-inline-value', value)); }
  function seg(opts, val, on, label) { const w = h('div', 'stg-seg', { role: 'radiogroup', 'aria-label': label }); opts.forEach(([v, t]) => w.append(h('button', '', { type: 'button', 'aria-pressed': String(v === val), onclick: () => { on(v); [...w.children].forEach((b, i) => b.setAttribute('aria-pressed', String(opts[i][0] === v))); } }, t))); return w; }
  function slider(min, max, step, val, fmt, on, label) {
    const out = h('span', 'stg-val', fmt(val)); const r = h('input', '', { type: 'range', min, max, step, value: val, 'aria-label': label, oninput: (e) => { const v = +e.target.value; out.textContent = fmt(v); on(v); } });
    return h('div', '', { style: { display: 'flex', gap: '8px', alignItems: 'center', width: '100%' } }, r, out);
  }
  function select(opts, val, on, label) { return h('select', '', { 'aria-label': label, onchange: (e) => on(e.target.value) }, opts.map(([v, t]) => h('option', '', { value: v, selected: v === val || null }, t))); }
  function tagBtn(x, name, on, disabled) {
    const w = h('span', '', { style: { position: 'relative', display: 'inline-block' } });
    const b = h('button', 'fork-mod-switch', { type: 'button', 'aria-haspopup': 'menu', 'aria-label': name + '：' + word(x) + '，更改', 'data-on': eff(x) || null, 'data-w': word(x), disabled: disabled || null, onclick: (e) => { e.stopPropagation(); if (w.querySelector('.stg-menu')) return closeMenus(); closeMenus(); const m = h('div', 'stg-menu', { role: 'menu', style: { right: 0, top: '100%' } }, [['全局开启', 'g', true], ['全局关闭', 'g', false], ['本卡开启', 'c', 'on'], ['本卡关闭', 'c', 'off']].map(([t, sc, v]) => h('button', '', { type: 'button', role: 'menuitemradio', 'aria-checked': String(word(x) === t), onclick: (ev) => { ev.stopPropagation(); if (sc === 'g') { x.g = v; x.c = null; } else x.c = v; closeMenus(); on(); } }, (word(x) === t ? '✓ ' : '　'), t))); w.append(m); setTimeout(() => document.addEventListener('click', closeMenus, { once: true }), 0); } }, h('span', '', null, word(x)), '⌄');
    w.append(b); return w;
  }
  function closeMenus() { document.querySelectorAll('.stg-menu').forEach((m) => m.remove()); }
  function pageHead(S, parent, title, hp, back) { return h('header', 'ap-subpage-head', { style: { display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 0 8px' } }, h('button', 'ap-icon-button', { type: 'button', 'aria-label': '返回' + parent, style: { minWidth: '44px', minHeight: '44px' }, onclick: back }, '‹'), h('span', '', { style: { opacity: .65 } }, parent), h('span', '', null, '›'), h('h2', '', { style: { margin: 0, fontSize: '16px', fontWeight: 600 } }, title), hp ? help(hp, title) : null); }
  const btn = (t, on, cls) => h('button', 'ap-manage dsh-tavern-btn' + (cls ? ' ' + cls : ''), { type: 'button', onclick: on }, t);

  // ---------- live preview ----------
  function makePreview(ctx, S, o) {
    o = o || {}; let timer = null, autoTimer = null, raf = null, shown = 0;
    const pv = h('div', 'stg-pv'), bar = h('div', 'stg-pv-bar'), stage = h('div', 'stg-pv-stage'), fig = h('div', 'stg-fig', null, h('i'), h('b'));
    const name = h('span', 'stg-name'), text = h('div', 'stg-text'), chs = h('div', 'stg-ch'), box = h('div', 'stg-box', null, name, text, chs), flash = h('div', 'stg-flash'), autoBar = h('div', 'stg-auto-bar', null, h('i'));
    const top = [['背景', '🖼'], ['BGM', '♪'], ['声音', '🔊'], ['手机', '📱'], ['电影模式', '🎬']];
    top.forEach(([t, ic]) => bar.append(h('button', '', { type: 'button', title: t, onclick: () => ctx.toast(t + '（预览里仅示意）') }, ic, h('span', 'lbl', ' ' + t))));
    bar.append(h('span', 'sp'), h('button', '', { type: 'button', 'aria-label': '设置', onclick: () => o.onConfig ? o.onConfig() : ctx.toast('设置') }, '⚙ 设置'));
    stage.append(h('i', 'stg-win', { style: { left: '10%' } }), h('i', 'stg-win', { style: { left: '72%' } }), h('div', 'stg-bgshape'), fig, flash, box, autoBar);
    const chat = h('div', 'stg-chat'); const foot = h('div', 'stg-pv-foot'); const meta = h('span', 'meta');
    const stageWrap = h('div', 'stg-shake', null, bar, stage);
    pv.append(stageWrap, chat, foot);
    function line() { return SCRIPT[S.step % SCRIPT.length]; }
    function typeLine() {
      clearInterval(timer); clearTimeout(autoTimer); cancelAnimationFrame(raf); const L = line(); const full = L.choice ? '“……” 她等着你的回答。' : L.text; shown = 0; autoBar.firstChild.style.width = '0';
      name.textContent = L.who; chs.textContent = '';
      const done = () => { text.textContent = full; if (L.choice) L.choice.forEach((c) => chs.append(h('button', '', { type: 'button', onclick: () => { S.step++; typeLine(); } }, c))); if (S.auto && !L.choice) { const wait = Math.max(0.4, S.autoWait + full.length * 0.05) / S.autoSpeed * 1000; const t0 = performance.now(); const tick = (n) => { const p = Math.min(1, (n - t0) / wait); autoBar.firstChild.style.width = (p * 100) + '%'; if (p < 1 && S.auto) raf = requestAnimationFrame(tick); else if (S.auto) { S.step++; typeLine(); } }; raf = requestAnimationFrame(tick); } };
      if (S.textSpeed >= 80) { done(); return; }
      text.textContent = ''; timer = setInterval(() => { shown++; text.textContent = full.slice(0, shown); if (shown >= full.length) { clearInterval(timer); done(); } }, Math.max(8, S.textSpeed));
    }
    function renderChat() {
      chat.textContent = ''; SCRIPT.slice(0, 2).forEach((L, i) => chat.append(L.who ? h('div', 'row', { style: { '--fc': S.cast[0].color } }, h('span', 'av', null, '夏'), h('div', '', null, h('div', '', { style: { fontSize: '12px', opacity: .7 } }, '小夏', L.mood ? h('span', 'mood', null, L.mood) : null), h('div', 'bb', { style: { fontSize: (14 * S.textScale / 100) + 'px' } }, L.text))) : h('div', 'nar', { style: { fontSize: (14 * S.textScale / 100) + 'px' } }, L.text)));
    }
    function refresh() {
      pv.dataset.skin = S.cardSkin || S.theme; pv.dataset.rm = S.reduceMotion ? '1' : '0'; pv.dataset.q = S.quality === 'saver' ? 'saver' : 'hi';
      const stageOn = eff(S.sw.stage) && eff(S.sw.dialogue), bubOn = eff(S.sw.dialogue);
      stage.style.display = bar.style.display = stageWrap.style.display = stageOn ? '' : 'none'; chat.style.display = !stageOn && bubOn ? '' : 'none';
      if (!stageOn && !bubOn) { chat.style.display = ''; chat.textContent = ''; chat.append(h('div', 'nar', null, SCRIPT[0].text + '\n\n“' + SCRIPT[1].text + '”（对话气泡关闭：普通文本）')); } else if (!stageOn) renderChat();
      box.style.fontSize = (13 * S.textScale / 100) + 'px'; box.style.fontFamily = FONT_CSS[S.font]; box.style.setProperty('--fc', S.cast[0].color); stage.style.setProperty('--fc', S.cast[0].color); fig.style.setProperty('--pvh', stage.clientHeight + 'px');
      bar.style.opacity = S.topbar === 'always' || (S.topbar === 'follow' && !S.tbAuto) ? 1 : (S.tbAuto ? .85 : 1);
      meta.textContent = (S.textSpeed >= 80 ? '瞬间' : S.textSpeed + ' ms/字') + ' · 自动 ' + S.autoSpeed.toFixed(1) + '×/' + S.autoWait.toFixed(1) + ' 秒 · ' + ({ auto: '自动画质', high: '高', mid: '中', saver: '省电' }[S.quality]) + (S.reduceMotion ? ' · 减少动态' : '');
    }
    function play() { S.step = 0; typeLine(); }
    const demo = (kind) => () => { const L = kind === 'flash' ? flash : stageWrap; const cls = kind === 'flash' ? 'go' : 'go'; if (kind === 'shake' && S.reduceMotion) return ctx.toast('减少动态已开：演出装饰保持静态并关闭震动'); L.style.setProperty('--fi', S.photo ? '.35' : '.95'); L.classList.remove(cls); void L.offsetWidth; L.classList.add(cls); };
    foot.append(h('button', '', { type: 'button', onclick: play }, '▶ 重播'), h('button', '', { type: 'button', 'aria-pressed': 'false', onclick: (e) => { S.auto = !S.auto; e.currentTarget.textContent = S.auto ? '⏸ 自动' : '▷ 自动'; typeLine(); } }, '▷ 自动'), h('button', '', { type: 'button', onclick: () => { S.step++; typeLine(); } }, '下一句'), h('button', '', { type: 'button', onclick: demo('flash') }, '闪光'), h('button', '', { type: 'button', onclick: demo('shake') }, '震动'), meta);
    pv.refresh = () => { refresh(); }; pv.restart = () => { refresh(); typeLine(); }; pv.stop = () => { clearInterval(timer); clearTimeout(autoTimer); cancelAnimationFrame(raf); };
    S._pv = pv; setTimeout(() => { if (pv.isConnected) { refresh(); typeLine(); } }, 30); const mo = new MutationObserver(() => { if (!pv.isConnected) { pv.stop(); mo.disconnect(); } }); mo.observe(document.body, { childList: true, subtree: true });
    return pv;
  }

  // ---------- CONFIG screen (声音 / 文字 / 画面 / 模组), source: config-screen.cjs, config-text.cjs, config-appearance.cjs, mixer.cjs ----------
  function configPanel(ctx, S, tabs, onChange) {
    const upd = () => { S._pv && S._pv.refresh(); onChange && onChange(); };
    const wrap = h('div', 'stg-cfg'), tabsEl = h('div', 'stg-cfg-tabs', { role: 'tablist', 'aria-label': '设置分类' }), body = h('div', 'stg-cfg-body');
    const T = [['sound', '声音', '音量与配音。'], ['text', '文字', '阅读节奏与字体。'], ['screen', '画面', '外观与效果。'], ['mods', '模组', '已启用模组的舞台设置。']].filter((t) => !tabs || tabs.includes(t[0]));
    function draw() {
      tabsEl.textContent = ''; T.forEach(([id, t]) => tabsEl.append(h('button', '', { type: 'button', role: 'tab', 'aria-selected': String(S.cfgTab === id), onclick: () => { S.cfgTab = id; draw(); } }, t)));
      body.textContent = ''; const cur = T.find((t) => t[0] === S.cfgTab) || T[0]; S.cfgTab = cur[0]; body.append(h('div', 'stg-cfg-lead', cur[2]));
      ({ sound: soundTab, text: textTab, screen: screenTab, mods: modsTab })[cur[0]](body);
    }
    const F = (label, ctl, hint, tip) => [h('label', '', null, label, tip ? help(tip, label) : null), ctl, hint ? h('div', 'hint', hint) : null];
    const grid = (...rows) => h('div', 'stg-f', rows.flat(2));
    function textTab(b) {
      b.append(h('div', 'stg-tip', { style: { fontSize: (13 * S.textScale / 100) + 'px', fontFamily: FONT_CSS[S.font] } }, '夕阳把走廊染成了橘色。她停下脚步，回头看了你一眼。', h('br'), '“今天……可以一起回去吗？”'));
      const skin = S.cardSkin || S.theme;
      b.append(grid(
        F('文字大小', slider(70, 140, 5, S.textScale, (v) => v + '%', (v) => { S.textScale = v; upd(); }, '文字大小'), '只调整当前皮肤「' + (SKINS.find((s) => s[0] === skin) || [0, '经典'])[1] + '」的文本框文字和选项；100% 是皮肤原本的字号。', '字越小，一页放得下越多。'),
        F('文字速度', slider(0, 80, 5, S.textSpeed, (v) => v >= 80 ? '瞬间' : v + ' ms/字', (v) => { S.textSpeed = v; upd(); S._pv && S._pv.restart(); }, '文字速度'), '打字机效果每个字的间隔；拉到最右边整句直接出现。默认 30 毫秒。'),
        F('自动阅读速度', slider(0.5, 3, 0.1, S.autoSpeed, (v) => v.toFixed(1) + ' 倍', (v) => { S.autoSpeed = v; upd(); }, '自动阅读速度'), '按倍率缩放无配音页的阅读时间和配音结束后的等待；不会截断正在播放的配音。默认 1.3 倍。立即生效。'),
        F('自动模式等待', slider(0, 5, 0.5, S.autoWait, (v) => v.toFixed(1) + ' 秒', (v) => { S.autoWait = v; upd(); }, '自动模式等待'), '配音结束后的基础停顿，再除以自动阅读速度；不会截断配音。'),
        F('舞台字体', select(FONTS, S.font, (v) => { S.font = v; upd(); }, '舞台字体'), '文本框、姓名牌、候选项和这个设置画面用的字体，选中立刻生效。'),
        F('字幕字体', select(FONTS, S.subFont, (v) => { S.subFont = v; upd(); }, '字幕字体'), '电影模式下字幕用的字体。'),
        F('跳过标题页', sw(S.skipTitle, (v) => { S.skipTitle = v; upd(); }, '跳过标题页'), '进入舞台时不显示卡的标题页，直接继续；新聊天的开场页照常出现。')));
      b.append(btn('恢复为 100%', () => { S.textScale = 100; upd(); draw(); }, 'ap-inline-link'));
    }
    function soundTab(b) {
      b.append(h('div', '', { style: { fontWeight: 600 } }, '各层音量'));
      [['master', '总音量'], ['bgm', '背景音乐'], ['sfx', '音效'], ['ambience', '环境音'], ['voice', '配音'], ['ui', '界面音效']].forEach(([k, t]) => {
        const out = h('span', 'stg-val', S.mute[k] ? '已静音' : S.vol[k]);
        const r = h('input', '', { type: 'range', min: 0, max: 100, value: S.vol[k], 'aria-label': t + '音量', disabled: S.mute[k] || null, oninput: (e) => { S.vol[k] = +e.target.value; out.textContent = S.vol[k]; } });
        const m = h('button', '', { type: 'button', title: S.mute[k] ? '取消静音' : '静音', 'aria-label': (S.mute[k] ? '取消静音' : '静音') + t, onclick: () => { S.mute[k] = !S.mute[k]; draw(); } }, S.mute[k] ? '🔇' : '🔈');
        b.append(h('div', 'stg-mixrow', null, h('span', '', null, t), r, out, m));
      });
      b.append(h('div', 'stg-cfg-lead', '每层各自静音，静音时滑块保留原值。'), h('div', 'stg-f', null, h('label', '', null, '自动混音', help('角色说话或打电话时，自动压低背景音乐、环境音和音效，让台词听得清；音效响起时也会稍稍压低背景音乐和环境音。关闭后各层只按滑块音量播放。', '自动混音')), sw(S.autoMix, (v) => { S.autoMix = v; }, '自动混音')),
        h('div', '', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, btn('试听配音', () => ctx.stub('试听本句配音（需要语音服务）')), btn('试听音效', () => ctx.stub('试听音效（demo 无音频）')), btn('试听界面音效', () => ctx.stub('试听界面音效'))));
    }
    function screenTab(b) {
      const skin = S.cardSkin;
      b.append(h('div', '', { style: { fontWeight: 600 } }, '外观'), grid(
        F('本卡皮肤', select([['', '未选择（用默认皮肤）'], ...SKINS], skin, (v) => { S.cardSkin = v; upd(); S.dirty = true; }, '本卡皮肤'), skin ? '只换这张卡的皮肤，导出卡时一起带走。' : '↺ 改用 舞台设置 › 舞台模式 › 皮肤 的默认皮肤。皮肤不可用时先退回默认皮肤，再退回「经典」。'),
        F('顶栏按钮', select([['follow', '跟随皮肤'], ['always', '一直显示'], ['auto', '自动隐藏']], S.topbar, (v) => { S.topbar = v; S.tbAuto = v !== 'always'; upd(); }, '顶栏按钮'), '背景、BGM、声音、手机、电影模式这一排按钮。自动隐藏：鼠标移到画面上方、打开菜单或用 Tab 时出现。默认跟随皮肤。')));
      b.append(skin ? btn('恢复为默认皮肤', () => { S.cardSkin = ''; upd(); draw(); }, 'ap-inline-link') : null);
      b.append(h('div', '', { style: { fontWeight: 600, marginTop: '4px' } }, '效果'), grid(
        F('画质', select([['auto', '自动'], ['high', '高'], ['mid', '中'], ['saver', '省电']], S.quality, (v) => { S.quality = v; upd(); }, '画质'), '自动：电脑用「高」，手机和平板用「中」，电量低或性能弱时用「省电」。这台设备现在是「高」。只记在这台设备上。'),
        F('帧率上限', select([['screen', '跟随屏幕'], ['60', '60'], ['30', '30']], S.fps, (v) => { S.fps = v; upd(); }, '帧率上限'), '上限越高越流畅，但会增加 GPU 负载和耗电。跟随屏幕不额外限帧；静止场景自动降帧。画质为「省电」时仍限制为 30 帧。'),
        F('减少动态', sw(S.reduceMotion, (v) => { S.reduceMotion = v; upd(); }, '减少动态'), '演出装饰保持静态并关闭震动；系统的减少动态设置同样生效。'),
        F('光敏保护', sw(S.photo, (v) => { S.photo = v; upd(); }, '光敏保护'), '默认开启：闪光保留颜色但减弱强度，红闪改为暗红。整个舞台每秒最多三次闪光。')));
    }
    function modsTab(b) {
      const on = MODS.filter(([id]) => id === 'phone' ? eff(S.mods.phone) : true);
      if (!on.length) return b.append(h('div', 'stg-tip', '没有已启用的模组'));
      on.forEach(([id, t]) => b.append(h('div', 'ap-switch-row', null, h('div', 'ap-switch-main', h('span', 'ap-switch-name', h('span', '', null, t)), id === 'phone' ? h('span', '', { style: { marginLeft: 'auto' } }, btn('设置 ›', () => ctx.stub('手机模组的舞台设置页（属于手机模组）'))) : h('span', '', { style: { marginLeft: 'auto', opacity: .7 } }, '本卡自带')))));
    }
    wrap.append(tabsEl, body); draw(); wrap.redraw = draw; return wrap;
  }

  function openingEditor(ctx, S, o) {
    const f = h('div', 'stg-f stg-op');
    f.append(h('label', '', null, '编辑开场白', help('选择要编辑的开场白，不会切换聊天正在使用的开场白。', '编辑开场白')), h('div', '', null, select([['0', '开场白']].concat(S.openings.slice(1).map((x, i) => [String(i + 1), x.name])), '0', () => {}, '编辑开场白'), h('div', 'stg-op-sub', '欢迎领取奖励。')),
      h('label', '', null, '开场背景'), h('div', '', null, h('div', 'stg-op-big'), h('small', '', null, '无')),
      h('label', '', null, '时段'), seg([['自动', '自动'], ['白天', '白天'], ['黄昏', '黄昏'], ['夜晚', '夜晚']], '自动', (v) => { o.time = v; }, '时段'),
      h('label', '', null, 'CG'), select([['无', '无'], ['CG 1', 'CG 1']], '无', () => {}, 'CG'),
      h('label', '', null, '出场人物'), h('span', '', null, ''),
      h('label', '', null, 'BGM'), select([['无', '无'], ['日常', '日常']], '无', () => {}, 'BGM'));
    return f;
  }
  function wizard(ctx, S) {
    S.wiz = S.wiz || { step: 0, pk: {} }; S.wiz.step = 0;
    ctx.modal({ title: '设置向导', size: 'md', body: (el) => {
      const W = S.wiz, steps = ['挑选素材', '自定义角色', '开场画面'];
      el.append(h('div', 'stg-wz-tabs', null, steps.map((t, i) => h('button', '', { type: 'button', 'aria-selected': String(W.step === i), onclick: () => { W.step = i; ctx.rerender(); } }, (i + 1) + ' ' + t))));
      if (W.step === 0) {
        el.append(h('div', 'stg-wz-bar', null, h('button', 'stg-wz-pk', { type: 'button', onclick: () => ctx.toast('全部素材包') }, '全部素材包 ⌄'), h('input', 'ap-search', { type: 'search', placeholder: '搜索名称或触发词', 'aria-label': '搜索名称或触发词' })),
          h('div', 'stg-wz-sub', '人物'),
          h('label', 'stg-wz-row', null, h('input', '', { type: 'checkbox' }), '系统设置（请勿删除）', h('span', '', { style: { marginLeft: 'auto' } }, '›')),
          h('div', 'stg-wz-cards', null, [['默认人物', '#e8c8e8'], ['默认旁白', '#bfe6d8']].map(([n, c]) => h('label', 'stg-wz-card', null, h('input', '', { type: 'checkbox' }), h('i', '', { style: { background: c } }), n, h('small', '', null, '未出图')))));
      } else if (W.step === 1) {
        el.append(mkSection(S, '本卡人物', [h('button', 'ap-icon-button stg-wz-add', { type: 'button', 'aria-label': '添加人物', onclick: () => ctx.stub('新建本卡人物') }, '+')], { key: 'wz本卡人物', help: '只属于这张卡的人物。' }));
      } else {
        el.append(h('h3', '', { style: { margin: '0 0 8px', fontSize: '15px' } }, '开场设置'), openingEditor(ctx, S, S.openings[0]));
      }
      const nav = h('div', 'stg-wz-nav'); if (W.step > 0) nav.append(btn('上一步', () => { W.step--; ctx.rerender(); }));
      nav.append(h('span', '', { style: { flex: 1 } }), btn(W.step === 2 ? '完成' : '下一步', () => { if (W.step === 2) { S.dirty = true; const m = ctx._modals[ctx._modals.length - 1]; m && m.close(); ctx.rerender(); } else { W.step++; ctx.rerender(); } }, 'ap-primary primary stg-wz-next'));
      el.append(nav);
    } });
  }
  // ---------- 素材包管理 / 导出 / 模组管理 (source: asset-pack-ui/catalogue/import/entry/character/figure/cg/voice/opening/style-ui) ----------
  const grad = (a, b, deg) => 'linear-gradient(' + (deg || 135) + 'deg,' + a + ',' + b + ')';
  const SECS = [['character', '角色'], ['figure', '立绘'], ['cg', 'CG'], ['voice', '语音'], ['opening', '开场'], ['style', '画风']];
  function mkPacks() {
    return [
      { id: 'p1', name: '示例卡 · 本卡素材包', ver: '1.2.0', author: '酒馆作者', src: '本卡', use: 'card', color: ['#d9798a', '#5c86c9'],
        character: [{ name: '小夏', note: '开朗的学妹', tags: '校服,便服' }, { name: '前辈', note: '沉稳的学长', tags: '校服' }],
        figure: [{ name: '小夏 · 校服 · 默认', emo: '默认', c: ['#f3b6c2', '#d9798a'] }, { name: '小夏 · 校服 · 害羞', emo: '害羞', c: ['#f7c6a3', '#d9798a'] }, { name: '前辈 · 校服 · 默认', emo: '默认', c: ['#a9c3ee', '#5c86c9'] }],
        cg: [{ name: '黄昏的走廊', trig: '走廊,黄昏', c: ['#f6a35c', '#6a4a8a'] }, { name: '雨中同伞', trig: '雨,伞', c: ['#6f8fb8', '#2e3a55'] }],
        voice: [{ name: '小夏 · 日常', trig: '小夏', note: '轻快、略带鼻音' }, { name: '旁白', trig: '旁白', note: '低沉平稳' }],
        opening: [{ name: '放学后的走廊', bg: '走廊', time: '黄昏', bgm: '日常' }],
        style: { palette: '暖橘', font: '黑体', filter: '柔光', radius: 12 } },
      { id: 'p2', name: '通用背景', ver: '2.0.1', author: 'DSH 官方', src: '目录 · 官方', use: 'global', color: ['#7aa57a', '#2e5a6a'],
        character: [], figure: [], cg: [{ name: '教室', trig: '教室', c: ['#e8d9a8', '#8a7a52'] }, { name: '夜晚街道', trig: '夜,街', c: ['#3a3a6a', '#12122a'] }, { name: '海边', trig: '海', c: ['#7ac3e0', '#2a6a9a'] }],
        voice: [], opening: [{ name: '空教室', bg: '教室', time: '午后', bgm: '无' }], style: { palette: '清爽', font: '系统', filter: '无', radius: 8 } },
      { id: 'p3', name: '通用音效', ver: '1.0.0', author: 'DSH 官方', src: '目录 · 官方', use: 'global', color: ['#c9a24a', '#6a4a2a'],
        character: [], figure: [], cg: [], voice: [{ name: '脚步声', trig: '走,脚步', note: '音效' }, { name: '开门', trig: '门', note: '音效' }, { name: '雨声', trig: '雨', note: '环境' }],
        opening: [], style: { palette: '默认', font: '系统', filter: '无', radius: 8 } },
      { id: 'p4', name: '配音试验包', ver: '0.3.0', author: '本机', src: '本机新建', use: 'off', color: ['#9a7ad9', '#3a2a6a'],
        character: [{ name: '试验角色', note: '', tags: '' }], figure: [], cg: [], voice: [{ name: '试音 1', trig: '', note: '' }], opening: [], style: { palette: '默认', font: '系统', filter: '无', radius: 8 } }];
  }
  const USE = { card: '本卡使用', global: '全局', off: '关闭' };
  const SEC_FIELDS = { character: [['name', '名称'], ['note', '备注'], ['tags', '服装 / 标签']], figure: [['name', '名称'], ['emo', '情绪']], cg: [['name', '名称'], ['trig', '触发词']], voice: [['name', '名称'], ['trig', '触发词'], ['note', '使用情景']], opening: [['name', '名称'], ['bg', '背景'], ['time', '时段'], ['bgm', '音乐']] };
  const SEC_NEW = { character: { name: '新角色', note: '', tags: '' }, figure: { name: '新立绘', emo: '默认', c: ['#cfcfe8', '#8a8ab0'] }, cg: { name: '新 CG', trig: '', c: ['#e0b0a0', '#704a5a'] }, voice: { name: '新语音', trig: '', note: '' }, opening: { name: '新开场', bg: '', time: '', bgm: '' } };
  function packManifest(p) {
    return { schema: 'dsh-asset-pack/1', id: p.id, name: p.name, version: p.ver, author: p.author,
      counts: { characters: p.character.length, figures: p.figure.length, cgs: p.cg.length, voices: p.voice.length, openings: p.opening.length },
      assets: [...p.character.map((a) => ({ kind: 'character', name: a.name })), ...p.figure.map((a) => ({ kind: 'figure', name: a.name, emotion: a.emo })), ...p.cg.map((a) => ({ kind: 'cg', name: a.name, triggers: (a.trig || '').split(',').filter(Boolean) })), ...p.voice.map((a) => ({ kind: 'voice', name: a.name, triggers: (a.trig || '').split(',').filter(Boolean) })), ...p.opening.map((a) => ({ kind: 'opening', name: a.name }))], style: p.style };
  }
  function copyBox(text, ctx) {
    const pre = h('pre', '', { style: { margin: 0, padding: '10px', maxHeight: '260px', overflow: 'auto', fontSize: '12px', background: 'rgba(127,127,127,.12)', borderRadius: '6px', whiteSpace: 'pre-wrap', wordBreak: 'break-all' } }, text);
    const b = btn('复制', async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { try { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); ok = document.execCommand('copy'); } catch (e2) { } }
      b.textContent = ok ? '已复制' : '请手动选中复制'; setTimeout(() => { b.textContent = '复制'; }, 1600);
    });
    return h('div', '', { style: { display: 'grid', gap: '6px' } }, pre, h('div', '', { style: { display: 'flex', justifyContent: 'flex-end' } }, b));
  }
  const closeTop = (ctx) => ctx._modals[ctx._modals.length - 1].close();
  function packManage(ctx, S) {
    const M = S._pm = S._pm || { packs: mkPacks(), sel: null, sec: 'character', q: '', sort: 'name', draft: null };
    ctx.modal({ title: '素材包管理', size: 'lg', body: (el) => {
      const wrap = h('div', 'ap-ui stg-pk', { style: { display: 'grid', gap: '10px' } }); el.append(wrap);
      const draw = () => { wrap.textContent = ''; M.sel ? editor() : list(); };
      function list() {
        const q = h('input', 'ap-search', { type: 'search', placeholder: '搜索素材包', 'aria-label': '搜索素材包', value: M.q, oninput: (e) => { M.q = e.target.value; rows(); } });
        const sort = h('select', '', { 'aria-label': '排序', onchange: (e) => { M.sort = e.target.value; rows(); } }, ...[['name', '名称'], ['count', '数量'], ['src', '来源']].map(([v, t]) => h('option', '', { value: v, selected: M.sort === v }, '排序：' + t)));
        wrap.append(h('div', '', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, q, sort, btn('新建素材包', () => { const p = { id: 'n' + Date.now(), name: '新素材包 ' + (M.packs.length + 1), ver: '0.1.0', author: '本机', src: '本机新建', use: 'card', color: ['#9ab', '#567'], character: [], figure: [], cg: [], voice: [], opening: [], style: { palette: '默认', font: '系统', filter: '无', radius: 8 } }; M.packs.push(p); M.sel = p.id; M.sec = 'character'; draw(); }), btn('导入…', () => { M.draft = ''; draw(); })));
        if (M.draft !== null) {
          const inp = h('input', 'ap-search', { type: 'url', placeholder: '粘贴素材包链接', 'aria-label': '素材包链接', value: M.draft, oninput: (e) => { M.draft = e.target.value; } });
          wrap.append(h('div', '', { style: { display: 'grid', gap: '6px', padding: '10px', border: '1px dashed currentColor', borderRadius: '8px' } }, h('div', '', { style: { fontSize: '12px', opacity: .7 } }, '导入素材包：粘贴链接，或选择 ZIP（demo 中选择 ZIP 会导入一个示例包）。'), inp,
            h('div', '', { style: { display: 'flex', gap: '6px', justifyContent: 'flex-end' } }, btn('取消添加', () => { M.draft = null; draw(); }), btn('选择 ZIP', () => { M.packs.push({ id: 'i' + Date.now(), name: '导入的素材包 ' + (M.packs.length + 1), ver: '1.0.0', author: '未知', src: '导入 ZIP', use: 'off', color: ['#e0a070', '#704a3a'], character: [], figure: [], cg: [{ name: '导入 CG', trig: '', c: ['#e0b0a0', '#704a5a'] }], voice: [], opening: [], style: { palette: '默认', font: '系统', filter: '无', radius: 8 } }); M.draft = null; ctx.toast('已导入'); draw(); }), btn('下载', () => { if (!M.draft.trim()) return ctx.toast('请输入素材包链接'); M.draft = null; ctx.toast('demo 不联网，已忽略'); draw(); }, 'ap-primary primary'))));
        }
        const box = h('div', '', { style: { display: 'grid', gap: '8px' } }); wrap.append(box);
        function rows() {
          box.textContent = '';
          const n = (p) => p.character.length + p.figure.length + p.cg.length + p.voice.length + p.opening.length;
          const ps = M.packs.filter((p) => p.name.includes(M.q)).sort((a, b) => M.sort === 'count' ? n(b) - n(a) : M.sort === 'src' ? a.src.localeCompare(b.src) : a.name.localeCompare(b.name));
          if (!ps.length) box.append(h('div', 'stg-pk-empty', null, '没有符合的素材包'));
          ps.forEach((p) => box.append(h('div', 'ap-switch-row stg-pk-row', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 10px', minHeight: '56px', padding: '6px 4px', borderBottom: '1px dashed rgba(127,127,127,.35)' } },
            h('div', '', { style: { width: '44px', height: '44px', borderRadius: '8px', flex: '0 0 auto', background: grad(p.color[0], p.color[1]) } }),
            h('div', '', { style: { flex: '1 1 140px', minWidth: 0 } }, h('div', '', { style: { fontWeight: 600 } }, p.name), h('div', '', { style: { fontSize: '12px', opacity: .7 } }, 'v' + p.ver + ' · ' + p.src + ' · ' + n(p) + ' 项')),
            h('select', '', { 'aria-label': '使用状态', onchange: (e) => { p.use = e.target.value; } }, ...Object.entries(USE).map(([v, t]) => h('option', '', { value: v, selected: p.use === v }, t))),
            btn('编辑', () => { M.sel = p.id; M.sec = 'character'; draw(); }),
            btn('另存一份', () => { const c = JSON.parse(JSON.stringify(p)); c.id = 'c' + Date.now(); c.name = p.name + ' 副本'; c.src = '本机新建'; M.packs.push(c); rows(); }),
            btn('删除', async () => { if (await ctx.confirm('删除素材包「' + p.name + '」及其文件？')) { M.packs = M.packs.filter((x) => x !== p); rows(); } }))));
        }
        rows();
      }
      function editor() {
        const p = M.packs.find((x) => x.id === M.sel); if (!p) { M.sel = null; return draw(); }
        const name = h('input', 'ap-search', { value: p.name, 'aria-label': '名称', maxlength: 256, oninput: (e) => { p.name = e.target.value.trim() ? e.target.value : p.name; } });
        wrap.append(h('div', '', { style: { display: 'flex', gap: '8px', alignItems: 'center' } }, btn('‹ 返回', () => { M.sel = null; draw(); }), name, btn('导出', () => exportSheet(ctx, S, p))),
          h('div', '', { style: { fontSize: '12px', opacity: .7 } }, 'v' + p.ver + ' · ' + p.author + ' · ' + p.src));
        wrap.append(seg(SECS, M.sec, (v) => { M.sec = v; draw(); }, '素材分类'));
        const body = h('div', '', { style: { display: 'grid', gap: '8px' } }); wrap.append(body);
        if (M.sec === 'style') {
          const s = p.style;
          [['palette', '主色调', ['默认', '暖橘', '清爽', '冷蓝', '黑金']], ['font', '字体', ['系统', '黑体', '宋体', '楷体']], ['filter', '滤镜', ['无', '柔光', '胶片', '黑白']]].forEach(([k, t, o]) => body.append(h('div', 'stg-f', null, h('label', '', null, t), h('select', '', { 'aria-label': t, onchange: (e) => { s[k] = e.target.value; prev(); } }, ...o.map((x) => h('option', '', { value: x, selected: s[k] === x }, x))))));
          body.append(h('div', 'stg-f', null, h('label', '', null, '圆角 ' + s.radius + 'px'), h('input', '', { type: 'range', min: 0, max: 24, value: s.radius, 'aria-label': '圆角', oninput: (e) => { s.radius = +e.target.value; e.target.previousSibling.textContent = '圆角 ' + s.radius + 'px'; prev(); } })));
          const pv = h('div', '', { style: { padding: '14px', color: '#fff', minHeight: '70px' } }); body.append(h('div', '', { style: { fontSize: '12px', opacity: .7 } }, '预览'), pv);
          const prev = () => { pv.style.background = grad(p.color[0], p.color[1]); pv.style.borderRadius = s.radius + 'px'; pv.style.filter = s.filter === '黑白' ? 'grayscale(1)' : s.filter === '柔光' ? 'brightness(1.1) saturate(.9)' : s.filter === '胶片' ? 'sepia(.4)' : ''; pv.style.fontFamily = s.font === '宋体' ? 'serif' : ''; pv.textContent = '「……你、你还有什么事？」 · ' + s.palette; }; prev();
          return;
        }
        const arr = p[M.sec], F = SEC_FIELDS[M.sec];
        body.append(h('div', '', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, h('span', '', { style: { flex: 1, opacity: .7, fontSize: '12px' } }, SECS.find((x) => x[0] === M.sec)[1] + ' · ' + arr.length + ' 项'), btn('添加', () => { arr.push(JSON.parse(JSON.stringify(SEC_NEW[M.sec]))); draw(); })));
        if (!arr.length) body.append(h('div', 'stg-pk-empty', null, '这个分类还没有素材'));
        arr.forEach((a, i) => body.append(h('div', '', { style: { display: 'flex', gap: '8px', alignItems: 'flex-start', padding: '8px', border: '1px solid rgba(127,127,127,.3)', borderRadius: '8px', flexWrap: 'wrap' } },
          a.c ? h('div', '', { style: { width: '64px', height: '64px', borderRadius: '6px', flex: '0 0 auto', background: grad(a.c[0], a.c[1]) } }) : h('div', '', { style: { width: '64px', height: '64px', borderRadius: '6px', flex: '0 0 auto', display: 'grid', placeItems: 'center', background: 'rgba(127,127,127,.15)', fontSize: '22px' } }, M.sec === 'voice' ? '🔊' : M.sec === 'character' ? '👤' : '🎬'),
          h('div', '', { style: { flex: 1, minWidth: '180px', display: 'grid', gap: '4px' } }, ...F.map(([k, t]) => h('label', '', { style: { display: 'flex', gap: '6px', alignItems: 'center', fontSize: '12px' } }, h('span', '', { style: { width: '64px', opacity: .7 } }, t), h('input', 'ap-search', { value: a[k] || '', 'aria-label': t, style: { flex: 1 }, oninput: (e) => { a[k] = e.target.value; } })))),
          h('div', '', { style: { display: 'flex', gap: '4px' } }, M.sec === 'voice' ? btn('试听', () => ctx.toast('试听：' + a.name)) : null, btn('删除', async () => { if (await ctx.confirm('从素材包「' + p.name + '」中删除它？')) { arr.splice(i, 1); draw(); } })))));
      }
      draw();
    } });
  }
  function moreMenu(ctx, S) {
    ctx.modal({ title: '素材包', size: 'sm', body: (el) => {
      const row = (t, d, f) => h('button', 'ap-inline-link', { type: 'button', style: { display: 'block', textAlign: 'left', width: '100%', padding: '10px 4px', borderBottom: '1px dashed rgba(127,127,127,.35)' }, onclick: f }, h('div', '', { style: { fontWeight: 600 } }, t), h('div', '', { style: { fontSize: '12px', opacity: .7 } }, d));
      el.append(row('导入卡 ZIP', '选择 DSH 人物卡 ZIP，连同素材包一起导入（demo 不读文件）', () => ctx.toast('demo 不读取文件')), row('导入素材包…', '粘贴链接或选择 ZIP', () => { closeTop(ctx); (S._pm = S._pm || { packs: mkPacks(), sel: null, sec: 'character', q: '', sort: 'name', draft: null }).draft = ''; packManage(ctx, S); }), row('素材包管理', '查看、编辑、新建素材包', () => { closeTop(ctx); packManage(ctx, S); }), row('导出人物卡', '含本卡素材包与模组', () => { closeTop(ctx); exportSheet(ctx, S); }));
    } });
  }
  function exportSheet(ctx, S, pack) {
    const M = S._pm = S._pm || { packs: mkPacks(), sel: null, sec: 'character', q: '', sort: 'name', draft: null };
    const st = S._exp = S._exp || { fmt: 'dsh', zip: true };
    ctx.modal({ title: pack ? '导出素材包' : '导出人物卡', size: 'md', body: (el) => {
      const out = h('div', 'ap-ui'); const cardPacks = M.packs.filter((p) => p.use === 'card');
      const draw = () => {
        out.textContent = '';
        const man = pack ? packManifest(pack) : { schema: 'dsh-card/1', name: S.card, format: st.fmt, compressAssets: st.zip, packs: cardPacks.map((p) => packManifest(p)), mods: MODS.filter((m) => S.installed[m[0]]).map((m) => m[0]) };
        out.append(h('div', '', { style: { fontSize: '12px', opacity: .7, margin: '6px 0' } }, 'demo 无法下载文件，下方是将要导出的清单，可复制。'), copyBox(JSON.stringify(man, null, 2), ctx));
      };
      if (!pack) el.append(h('div', 'stg-f', null, h('label', '', null, '格式'), seg([['dsh', 'DSH'], ['json', 'JSON'], ['png', 'PNG']], st.fmt, (v) => { st.fmt = v; draw(); }, '格式'), h('label', '', null, '压缩素材'), sw(st.zip, (v) => { st.zip = v; draw(); }, '压缩素材')), h('p', 'stg-cfg-lead', '导出时连同本卡素材包（' + cardPacks.length + ' 个）和模组一起打包。'));
      el.append(out, h('div', '', { style: { display: 'flex', justifyContent: 'flex-end', marginTop: '8px' } }, btn('关闭', () => closeTop(ctx)))); draw();
    } });
  }

  // ---------- 舞台设置 pages ----------
  function renderBubbles(root, ctx) {
    window.__stgCtx = ctx; const S = init(ctx); root.textContent = ''; closeMenus();
    const after = ctx.isAfter(); const re = () => ctx.rerender();
    const wrap = h('div', 'stg-root fork-tab-scroll'); const ui = h('div', 'ap-ui ap-stage', { style: { padding: '8px 10px 24px' } }); wrap.append(ui); root.append(wrap);
    ui.append(h('h2', 'ap-sr-only', { style: { position: 'absolute', clip: 'rect(0 0 0 0)', width: '1px', height: '1px', overflow: 'hidden' } }, '舞台设置'));
    const back = () => { S.view = 'page'; re(); };
    if (S.view === 'dialogue') return ui.append(dialoguePage(ctx, S, back));
    if (S.view === 'voice') return ui.append(voicePage(ctx, S, back));
    if (S.view === 'engine') return ui.append(enginePage(ctx, S, back));
    if (S.view === 'autocast') return ui.append(autoCastPage(ctx, S, back));
    if (S.view === 'opening') return ui.append(openingPage(ctx, S, back));
    if (S.view.startsWith('mod:')) return ui.append(modPage(ctx, S, S.view.slice(4), back));
    if (after) return afterPage(ctx, S, ui);
    if (S.enabled === undefined) S.enabled = false;
    if (!S.enabled) { return ui.append(h('div', 'ap-stage-first', { style: { padding: '24px 0' } }, h('h3', '', { style: { margin: '0 0 12px', fontSize: '16px', fontWeight: 600 } }, '这张卡还没有舞台设置'), h('div', '', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, h('button', 'ap-manage dsh-tavern-btn ap-primary primary', { type: 'button', style: { minHeight: '40px', padding: '0 20px' }, onclick: () => { S.enabled = true; S.sw.dialogue.c = 'on'; S.dirty = true; re(); wizard(ctx, S); } }, '💬 启用舞台（对话气泡）'), help('启用后这张卡会写入舞台设置，对话气泡随之开启。', '启用舞台')))); }
    if (!S.foldInit) { S.foldInit = 1; S.fold['开场设置'] = true; S.fold['提示词'] = true; }
    const page = h('div', 'ap-card ap-stage-page');
    ui.append(page);
    // 基础设置
    const status = h('span', 'ap-save-state', { role: 'status', 'data-state': 'idle' }, '已保存');
    const open = (v) => () => { S.view = v; re(); };
    const switchRow = (key, label, icon, status2, onOpen, blockedText) => h('div', 'ap-switch-row has-tag' + (onOpen ? ' is-openable' : ''), { 'data-disabled': blockedText || null, onclick: onOpen ? (e) => { if (!e.target.closest('button,input,a')) onOpen(); } : null }, h('div', 'ap-switch-main', h('span', 'ap-switch-name', h('span', 'ap-glyph', null, icon), h('span', '', null, label), blockedText ? help(blockedText, label) : null), status2 || null, tagBtn(S.sw[key], label, () => { S.dirty = true; re(); }, !!blockedText)));
    const jump = (t, on) => h('button', 'ap-kind-jump', { type: 'button', 'aria-label': t, title: t, onclick: (e) => { e.stopPropagation(); on(); } }, '›');
    const blocked = !eff(S.sw.dialogue) ? '先打开对话气泡' : null;
    page.append(mkSection(S, '基础设置', [
      switchRow('dialogue', '对话气泡', '💬', jump('对话气泡设置', open('dialogue')), open('dialogue')),
      switchRow('voice', '配音', '🔊', jump('配音设置', open('voice')), open('voice')),
      switchRow('stage', '舞台模式', '🎭', jump('舞台模式设置', open('engine')), open('engine'), blocked),
      switchRow('auto', '自动素材', '✨', jump('自动素材设置', open('autocast')), open('autocast'))], {
      cls: 'ap-stage-basic', help: '每个开关和模组一样有四种状态：全局开启 / 关闭对没有单独设置的卡生效，并清除这张卡的设置；本卡开启 / 关闭只在这张卡生效，本卡关闭优先。', action: h('span', 'ap-stage-head-tools', status, btn('设置向导', () => wizard(ctx, S), 'ap-wizard-open'))
    }));
    // 模组
    page.append(mkSection(S, '模组', [h('div', 'ap-mod-rows', null, MODS.filter((m) => m[2]).map(([id, t, sw2]) => h('div', 'ap-switch-row has-tag is-openable', { onclick: (e) => { if (!e.target.closest('button')) { S.view = 'mod:' + id; re(); } } }, h('div', 'ap-switch-main', h('span', 'ap-switch-name', h('span', '', null, t)), jump(t + '设置', () => { S.view = 'mod:' + id; re(); }), sw2 ? tagBtn(S.mods.phone, t, () => re()) : h('span', 'fork-mod-declared', { 'data-sw': 'card', title: '用到它的卡自己声明' }, '本卡自带')))))], { meta: 1, help: '全局开启 / 关闭对所有卡生效；检定、数据删除、文字演出、计时器由卡或舞台皮肤自带，没有开关，只在自带它们的卡上列出。' }));
    // 素材包
    page.append(packSection(ctx, S, re));
    // 人物
    page.append(castSection(ctx, S, re));
    page.append(openingSection(ctx, S, re, open('opening')));
    page.append(promptsSection(ctx, S, open));
  }
  const lampWord = { on: '本卡使用', off: '关闭', global: '全局' };
  function packSection(ctx, S, re) {
    const q = h('input', 'ap-search', { type: 'search', placeholder: '搜索素材包', 'aria-label': '搜索素材包', value: S.searchPack, oninput: (e) => { S.searchPack = e.target.value; draw(); } });
    const list = h('div', 'ap-pack-list'); function draw() { list.textContent = ''; PACKS.forEach((p, i) => { if (S.searchPack && !p[0].includes(S.searchPack)) return; const on = S.packLamp[i] === 'on'; list.append(h('div', 'ap-pack-row', { style: { display: 'flex', alignItems: 'center', gap: '8px', minHeight: '44px' } }, h('i', 'ap-lamp-dot', { 'data-state': on ? 'on' : 'off', style: { width: '10px', height: '10px', borderRadius: '50%', background: on ? '#4caf7a' : '#999', flex: 'none' } }), h('span', 'ap-pack-name', { style: { flex: 1 } }, p[0]), h('span', 'ap-section-meta', null, p[2] + ' 项'), h('button', 'fork-mod-switch', { type: 'button', onclick: () => { S.packLamp[i] = on ? 'off' : 'on'; draw(); } }, on ? '本卡使用' : p[1] === '全局' ? '全局' : '关闭'))); }); }
    draw();
    const act = h('span', '', { style: { display: 'inline-flex', gap: '6px' } }, btn('管理', () => packManage(ctx, S)), btn('导出', () => exportSheet(ctx, S)), h('button', 'ap-icon-button', { type: 'button', 'aria-label': '更多', onclick: () => moreMenu(ctx, S) }, '…'));
    if (!ctx.isAfter()) return beforePacks(ctx, S, re);
    return mkSection(S, '素材包', [h('div', '', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, q, btn('管理', () => packManage(ctx, S)), btn('导入卡 ZIP', () => moreMenu(ctx, S)), btn('导出', () => exportSheet(ctx, S))), list, h('button', 'ap-inline-link', { type: 'button', onclick: () => ctx.stub('去舞台素材安装或新建') }, '去舞台素材安装或新建 ›')], { cls: 'ap-pack-section', meta: PACKS.length, help: '这张卡用到的素材包，「导出」把人物卡连同本卡素材包和模组打成 DSH 人物卡，「导入」打开卡片 ZIP。' });
  }
  const ICO = { '⚲': '<path d="M4 7h16M7 12h10M10 17h4"/>', '⇅': '<path d="M8 5v14M8 19l-3-3M8 19l3-3M16 19V5M16 5l-3 3M16 5l3 3"/>', '⤴': '<path d="M12 15V4M8 8l4-4 4 4M5 14v6h14v-6"/>', '⤓': '<path d="M12 4v11M8 11l4 4 4-4M5 20h14"/>', '＋': '<path d="M12 5v14M5 12h14"/>' };
  function assetStore(ctx) { const st = ctx.state; return st.stageAssets = st.stageAssets || { q: '', sort: 'name', filter: 'all', items: [{ name: '系统设置（请勿删除）', size: 1, on: false, voice: true }] }; }
  function beforePacks(ctx, S, re) {
    const A = assetStore(ctx), M = S._bm = S._bm || { manage: false, q: '', filter: 'all', sort: 'name' };
    const sub = { cls: 'ap-pack-section', meta: A.items.length };
    const act = M.manage ? h('button', 'ap-manage dsh-tavern-btn', { type: 'button', style: { color: '#e8683a', borderColor: 'transparent', background: 'rgba(232,104,58,.12)', minHeight: '28px', fontSize: '12px' }, onclick: () => { M.manage = false; re(); } }, '完成')
      : h('button', 'ap-manage dsh-tavern-btn', { type: 'button', onclick: () => { M.manage = true; re(); } }, '管理');
    if (!M.manage) { const used = A.items.filter((x) => x.on); return mkSection(S, '素材包', [used.length ? h('div', '', null, used.map((x) => h('div', '', { style: { minHeight: '40px', display: 'flex', alignItems: 'center' } }, x.name))) : h('div', '', { style: { textAlign: 'center', padding: '20px 0', opacity: .8 } }, h('div', '', { style: { fontSize: '20px' } }, '📥'), '未使用素材包')], Object.assign(sub, { action: act, help: '这张卡用到的素材包。' })); }
    const list = h('div', 'ap-pack-list');
    const draw = () => { list.textContent = ''; let it = A.items.filter((x) => (!M.q || x.name.includes(M.q)) && (M.filter === 'all' || (M.filter === 'on' ? x.on : !x.on)));
      it = it.slice().sort((a, b) => M.sort === 'name' ? a.name.localeCompare(b.name, 'zh') : b.size - a.size);
      if (!it.length) list.append(h('div', '', { style: { opacity: .6, padding: '12px 0' } }, '没有匹配的素材包'));
      it.forEach((x) => list.append(h('div', 'ap-pack-row', { style: { display: 'flex', alignItems: 'center', gap: '8px', minHeight: '44px' } }, h('span', '', { style: { flex: 1 } }, x.name, x.voice ? ' 🎤' : ''), h('button', 'dsh-tavern-btn', { type: 'button', style: { borderRadius: '14px', minHeight: '28px' }, onclick: () => { x.on = !x.on; draw(); } }, x.on ? '开启' : '关闭')))); };
    const q = h('input', 'ap-search', { type: 'search', placeholder: '搜索素材包', 'aria-label': '搜索素材包', value: M.q, style: { flex: 1, minWidth: 0 }, oninput: (e) => { M.q = e.target.value; draw(); } });
    const ib = (t, lab, on) => { const b = h('button', 'ap-icon-button', { type: 'button', 'aria-label': lab, title: lab, style: { minWidth: '36px', minHeight: '36px', background: 'none', border: 0, color: 'inherit', fontSize: '16px' }, onclick: on }); b.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICO[t] || '') + '</svg>'; return b; };
    draw();
    return mkSection(S, '素材包', [h('div', '', { style: { display: 'flex', gap: '6px', alignItems: 'center' } }, q, ib('⚲', '筛选', () => { M.filter = { all: 'on', on: 'off', off: 'all' }[M.filter]; ctx.toast('筛选：' + { all: '全部', on: '已开启', off: '未开启' }[M.filter]); draw(); }), ib('⇅', '排序', () => { M.sort = M.sort === 'name' ? 'size' : 'name'; ctx.toast('排序：' + (M.sort === 'name' ? '名称' : '大小')); draw(); })), list,
      h('button', 'ap-inline-link', { type: 'button', style: { color: '#e8683a', background: 'none', border: 0, padding: '8px 0', cursor: 'pointer' }, onclick: () => ctx.openTab('stage-assets') }, '去舞台素材安装或新建 >')], Object.assign(sub, { action: act, help: '这张卡用到的素材包。' }));
  }
  function getDialog(ctx, A, draw, file) {
    const SAMPLE = /sample|demo|示例/i;
    const css = 'font:inherit;box-sizing:border-box;min-height:44px;border:1px solid var(--dsw-alias-border-l1,#ccc);border-radius:10px;padding:0 12px;background:var(--dsw-alias-bg-base,transparent);color:var(--dsw-alias-label-primary,inherit);';
    const inp = h('input', '', { type: 'url', placeholder: '粘贴素材包链接', 'aria-label': '素材包链接', style: { cssText: css + 'flex:1;min-width:0;font-size:16px' } });
    const go = () => { const v = inp.value.trim(); if (!v) return ctx.toast('请粘贴素材包链接'); if (!SAMPLE.test(v)) return ctx.toast('demo 不联网，无法获取该链接（输入含 sample 的链接可得到示例素材包）'); A.items.push({ name: '示例素材包 ' + (A.items.length + 1), size: 128, on: false }); draw(); ctx.toast('已获取示例素材包'); m.close(); };
    const sb = (t, lab, on, extra) => h('button', '', { type: 'button', 'aria-label': lab, onclick: on, style: { cssText: 'min-width:44px;min-height:44px;border-radius:10px;border:0;background:var(--dsw-alias-border-l1,#ddd);color:inherit;font:inherit;cursor:pointer;' + (extra || '') } }, t);
    const m = ctx.modal({ title: '获取素材包', size: 'sm', body: (el) => { el.append(h('div', '', { style: { display: 'flex', gap: '8px', alignItems: 'center' } }, inp, sb('获取', '获取', go, 'padding:0 14px'), sb('⤴', '选择 ZIP', () => { m.close(); file.click(); }))); setTimeout(() => inp.focus(), 50); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); }); }, footer: (f) => f.append(sb('⚙ 目录来源', '选项', () => sourceDialog(ctx), 'padding:0 14px')) });
    return m;
  }
  function sourceDialog(ctx) {
    const O = ctx.state.assetSrc = ctx.state.assetSrc || { dirs: [], pref: '目录默认', mirror: '' };
    const css = 'font:inherit;box-sizing:border-box;min-height:44px;border:1px solid var(--dsw-alias-border-l1,#ccc);border-radius:10px;padding:0 12px;background:var(--dsw-alias-bg-base,transparent);color:var(--dsw-alias-label-primary,inherit);width:100%;';
    ctx.modal({ title: '目录来源', size: 'sm', body: (el) => {
      const dirs = h('div', '', { style: { display: 'grid', gap: '8px' } });
      const dd = () => { dirs.textContent = ''; O.dirs.forEach((d) => dirs.append(h('div', '', { style: { minHeight: '44px', display: 'flex', alignItems: 'center', padding: '0 12px', border: '1px solid var(--dsw-alias-border-l1,#ccc)', borderRadius: '10px', fontFamily: 'monospace', fontSize: '13px' } }, d))); dirs.append(h('button', '', { type: 'button', 'aria-label': '添加素材目录', onclick: () => { O.dirs.push('https://example.com/catalog-' + (O.dirs.length + 1) + '.json'); ctx.toast('已添加示例目录（未联网校验）'); dd(); }, style: { cssText: 'min-height:44px;border:1px dashed var(--dsw-alias-brand-primary,#e8683a);border-radius:10px;background:none;color:var(--dsw-alias-brand-primary,#e8683a);font-size:20px;cursor:pointer' } }, '＋')); }; dd();
      const sel = h('select', '', { style: { cssText: css + 'font-size:16px' }, onchange: (e) => { O.pref = e.target.value; } }, ['目录默认', 'GitHub', '镜像'].map((t) => h('option', { value: t, selected: O.pref === t }, t)));
      const mir = h('input', '', { type: 'url', placeholder: 'https://', value: O.mirror, 'aria-label': '加速镜像', style: { cssText: css + 'font-family:monospace;font-size:16px' }, oninput: (e) => { O.mirror = e.target.value; } });
      const lab = (t) => h('label', '', { style: { display: 'grid', gap: '6px', fontSize: '13px' } }, h('span', '', { style: { opacity: .75 } }, t), t === '首选下载源' ? sel : mir);
      el.append(h('div', '', { style: { display: 'grid', gap: '12px' } }, h('strong', '', null, '素材目录'), dirs, h('strong', '', null, '下载'), lab('首选下载源'), lab('加速镜像')));
    } });
  }
  function renderAssets(root, ctx) {
    root.textContent = ''; const A = assetStore(ctx);
    const wrap = h('div', 'stg-root fork-tab-scroll'), ui = h('div', 'ap-ui', { style: { padding: '12px 14px 24px' } }); wrap.append(ui); root.append(wrap);
    const list = h('div');
    const draw = () => { list.textContent = ''; let it = A.items.filter((x) => (!A.q || x.name.includes(A.q)) && (A.filter === 'all' || (A.filter === 'on' ? x.on : !x.on)));
      it = it.slice().sort((a, b) => A.sort === 'name' ? a.name.localeCompare(b.name, 'zh') : b.size - a.size);
      if (!it.length) list.append(h('div', '', { style: { opacity: .6, padding: '16px 0' } }, '没有匹配的素材'));
      it.forEach((x) => list.append(h('div', '', { style: { display: 'flex', alignItems: 'center', gap: '10px', minHeight: '44px' } }, h('span', '', { style: { flex: 1, fontWeight: 600, minWidth: 0 } }, x.name), h('span', '', { style: { fontSize: '12px', opacity: .7 } }, x.size + ' KB'), h('span', '', { 'aria-hidden': 'true', style: { opacity: .7 } }, '⬆'), h('button', 'dsh-tavern-btn', { type: 'button', style: { borderRadius: '14px', minHeight: '28px' }, onclick: () => { x.on = !x.on; draw(); } }, x.on ? '开启' : '关闭')))); };
    const q = h('input', 'ap-search', { type: 'search', placeholder: '搜索', 'aria-label': '搜索舞台素材', value: A.q, style: { flex: 1, minWidth: 0 }, oninput: (e) => { A.q = e.target.value; draw(); } });
    const file = h('input', '', { type: 'file', hidden: true, onchange: (e) => { const f = e.target.files[0]; if (f) { A.items.push({ name: f.name.replace(/\.[^.]+$/, ''), size: Math.max(1, Math.round(f.size / 1024)), on: false }); draw(); ctx.toast('已导入（仅内存）'); } e.target.value = ''; } });
    const ib = (t, lab, on) => { const b = h('button', 'ap-icon-button', { type: 'button', 'aria-label': lab, title: lab, style: { minWidth: '36px', minHeight: '36px', background: 'none', border: 0, color: 'inherit', fontSize: '16px' }, onclick: on }); b.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICO[t] || '') + '</svg>'; return b; };
    ui.append(h('h2', '', { style: { margin: '0 0 10px', fontSize: '18px', fontWeight: 600 } }, '舞台素材'),
      h('div', '', { style: { display: 'flex', gap: '4px', alignItems: 'center' } }, q,
        ib('⚲', '筛选', () => { A.filter = { all: 'on', on: 'off', off: 'all' }[A.filter]; ctx.toast('筛选：' + { all: '全部', on: '已开启', off: '未开启' }[A.filter]); draw(); }),
        ib('⇅', '排序', () => { A.sort = A.sort === 'name' ? 'size' : 'name'; ctx.toast('排序：' + (A.sort === 'name' ? '名称' : '大小')); draw(); }),
        ib('⤴', '导出', () => ctx.stub('导出素材包文件')), ib('⤓', '导入', () => file.click()), ib('✎', '新建素材包', () => { A.items.push({ name: '新素材包 ' + (A.items.length + 1), size: 1, on: false }); draw(); }), ib('＋', '获取素材包', () => getDialog(ctx, A, draw, file)), file),
      list); draw();
  }
  function castSection(ctx, S, re) {
    if (!ctx.isAfter()) return mkSection(S, '人物', [h('button', 'ap-icon-button', { type: 'button', 'aria-label': '添加人物', style: { width: '36px', height: '36px', border: '1px dashed currentColor', borderRadius: '6px', background: 'none', color: 'inherit', fontSize: '18px' }, onclick: () => ctx.stub('添加人物（从素材包选择）') }, '+')]);
    const c = h('div', 'ap-cast-rows'); S.cast.forEach((p, i) => c.append(h('div', 'ap-row', { style: { display: 'flex', alignItems: 'center', gap: '10px', minHeight: '48px' } }, h('span', '', { style: { width: '32px', height: '32px', borderRadius: '50%', background: p.color, flex: 'none' } }), h('div', '', { style: { flex: 1 } }, h('div', '', null, p.name), h('small', '', { style: { opacity: .65 } }, '服装：' + p.outfits.join('、'))), h('input', '', { type: 'color', value: p.color, 'aria-label': p.name + '形象色', oninput: (e) => { p.color = e.target.value; S._pv && S._pv.refresh(); } }), h('button', 'ap-icon-button', { type: 'button', 'aria-label': '删除' + p.name, style: { minWidth: '44px', minHeight: '44px' }, onclick: () => { S.cast.splice(i, 1); re(); } }, '×'))));
    return mkSection(S, '人物', [c, btn('＋ 添加人物', () => { S.cast.push({ name: '新人物' + (S.cast.length + 1), color: '#7a9e6a', outfits: ['默认'], voice: '默认' }); re(); })], { meta: S.cast.length });
  }
  function openingSection(ctx, S, re, onOpen) {
    if (!ctx.isAfter()) {
      const o = S.openings[0], thumb = h('div', 'stg-op-thumb', { 'aria-label': '开场背景预览' });
      const sec = mkSection(S, '开场设置', [openingEditor(ctx, S, o)], { cls: 'ap-opening-section', help: '新聊天开场时舞台的样子：开场角色、皮肤，以及每段开场白的背景、时段、CG、出场人物和 BGM。未设置的开场白使用主题渐变且不放人物。' });
      sec.append(thumb); return sec;
    }
    return mkSection(S, '开场设置', [h('div', '', null, S.openings.map((o, i) => h('button', 'ap-opening-row', { type: 'button', style: { display: 'flex', width: '100%', minHeight: '44px', alignItems: 'center', gap: '8px', background: 'none', border: 0, color: 'inherit', textAlign: 'left' }, onclick: onOpen }, h('span', '', { style: { flex: 1 } }, o.name), h('small', '', { style: { opacity: .7 } }, '背景：' + o.bg + ' · ' + o.time), '›')))], { cls: 'ap-opening-section', help: '新聊天开场时舞台的样子：开场角色、皮肤，以及每段开场白的背景、时段、CG、出场人物和 BGM。未设置的开场白使用主题渐变且不放人物。' });
  }
  function promptsSection(ctx, S, open) {
    const rows = [['正文', '正文写完后发给导演的全部内容，导演按它安排背景、人物、BGM 和演出。', null], ['正文模型提示词', '对话气泡格式要求', () => { S.view = 'dialogue'; ctx.rerender(); }], ['导演提示词', '导演模型', () => ctx.stub('导演指令 / 演出指引编辑（打开舞台模式页的可用演出）')], ['决策模型请求', '导演选用素材前，决策模型会根据本轮剧情，从触发词未命中的绿灯素材中补选候选项。以下是实际发送的请求。', () => { S.view = 'engine'; ctx.rerender(); }]];
    return mkSection(S, '提示词', [h('div', 'ap-prompt-rows', null, rows.map(([t, d, on]) => h('div', 'ap-prompt-row', { style: { display: 'flex', gap: '8px', minHeight: '44px', alignItems: 'center', borderTop: '1px dashed rgba(128,128,128,.3)' } }, h('span', '', { style: { flex: 1 } }, t, help(d, t)), on ? h('button', 'ap-icon-button', { type: 'button', 'aria-label': '编辑' + t, style: { minWidth: '44px', minHeight: '44px' }, onclick: on }, '✎') : null))), btn('重新读取提示词', () => ctx.toast('已重新读取'))], { cls: 'ap-prompt-section', help: '按发送顺序原样列出舞台设置加进去的内容，带铅笔的可以修改。' });
  }

  // 对话气泡 page: editor of the injected "格式要求" (bubbles.js StageDialogueEditor / BubblePromptEditor) + custom emotions (bubble-modes.js)
  function dialoguePage(ctx, S, back) {
    const I = S.injection, re = () => ctx.rerender(); const pg = h('article', 'ap-mod-detail ap-dialogue-page');
    pg.append(pageHead(S, '舞台设置', '对话气泡', '对话气泡自己的设置：正文提示词里「格式要求」的插入位置、各分块、补充要求和完全自定义模板。开关在基础设置里；这里的修改对所有卡生效，点「保存」后生效。', back));
    pg.append(makePreview(ctx, S, { compact: true }));
    pg.append(mkSection(S, '格式要求', [h('div', 'stg-f', null,
      h('label', '', null, '插入位置'), select([['before', '正文之前'], ['after', '正文之后'], ['depth', '按深度']], I.where, (v) => { I.where = v; S.dirty = true; }, '插入位置'),
      h('label', '', null, '分块'), h('div', 'stg-chips', null, Object.keys(I.parts).map((k) => h('button', 'stg-chip', { type: 'button', role: 'checkbox', 'aria-checked': String(I.parts[k]), onclick: (e) => { I.parts[k] = !I.parts[k]; e.currentTarget.setAttribute('aria-checked', String(I.parts[k])); } }, k))),
      h('label', '', null, '补充要求'), h('textarea', '', { rows: 3, placeholder: '选填，如：旁白保持第三人称', value: I.extra, oninput: (e) => { I.extra = e.target.value; } }),
      h('label', '', null, '自定义模板'), h('textarea', '', { rows: 4, placeholder: '留空使用默认模板（完全自定义时覆盖上面的分块）', value: I.template, oninput: (e) => { I.template = e.target.value; } }))]));
    const list = h('div', 'stg-chips'); const draw = () => { list.textContent = ''; S.emotions.forEach((e2, i) => list.append(h('span', 'ap-emotion-chip stg-chip', null, e2.label + (e2.note ? '：' + e2.note : ''), h('button', '', { type: 'button', 'aria-label': '删除情绪' + e2.label, style: { border: 0, background: 'none', color: 'inherit', minWidth: '32px', minHeight: '32px' }, onclick: () => { S.emotions.splice(i, 1); draw(); } }, '×')))); if (!S.emotions.length) list.append(h('small', '', { style: { opacity: .6 } }, '没有自定义情绪')); };
    const lab = h('input', '', { type: 'text', placeholder: '情绪名（≤6 字）', maxlength: 12 }), note = h('input', '', { type: 'text', placeholder: '说明（≤60 字，选填）', maxlength: 60 });
    pg.append(mkSection(S, '自定义情绪', [list, h('div', '', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' } }, lab, note, btn('添加', () => { const t = lab.value.trim(); if (!t) return ctx.toast('请填写名称'); if ([...t].length > 6) return ctx.toast('最多 6 个字'); if (/[|｜\[\]@\s]/.test(t)) return ctx.toast('不能含空格或 | [ ] @'); if (S.emotions.some((x) => x.label === t)) return ctx.toast('已有同名情绪'); S.emotions.push({ label: t, note: note.value.trim() }); lab.value = note.value = ''; draw(); }))], { help: '模型写 @bubble:别名|名字|情绪|台词；这里加的情绪出现在情绪表里。' }));
    draw();
    pg.append(h('div', '', { style: { display: 'flex', gap: '8px', padding: '8px 0' } }, btn('恢复默认', async () => { if (await ctx.confirm('恢复默认的对白格式？')) { I.extra = ''; I.template = ''; I.where = 'after'; re(); } }), btn('保存', () => { S.dirty = true; ctx.toast('已保存（仅内存）'); back(); }, 'ap-primary primary')));
    return pg;
  }
  function voicePage(ctx, S, back) {
    const pg = h('article', 'ap-mod-detail'); const re = () => ctx.rerender();
    pg.append(pageHead(S, '舞台设置', '配音', '角色配音和旁白配音在对话气泡里播放，要先打开对话气泡。', back));
    if (!eff(S.sw.dialogue)) pg.append(h('p', 'ap-hint-line', null, '⚠ 先打开对话气泡'));
    const voices = ['浏览器默认声音', '没有声音', '女声·温柔（示例）', '男声·沉稳（示例）'];
    pg.append(mkSection(S, '默认声音', [row('默认声音', select(voices.map((v) => [v, v]), S.voiceDef, (v) => { S.voiceDef = v; }, '默认声音'), '默认人物的声音用于没有专属音色的角色和临时 NPC。点声音名换音色，点右侧箭头打开对应人物。'), btn('试听', () => ctx.stub('试听配音（需要语音服务）'))], { help: '默认人物和默认旁白都在素材库里，可以像其他人物一样设置音色。旁白配音也可以按卡开关。' }));
    pg.append(mkSection(S, '默认旁白', [row('旁白配音', tagBtn(S.narrator, '旁白配音', () => re()), '全局开关 + 本卡覆盖，两层状态。'), row('默认旁白', select(voices.concat(['不配音']).map((v) => [v, v]), S.voiceNar, (v) => { S.voiceNar = v; }, '默认旁白'), '默认旁白的声音用于读出气泡外的叙述。')]));
    pg.append(mkSection(S, '角色声音', [S.cast.map((p) => h('div', 'ap-voice-row', { style: { display: 'flex', alignItems: 'center', gap: '8px', minHeight: '44px' } }, h('span', '', { style: { flex: 1 } }, p.name), select(voices.map((v) => [v, v]).concat([['默认', '默认']]), p.voice, (v) => { p.voice = v; }, p.name + '声音'), h('button', 'ap-icon-button', { type: 'button', 'aria-label': '试听', style: { minWidth: '44px', minHeight: '44px' }, onclick: () => ctx.stub('试听 ' + p.name + ' 的声音') }, '▶')))], { help: '本卡用到的人物；点一行在素材库里改它的声音。' }));
    pg.append(mkSection(S, '可选声音', [h('p', 'ap-hint-line', null, '⚠ 未配置'), btn('可选声音预设：默认', () => ctx.stub('可选声音预设'))], { help: '素材助手给新人物配声音时，只从这里的声音里挑。「默认」自动包含写了使用情景的声音，以及通用声音、旁白声音所在素材包里的声音。' }));
    return pg;
  }
  function autoCastPage(ctx, S, back) {
    const pg = h('article', 'ap-mod-detail');
    pg.append(pageHead(S, '舞台设置', '自动素材', '素材助手：按剧情自动给新人物配素材。', back));
    pg.append(mkSection(S, '自动素材设置', [row('自动素材', sw(eff(S.sw.auto), (v) => { S.sw.auto.c = v ? 'on' : 'off'; }, '自动素材')), h('p', 'ap-hint-line', null, '⚠ 配图 / 配音设置（未配置）'), btn('去设置', () => ctx.stub('打开 设置 › 配图'))]));
    return pg;
  }
  function openingPage(ctx, S, back) {
    const pg = h('article', 'ap-mod-detail'); pg.append(pageHead(S, '舞台设置', '开场设置', '这里只编辑所选开场白的画面，不会切换聊天正在使用的开场白。', back));
    S.openings.forEach((o) => pg.append(mkSection(S, o.name, [h('div', 'stg-f', null,
      h('label', '', null, '开场背景'), select([['无背景', '无背景'], ['放学后的走廊', '放学后的走廊'], ['教室', '教室'], ['天台', '天台'], ['主题渐变', '主题渐变背景']].map(([a, b]) => [a, b]), o.bg, (v) => { o.bg = v; }, '开场背景'),
      h('label', '', null, '时段'), select(['自动', '白天', '黄昏', '夜晚'].map((v) => [v, v]), o.time, (v) => { o.time = v; }, '时段'),
      h('label', '', null, 'CG 差分'), select([['无', '无'], ['CG 1', 'CG 1']], o.cg, (v) => { o.cg = v; }, 'CG'),
      h('label', '', null, 'BGM'), select(['无', '日常', '紧张', '雨夜'].map((v) => [v, v]), o.bgm, (v) => { o.bgm = v; }, 'BGM'),
      h('label', '', null, '出场人物'), h('div', 'stg-chips', null, S.cast.map((p) => h('span', 'stg-chip', { 'aria-checked': 'true' }, p.name)), btn('添加人物', () => ctx.stub('从素材包选择出场人物'))))])));
    return pg;
  }
  function modPage(ctx, S, id, back) {
    const m = MODS.find((x) => x[0] === id); const pg = h('article', 'ap-mod-detail'); pg.append(pageHead(S, '舞台设置', m[1], null, back));
    pg.append(mkSection(S, m[1], [m[2] ? row('开关', tagBtn(S.mods.phone, m[1], () => ctx.rerender())) : row('状态', h('span', 'fork-mod-declared', null, '本卡自带')), h('p', 'ap-hint-line', null, '该模组自己的设置页由模组提供（demo 里只展示入口）。'), btn('打开模组设置', () => ctx.stub(m[1] + ' 模组设置页（属于对应模组）'))]));
    return pg;
  }
  // 舞台模式 page (EnginePage)
  function enginePage(ctx, S, back) {
    const pg = h('div', 'ap-engine'); const re = () => ctx.rerender(); pg.append(pageHead(S, '舞台设置', '舞台模式', '这一页的设置对所有卡生效；皮肤和可用演出点选立即保存，其余点「保存」。', back));
    pg.append(mkSection(S, '皮肤', [row('默认皮肤', h('div', 'stg-chips', null, SKINS.map(([id, t]) => h('button', 'stg-chip', { type: 'button', role: 'radio', 'aria-checked': String(S.theme === id), onclick: () => { S.theme = id; re(); } }, t))), '没有指定皮肤的卡都用这套；皮肤不可用时用「经典」。'), makePreview(ctx, S, { compact: true })], { cls: 'ap-engine-skin', key: '引擎设置 › 皮肤' }));
    const J = S.judge;
    pg.append(mkSection(S, '素材与模组初筛', [row('启用初筛', sw(J.enabled, (v) => { J.enabled = v; S.dirty = true; re(); }, '启用初筛')), row('决策模型', select([['决策模型', '决策模型（设置 → 模型）'], ['默认模型', '默认模型']], S.models.judge, (v) => { S.models.judge = v; }, '决策模型')), J.enabled ? [
      row('入选阈值 0-1', h('input', '', { type: 'number', min: 0, max: 1, step: 0.05, value: J.threshold, onchange: (e) => { J.threshold = +e.target.value; } }), '素材与剧情相关的概率达到阈值，才参与候选。'),
      row('每类补选 条', h('input', '', { type: 'number', min: 0, max: 300, value: J.cap, onchange: (e) => { J.cap = +e.target.value; } })),
      row('初筛时限 毫秒', h('input', '', { type: 'number', min: 1, max: 120000, step: 100, value: J.timeout, onchange: (e) => { J.timeout = +e.target.value; } })),
      row('附加说明', h('textarea', '', { rows: 2, maxlength: 4000, placeholder: '选填，如回忆时优先选旧教室', value: J.pre, oninput: (e) => { J.pre = e.target.value; } }), '这段话会随剧情一起发给决策模型。留空则不添加额外要求。')] : null], { cls: 'ap-engine-judge', help: '决策模型根据本轮剧情，补选触发词没命中的绿灯素材，筛出相关模组，再交给导演选择。蓝灯素材和触发词命中的素材始终保留。决策模型的连接在「设置 → 模型」中管理。' }));
    const all = DIM_GROUPS.flatMap((g) => g[1].map((i) => i[0])); const onN = () => all.filter((k) => S.dims[k] !== false).length;
    const meta = h('span', 'ap-section-meta', onN() + ' / ' + all.length);
    pg.append(mkSection(S, '可用演出', [h('div', 'ap-engine-groups', null, DIM_GROUPS.map(([g, items]) => { const d = h('div', 'ap-engine-group'); const stt = h('span', 'ap-engine-group-state'); const body = h('div', 'ap-engine-group-body ap-dimension-list stg-chips', { hidden: true }); const upd = () => { const n = items.filter((i) => S.dims[i[0]] !== false).length; stt.textContent = n === items.length ? '全部' : n === 0 ? '全部关闭' : '部分 ' + n + '/' + items.length; meta.textContent = onN() + ' / ' + all.length; }; items.forEach(([k, t]) => body.append(h('button', 'ap-check-row ap-dim-chip stg-chip', { type: 'button', role: 'checkbox', 'aria-checked': String(S.dims[k] !== false), onclick: (e) => { S.dims[k] = S.dims[k] === false; e.currentTarget.setAttribute('aria-checked', String(S.dims[k] !== false)); upd(); } }, t))); upd(); d.append(h('button', 'ap-engine-group-toggle', { type: 'button', 'aria-expanded': 'false', style: { display: 'flex', width: '100%', minHeight: '44px', alignItems: 'center', background: 'none', border: 0, color: 'inherit' }, onclick: (e) => { body.hidden = !body.hidden; e.currentTarget.setAttribute('aria-expanded', String(!body.hidden)); } }, h('span', 'ap-engine-group-name', { style: { flex: 1, textAlign: 'left' } }, g), stt, '⌄'), body); return d; }))], { cls: 'ap-engine-commands', meta: meta.textContent, help: '导演可以用哪些演出，所有卡通用，点选立即保存。' }));
    pg.append(mkSection(S, '每轮上限', [row('画面效果', h('span', '', null, h('input', '', { type: 'number', min: 1, max: 256, value: S.caps.beat, onchange: (e) => { S.caps.beat = +e.target.value; S.dirty = true; } }), ' 次')), row('人物动作', h('span', '', null, h('input', '', { type: 'number', min: 1, max: 256, value: S.caps.act, onchange: (e) => { S.caps.act = +e.target.value; } }), ' 次 / 人'))], { help: '每轮回复里最多用几次，免得画面一直闪、人物一直动。' }));
    pg.append(h('div', 'ap-engine-foot', { style: { display: 'flex', gap: '8px', alignItems: 'center', position: 'sticky', bottom: 0, padding: '8px 0', background: 'var(--fork-bg,var(--dsh-ui-surface,#fff))' } }, h('span', 'ap-save-state', null, S.dirty ? '有未保存的修改' : ''), btn('保存', () => { S.dirty = false; ctx.toast('已保存（仅内存）'); re(); }, 'ap-primary primary')));
    return pg;
  }

  // ---------- after: bubbles tab (preview first, tabbed sections, CONFIG settings editable here) ----------
  function afterPage(ctx, S, ui) {
    const re = () => ctx.rerender(); const wrap = h('div', 'stg-after'); const pvBox = h('div', 'stg-after-pv');
    const pv = makePreview(ctx, S, { compact: true, onConfig: () => { S.afterTab = 'text'; re(); } }); pvBox.append(pv);
    const tabs = [['switch', '开关'], ['skin', '皮肤'], ['text', '文字'], ['sound', '声音'], ['screen', '画面'], ['mods', '模组'], ['assets', '素材']];
    const nav = h('div', 'stg-after-nav', { role: 'tablist' }, tabs.map(([id, t]) => h('button', '', { type: 'button', role: 'tab', 'aria-selected': String(S.afterTab === id), onclick: () => { S.afterTab = id; re(); } }, t)));
    const main = h('div', 'stg-after-main'); const open = (v) => () => { S.view = v; re(); };
    const t = S.afterTab;
    if (t === 'switch') {
      const mk = (key, label, ic, go, blockedBy) => h('div', 'stg-a-row', { 'data-off': blockedBy || null }, h('span', 'ic', null, ic), h('span', 'nm', null, label), h('button', 'go', { type: 'button', 'aria-label': label + '设置', onclick: open(go) }, '›'), tagBtn(S.sw[key], label, () => { S.dirty = true; re(); }, !!blockedBy));
      main.append(mk('dialogue', '对话气泡', '💬', 'dialogue'), mk('voice', '配音', '🔊', 'voice'), mk('stage', '舞台模式', '🎭', 'engine', !eff(S.sw.dialogue) ? '需要对话气泡' : null), mk('auto', '自动素材', '✨', 'autocast'));
      const hl = (label, text) => h('span', 'stg-a-hl', { style: { display: 'inline-flex', alignItems: 'center', gap: '2px' } }, label, help(text, label));
      main.append(h('div', 'stg-a-hl-row', { style: { display: 'flex', flexWrap: 'wrap', gap: '4px 12px', alignItems: 'center' } },
        hl('开关状态', '每个开关和模组一样有四种状态：全局开启 / 关闭对没有单独设置的卡生效，并清除这张卡的设置；本卡开启 / 关闭只在这张卡生效，本卡关闭优先。'),
        hl('素材包导出/导入', '这张卡用到的素材包，「导出」把人物卡连同本卡素材包和模组打成 DSH 人物卡，「导入」打开卡片 ZIP。'),
        hl('开场设置', '新聊天开场时舞台的样子：开场角色、皮肤，以及每段开场白的背景、时段、CG、出场人物和 BGM。未设置的开场白使用主题渐变且不放人物。'),
        hl('发给导演的内容', '正文写完后发给导演的全部内容，导演按它安排背景、人物、BGM 和演出。'),
        hl('决策模型', '导演选用素材前，决策模型会根据本轮剧情，从触发词未命中的绿灯素材中补选候选项。以下是实际发送的请求。'),
        hl('提示词列表', '按发送顺序原样列出舞台设置加进去的内容，带铅笔的可以修改。')));
      main.append(h('div', 'stg-a-links', null, btn('设置向导', () => wizard(ctx, S)), btn('开场设置 ›', open('opening')), btn('提示词 ›', open('dialogue'))));
    } else if (t === 'skin') {
      main.append(h('div', 'stg-skins', null, SKINS.map(([id, nm]) => h('button', 'stg-skin', { type: 'button', 'aria-pressed': String((S.cardSkin || S.theme) === id), onclick: () => { S.cardSkin = id; S.dirty = true; re(); } }, h('i', '', { 'data-sk': id }), nm))), h('div', 'stg-a-links', null, S.cardSkin ? btn('用默认皮肤', () => { S.cardSkin = ''; re(); }) : h('small', '', null, '当前跟随默认皮肤：' + SKINS.find((s) => s[0] === S.theme)[1]), btn('默认皮肤…', open('engine'))));
    } else if (['text', 'sound', 'screen', 'mods'].includes(t)) { S.cfgTab = t; const c = configPanel(ctx, S, [t]); c.querySelector('.stg-cfg-tabs').remove(); main.append(c); }
    else if (t === 'mods') { /* handled above */ }
    else { main.append(packSection(ctx, S, re), castSection(ctx, S, re)); }
    wrap.append(pvBox, nav, main); ui.append(wrap);
  }
  D.afterCss(`
body.demo-after .dsh-stage-models-sub{margin:12px 0 4px;font-size:12px;font-weight:600;letter-spacing:.04em;opacity:.7}
body.demo-after .stg-after{display:flex;flex-direction:column;gap:12px}
body.demo-after .stg-after-pv{position:sticky;top:0;z-index:5;background:var(--fork-bg,var(--dsh-ui-surface,#fff));padding:4px 0}
@media (max-width:767px){body.demo-after .stg-after-pv{position:static}}
body.demo-after .stg-after-nav{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;padding:2px 0}
body.demo-after .stg-after-nav button{flex:none;min-height:44px;padding:0 16px;border-radius:22px;border:1px solid var(--fork-line,var(--dsh-ui-border,rgba(0,0,0,.18)));background:var(--fork-bg,var(--dsh-ui-surface,#fff));color:var(--fork-ink,var(--dsh-ui-text,#222));font-size:15px;transition:transform .12s}
body.demo-after .stg-after-nav button:active{transform:scale(.97)}
body.demo-after .stg-after-nav button[aria-selected=true]{background:var(--fork-accent,#c06c52);border-color:transparent;color:#fff}
body.demo-after .stg-a-row{display:flex;align-items:center;gap:12px;min-height:56px;padding:0 12px;border:1px solid var(--fork-line,var(--dsh-ui-border,rgba(0,0,0,.14)));border-radius:14px;background:var(--fork-bg,var(--dsh-ui-surface,#fff));color:var(--fork-ink,var(--dsh-ui-text,#222));margin-bottom:8px}
body.demo-after .stg-a-row .ic{font-size:20px}body.demo-after .stg-a-row .nm{flex:1;font-size:16px;font-weight:600}
body.demo-after .stg-a-row .go{min-width:44px;min-height:44px;border:0;background:none;color:inherit;font-size:22px}
body.demo-after .stg-a-row[data-off]{opacity:.55}
body.demo-after .stg-a-links{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
body.demo-after .stg-skins{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
body.demo-after .stg-skin{display:flex;flex-direction:column;gap:6px;align-items:center;min-height:88px;padding:8px;border-radius:14px;border:2px solid var(--fork-line,var(--dsh-ui-border,rgba(0,0,0,.14)));background:var(--fork-bg,var(--dsh-ui-surface,#fff));color:var(--fork-ink,var(--dsh-ui-text,#222))}
body.demo-after .stg-skin[aria-pressed=true]{border-color:var(--fork-accent,#c06c52)}
body.demo-after .stg-skin i{width:100%;height:44px;border-radius:8px;background:linear-gradient(180deg,#f6c28b,#d9798a)}
body.demo-after .stg-skin i[data-sk=crt]{background:repeating-linear-gradient(0deg,#031 0 2px,#052 2px 4px);outline:1px solid #4cff7a}
body.demo-after .stg-skin i[data-sk=aero]{background:linear-gradient(180deg,#e8f6ff,#9fd0ff)}
body.demo-after .stg-cfg{border:0}
body.demo-after .stg-f{grid-template-columns:1fr}body.demo-after .stg-f .hint{grid-column:1;display:none}
body.demo-after .stg-cfg-body input[type=range]{min-height:32px}
@media(min-width:1024px){body.demo-after .stg-after{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(320px,1fr);grid-template-areas:"pv nav" "pv main";align-items:start}
body.demo-after .stg-after-pv{grid-area:pv}body.demo-after .stg-after-nav{grid-area:nav}body.demo-after .stg-after-main{grid-area:main}}
`);

  // ---------- 舞台引擎 tab ----------
  function renderConfig(root, ctx) {
    window.__stgCtx = ctx; const S = init(ctx); root.textContent = ''; closeMenus(); const after = ctx.isAfter(); const re = () => ctx.rerender();
    const wrap = h('div', 'stg-root fork-tab-scroll'); const ui = h('div', 'ap-ui ap-stage dsh-session-settings dsh-stage-models', { role: 'region', 'aria-label': '舞台引擎', style: { padding: '8px 10px 24px' } }); wrap.append(ui); root.append(wrap);
    const rows = (...c) => h('div', 'dsh-session-rows', null, c);
    if (!after) {
      ui.append(mkSection(S, '模型', [row('导演模型', h('span', '', { style: { display: 'inline-flex', gap: '8px' } }, select([['follow', '跟随前台'], ['default', '模型默认']], S.engFollow || 'follow', (v) => { S.engFollow = v; ctx.toast('已保存（仅内存）'); }, '导演模型来源'), select([['d', '模型默认'], ['m1', 'deepseek-chat'], ['m2', 'qwen-plus']], 'd', () => ctx.toast('已保存（仅内存）'), '导演模型')), '导演看正文，决定背景、人物、BGM 和演出。')], { help: '这里的模型是新开游戏的默认值。', key: '舞台引擎 › 模型' }));
      const lnk = (t, f) => h('button', 'ap-inline-link', { type: 'button', style: { display: 'inline-block', margin: '6px 8px 6px 0', color: 'var(--fork-accent,#c06c52)', background: 'none', border: 0, padding: 0, cursor: 'pointer' }, onclick: f }, t);
      const li = (n, extra) => h('div', '', { style: { display: 'flex', gap: '14px', alignItems: 'center', minHeight: '30px' } }, h('span', '', null, n), h('span', 'ap-section-meta', null, '未安装'), extra || null);
      ui.append(mkSection(S, '运行库', [h('div', 'fork-runtime-list', null, h('div', '', { style: { padding: '6px 0' } }, h('div', '', null, 'Live2D', help('Live2D 人物需要的运行库。', 'Live2D')), li('Cubism Core'), li('pixi-live2d-display'), lnk('下载并安装…', () => ctx.stub('下载 Live2D 运行库（需要网络）'))), h('div', '', { style: { padding: '6px 0', borderTop: '1px dashed rgba(128,128,128,.4)' } }, h('div', '', null, 'Spine', help('Spine 人物需要的运行库，需要 Spine 授权。', 'Spine')), li('pixi-spine 3.1.2', h('span', '', { style: { display: 'inline-flex', gap: '8px' } }, lnk('获取 Spine 授权 ↗', () => ctx.stub('打开 Spine 授权页')), lnk('下载 ↗', () => ctx.stub('下载 pixi-spine')))), lnk('同意许可并导入…', () => ctx.stub('导入 Spine 运行库（文件选择）'))))], { key: '舞台引擎 › 运行库' }));
      ui.append(mkSection(S, '模组', [row('模组管理', btn(MODS.filter((m) => S.installed[m[0]]).length + ' 个 ›', () => modManager(ctx, S)), '安装、卸载模组，选择运行的版本，查看依赖。')], { key: '舞台引擎 › 模组' }));
      return;
    }
    const modelOpts = [['默认模型', '默认模型'], ['决策模型', '决策模型'], ['deepseek-chat', 'deepseek-chat'], ['qwen-plus', 'qwen-plus']];
    ui.append(mkSection(S, '模型', [rows(
      row('导演模型', select(modelOpts, S.models.director, (v) => { S.models.director = v; ctx.toast('已保存（仅内存）'); }, '导演模型'), '导演看正文，决定背景、人物、BGM 和演出。'),
      row('智能判断', select(modelOpts, S.models.judge, (v) => { S.models.judge = v; ctx.toast('已保存（仅内存）'); }, '智能判断'), '素材与模组初筛用的决策模型。'),
      h('p', 'dsh-stage-models-sub', null, '手机'), row('通话模型', select(modelOpts, S.models.call, (v) => { S.models.call = v; ctx.toast('已保存（仅内存）'); }, '通话模型')))], { help: '这里的模型是新开游戏的默认值，正在玩的游戏在它的会话设置「模型」里改；每张卡怎么用舞台，在「舞台设置」里改。', key: '舞台引擎 › 模型' }));
    const rt = (key, name, size) => row(name, h('span', '', { style: { display: 'inline-flex', gap: '8px', alignItems: 'center' } }, h('span', 'ap-section-meta', null, S.runtime[key] ? '已安装 · ' + size : '未安装'), btn(S.runtime[key] ? '移除' : '安装', async () => { if (S.runtime[key]) { if (!(await ctx.confirm('移除 ' + name + '？'))) return; } else ctx.stub('下载 ' + name + '（需要网络）'); S.runtime[key] = !S.runtime[key]; re(); })));
    ui.append(mkSection(S, '运行库', [h('div', 'fork-runtime-list', null, rt('cubism', 'Live2D Cubism Core', '约 200 KB'), rt('spine', 'Spine 运行库', '约 1 MB'))], { key: '舞台引擎 › 运行库' }));
    const installed = MODS.filter((m) => S.installed[m[0]]);
    ui.append(mkSection(S, '模组', [row('模组管理', btn(installed.length + ' 个 ›', () => modManager(ctx, S)), '安装、卸载模组，选择运行的版本，查看依赖。')], { key: '舞台引擎 › 模组' }));
    if (after) ui.insertBefore(h('div', 'stg-tip', null, '对话气泡 / 舞台模式的开关在「舞台设置」里'), ui.firstChild);
  }
  const MOD_INFO = { phone: ['1.4.0', '无', '手机界面：聊天、通话、相册'], dice: ['0.9.2', '文字演出', 'AI 检定：按剧情掷骰并给出结果'], redaction: ['0.5.0', '无', '数据删除：从剧情里抹去内容'], textcard: ['1.1.0', '无', '文字演出：全屏文字卡'], timer: ['0.8.0', '无', '计时器：限时选择与倒计时'] };
  function modManager(ctx, S) {
    S.modVer = S.modVer || {};
    ctx.modal({ title: '模组管理', size: 'md', body: (el) => {
      const wrap = h('div'); el.append(wrap);
      const draw = () => {
        wrap.textContent = '';
        wrap.append(h('div', '', { style: { opacity: .7, fontSize: '12px', marginBottom: '8px' } }, '安装、卸载模组，选择运行的版本，查看依赖。'), h('h4', '', null, '已安装'));
        MODS.filter((m) => S.installed[m[0]]).forEach(([id, t, sw2]) => { const I = MOD_INFO[id]; wrap.append(h('div', 'ap-switch-row', { style: { display: 'flex', alignItems: 'center', gap: '8px', minHeight: '52px', borderBottom: '1px dashed rgba(127,127,127,.35)', flexWrap: 'wrap' } }, h('div', '', { style: { flex: 1, minWidth: '140px' } }, h('div', '', { style: { fontWeight: 600 } }, t, !sw2 ? h('small', '', { style: { opacity: .6 } }, '  · 由卡声明') : null), h('div', '', { style: { fontSize: '12px', opacity: .7 } }, I[2] + ' · 依赖：' + I[1])),
          h('select', '', { 'aria-label': '运行版本', onchange: (e) => { S.modVer[id] = e.target.value; } }, ...[I[0], '0.9.0'].map((v) => h('option', '', { value: v, selected: (S.modVer[id] || I[0]) === v }, 'v' + v))),
          sw2 ? tagBtn(S.mods.phone, t, () => ctx.rerender()) : null, btn('卸载', async () => { if (await ctx.confirm('卸载模组「' + t + '」？')) { S.installed[id] = false; ctx.rerender(); draw(); } }))); });
        const rest = MODS.filter((m) => !S.installed[m[0]]);
        wrap.append(h('h4', '', null, '可安装'), rest.length ? rest.map(([id, t]) => h('div', '', { style: { display: 'flex', gap: '8px', alignItems: 'center', minHeight: '44px' } }, h('span', '', { style: { flex: 1 } }, t, h('small', '', { style: { opacity: .6 } }, '  · v' + MOD_INFO[id][0] + ' · 实验性')), btn('安装', () => { S.installed[id] = true; ctx.rerender(); draw(); }))) : h('small', '', null, '没有可安装的模组'), h('div', '', { style: { marginTop: '8px' } }, btn('导入模组…', () => ctx.toast('demo 不读取文件'))));
      };
      draw();
    } });
  }

  D.register({ id: 'bubbles', title: '舞台设置', render: renderBubbles });
  D.register({ id: 'stage-assets', title: '舞台素材', render: renderAssets });
  D.register({ id: 'stage-config', title: '舞台引擎', render: renderConfig });
})();
