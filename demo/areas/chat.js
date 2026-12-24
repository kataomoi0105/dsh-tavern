// Centre column of the app: header, view tabs, transcript, receipts, candidates, composer.
(function () {
  const $ = DemoTabs.h;
  const V = (n, d) => `var(--dsw-alias-${n}, ${d})`;
  DemoTabs.css(`
.dc{font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Noto Sans CJK SC','Microsoft YaHei',sans-serif;display:flex;flex-direction:column;height:100%;min-height:0;position:relative;background:${V('bg-base','#fff')};color:${V('label-primary','#222')};font-size:14px}
.dc button{font:inherit;color:inherit;cursor:pointer}
.dc-head{display:flex;align-items:center;gap:8px;padding:12px 16px 0;min-width:0}
.dc-title{font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:40%}
.dc-sep{color:${V('label-tertiary','#999')}}
.dc-sub{position:relative}
.dc-sub>button{background:none;border:0;color:${V('label-secondary','#666')};padding:6px 4px;border-radius:8px;font-size:13px;white-space:nowrap}
.dc-btn{border:1px solid ${V('border-l2','#ddd')};padding:7px 12px;background:${V('bg-base','#fff')};color:${V('label-primary','#222')};border-radius:8px;font-size:13px;white-space:nowrap}
.dc-btn.accent{background:color-mix(in srgb,${V('button-info-fill','#d9694a')} 14%,${V('bg-base','#fff')});border-color:transparent;color:${V('button-info-fill','#d9694a')}}
.dc-sp{flex:1}
.dc-menu{position:absolute;top:100%;left:0;z-index:30;min-width:180px;background:${V('bg-layer-2','#fff')};border:1px solid ${V('border-l2','#ddd')};border-radius:10px;padding:4px;box-shadow:0 8px 24px #0003}
.dc-menu button{display:block;width:100%;text-align:left;background:none;border:0;padding:9px 12px;border-radius:6px;color:${V('label-primary','#222')};font-size:13px}
.dc-menu button:hover{background:${V('interactive-bg-hover','#f1f2f4')}}
.dc-tabs{display:flex;gap:20px;padding:6px 16px 0;border-bottom:1px solid ${V('border-l1','#eee')}}
.dc-tabs button{background:none;border:0;padding:8px 0;color:${V('label-secondary','#666')};border-bottom:2px solid transparent;font-size:14px;white-space:nowrap}
.dc-tabs button.on{color:${V('button-info-fill','#d9694a')};border-color:currentColor}
.dc-body{flex:1;min-height:0;overflow:auto;position:relative}
.dc-col{max-width:760px;margin:0 auto;padding:20px 16px 8px;display:flex;flex-direction:column;gap:16px}
.dc-chapter{font-size:20px;font-weight:600;margin:4px 0 8px}
.dc-prose p{margin:0 0 12px;line-height:1.85;font-size:15px}
.dc-prose .qt{color:${V('button-info-fill','#d9694a')}}
.dc-user{background:color-mix(in srgb,${V('button-info-fill','#d9694a')} 14%,${V('bg-base','#fff')});color:${V('label-primary','#222')};border-radius:14px;padding:10px 14px;line-height:1.6}
.dc-acts{display:flex;gap:2px;margin-top:2px;flex-wrap:wrap}
.dc-acts button{background:none;border:0;color:${V('label-tertiary','#999')};font-size:12px;padding:6px 8px;border-radius:6px}
.dc-acts button:hover{background:${V('interactive-bg-hover','#f1f2f4')};color:${V('label-primary','#222')}}
.dc-edit{width:100%;box-sizing:border-box;min-height:100px;border:1px solid ${V('border-l3','#ccc')};border-radius:10px;padding:10px;font:inherit;background:${V('bg-base','#fff')};color:${V('label-primary','#222')}}
.dc-receipt{align-self:flex-start;font-size:12px;color:${V('label-secondary','#666')}}
.dc-receipt>button{background:none;border:0;padding:6px 0;display:inline-flex;align-items:center;gap:6px;font-size:12px;color:${V('label-secondary','#666')}}
.dc-dot{width:6px;height:6px;border-radius:50%;background:#46a069;display:inline-block}
.dc-receipt table{border-collapse:collapse;margin:4px 0 8px;border:1px solid ${V('border-l2','#ddd')}}
.dc-receipt td{padding:5px 12px;border-bottom:1px solid ${V('border-l1','#eee')}}
.dc-receipt td:first-child{color:${V('label-tertiary','#999')}}
.dc-bar{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;position:relative}
.dc-bar>button{background:${V('bg-base','#fff')};border:1px solid ${V('border-l2','#ddd')};border-radius:6px;padding:5px 10px;font-size:12px}
.dc-cand{border:1px solid ${V('border-l2','#ddd')};border-radius:12px;background:${V('bg-layer-1','#f9fafb')}}
.dc-cand>button.hd{display:flex;width:100%;align-items:baseline;gap:8px;background:none;border:0;padding:10px 12px;text-align:left}
.dc-cand b{font-size:15px}.dc-cand small{color:${V('label-tertiary','#999')}}
.dc-cand .list{display:flex;flex-direction:column;padding:0 8px 8px}
.dc-cand .list button{text-align:left;background:none;border:0;border-radius:8px;padding:9px 10px;line-height:1.5}
.dc-cand .list button:hover{background:${V('interactive-bg-hover','#f1f2f4')}}
.dc-foot{padding:6px 16px calc(10px + env(safe-area-inset-bottom));background:${V('bg-base','#fff')}}
.dc-comp{max-width:760px;margin:0 auto;border:1px solid ${V('border-l2','#ddd')};border-radius:18px;background:${V('bg-base','#fff')};padding:10px 12px;box-shadow:0 2px 10px #0000000d}
.dc-comp textarea{width:100%;box-sizing:border-box;border:0;outline:0;resize:none;background:none;color:inherit;font:inherit;min-height:44px;max-height:160px}
.dc-tools{display:flex;align-items:center;gap:6px;margin-top:6px}
.dc-tools button,.dc-tools select{font-family:inherit;background:none;border:0;color:${V('label-secondary','#666')};font-size:13px;padding:6px;border-radius:8px}
.dc-tools select{min-width:0;flex:0 1 auto;max-width:110px;background:${V('bg-base','#fff')}}
.dc-tools .dc-send{flex:none;width:34px;height:34px;border-radius:50%;background:${V('button-info-fill','#d9694a')};color:#fff;font-size:16px;padding:0}
.dc-send[disabled]{opacity:.4}
.dc-status{text-align:center;font-size:12px;color:${V('label-tertiary','#999')};padding-top:6px}
.dc-think{border-left:2px solid ${V('border-l3','#ccc')};padding:2px 10px;color:${V('label-tertiary','#999')};font-size:13px;margin-bottom:8px}
.dc-jump{position:absolute;right:16px;bottom:12px;width:36px;height:36px;border-radius:50%;border:1px solid ${V('border-l2','#ddd')};background:${V('bg-base','#fff')};box-shadow:0 2px 8px #0002;z-index:5;position:sticky;margin-left:auto;display:block}
.dc-empty{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:${V('label-secondary','#666')};text-align:center;padding:24px}
.dc-trace{font-size:13px}.dc-trace .row{border-bottom:1px solid ${V('border-l1','#eee')};padding:10px 0;display:flex;gap:10px}
.dc-trace .k{color:${V('button-info-fill','#d9694a')};min-width:56px}
.dc-ctx pre{white-space:pre-wrap;font:12px/1.6 ui-monospace,monospace;background:${V('bg-layer-1','#f9fafb')};padding:12px;border-radius:10px;margin:0}
.dc-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.dc-gal div{aspect-ratio:4/3;border-radius:12px;display:flex;align-items:flex-end;padding:8px;color:#fff;font-size:12px}
.dc-mode{display:flex;gap:4px;padding:2px;background:${V('bg-layer-1','#f1f2f4')};border-radius:8px;align-self:flex-start}
.dc-mode button{border:0;background:none;padding:4px 10px;border-radius:6px;font-size:12px}.dc-mode button.on{background:${V('bg-base','#fff')}}
.dc-script{display:flex;flex-direction:column;gap:10px}
.dc-script .line{background:${V('bg-layer-1','#f9fafb')};border-radius:12px;padding:12px 14px;line-height:1.7}
.dc-script .who{font-size:12px;color:${V('button-info-fill','#d9694a')};margin-bottom:2px}
.dc-script .ch{display:block;width:100%;text-align:left;border:1px solid ${V('border-l2','#ddd')};background:${V('bg-base','#fff')};border-radius:12px;padding:12px 14px}
@media(max-width:767px){.dc-head{padding:10px 12px 0}.dc-title{max-width:34%}.dc-hide-m{display:none}.dc-col{padding:16px 12px 8px}.dc-tabs{padding:4px 12px 0;gap:16px;overflow-x:auto}.dc-comp textarea{font-size:16px}}
`);
  DemoTabs.afterCss(`
body.demo-after .dc-tabs{gap:4px;padding:8px 12px;border:0}
body.demo-after .dc-tabs button{border:0;border-radius:999px;padding:8px 14px;min-height:36px}
body.demo-after .dc-tabs button.on{background:color-mix(in srgb,${V('button-info-fill','#d9694a')} 14%,${V('bg-base','#fff')})}
body.demo-after .dc-acts button{min-height:32px;color:${V('label-secondary','#666')}}
body.demo-after .dc-bar>button{border-radius:999px;padding:8px 14px;min-height:36px}
body.demo-after .dc-comp{border-radius:22px;box-shadow:0 4px 18px #0000001a}
body.demo-after .dc-tools button,body.demo-after .dc-tools select{min-height:36px}
body.demo-after .dc-tools .dc-send{flex:none;width:40px;height:40px}
body.demo-after .dc-cand .list{flex-direction:row;flex-wrap:wrap;gap:6px}
body.demo-after .dc-cand .list button{border:1px solid ${V('border-l2','#ddd')};border-radius:999px;padding:8px 14px}
@media(pointer:coarse){body.demo-after .dc-acts button,body.demo-after .dc-tools button{min-height:44px;min-width:44px}}
`);

  const GAL = ['linear-gradient(135deg,#3b4a63,#8aa0b8)', 'linear-gradient(135deg,#c06c52,#f2c9a5)', 'linear-gradient(135deg,#1d2b53,#7e57c2)', 'linear-gradient(135deg,#2f5d50,#9fd3c1)'];
  const SCRIPT = [
    { who: '旁白', text: '舰桥的警报短促地响了一声。' },
    { who: '舰长', text: '“副舰长,跃迁坐标确认了吗?”' },
    { choice: ['确认坐标,准备跃迁', '请求延迟十分钟', '先检查左舷引擎'] },
  ];
  const SIM = '她把伞靠在门边,水顺着伞尖一滴一滴落在地板上。“其实……我也不确定该不该来。”\n\n你把茶杯推到她面前。窗外的雨声忽然大了起来,像是在替她回答。\n\n皮箱的锁扣轻轻响了一声。';
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  function render(root, ctx) {
    root.textContent = '';
    const st = ctx.state.chat = ctx.state.chat || { view: 'chat', msgs: null, input: '', stream: null, cand: true, open: {}, mode: 'chat', sub: false, more: false, script: 0, noSession: false };
    if (!st.msgs) st.msgs = ctx.data.messages.map(m => ({ ...m }));
    const rr = () => ctx.rerender();
    const el = $('div', 'dc');
    root.append(el);
    const act = (l, f) => $('button', null, { onclick: f, title: l }, l);
    const copy = t => { try { navigator.clipboard.writeText(t); } catch (e) {} ctx.toast('已复制'); };
    const del = async i => { if (await ctx.confirm('删除这条消息?')) { st.msgs.splice(i, 1); rr(); } };
    const rollback = async i => { if (await ctx.confirm('回退到这一轮?之后的内容将被移除')) { st.msgs.length = i + 1; ctx.toast('已回退'); rr(); } };

    const subWrap = $('div', 'dc-sub', null, $('button', null, { onclick: () => { st.sub = !st.sub; rr(); } }, '2 个子代理 ▾'));
    if (st.sub) subWrap.append($('div', 'dc-menu', null, ['调查员 · 空闲', '记录员 · 运行中'].map(s => $('button', null, { onclick: () => { st.sub = false; ctx.toast(s); rr(); } }, s))));
    el.append($('div', 'dc-head', null,
      $('span', 'dc-title', null, st.noSession ? '未选择对局' : '雨夜委托'), st.noSession ? null : $('span', 'dc-sep dc-hide-m', null, '/'),
      st.noSession ? null : subWrap, $('span', 'dc-sp'),
      st.noSession ? null : $('button', 'dc-btn dc-hide-m', { title: '全屏', onclick: () => ctx.stub('全屏聊天') }, '⛶'),
      $('button', 'dc-btn accent', { onclick: () => ctx.openTab('status') }, '酒馆状态'),
      $('button', 'dc-btn', { onclick: () => ctx.stub('导出对话') }, '导出')));

    if (st.noSession) {
      el.append($('div', 'dc-body', null, $('div', 'dc-empty', null, $('div', null, { style: { fontSize: '40px' } }, '🍺'),
        $('b', null, null, '还没有进行中的游玩'),
        $('button', 'dc-btn accent', { onclick: () => { st.noSession = false; rr(); } }, '＋ 选择人物卡 · 新开游玩'))));
      return;
    }

    const views = [['chat', '对话'], ['trace', '轨迹'], ['ctx', '完整上下文'], ['gal', '画廊']];
    el.append($('div', 'dc-tabs', null, views.map(([id, n]) => $('button', st.view === id ? 'on' : '', { onclick: () => { st.view = id; rr(); } }, n))));
    const body = $('div', 'dc-body'); el.append(body);

    if (st.view === 'trace') {
      body.append($('div', 'dc-col dc-trace', null, [['思考', '用户想追查三年前的失踪。先确认皮箱内容。'], ['工具', 'read_worldbook(雾港地理志) → 24 条'], ['工具', 'update_variables(好感度 +5, 时间)'], ['输出', '生成正文 412 字']].map(([k, v]) => $('div', 'row', null, $('span', 'k', null, k), $('span', null, null, v)))));
    } else if (st.view === 'ctx') {
      body.append($('div', 'dc-col dc-ctx', null, $('pre', null, null, '[system] 默认叙事预设\n[worldbook] 雾港地理志 (主)\n[card] 雾港侦探社 / 冷静、嘴硬心软\n[variables] ' + JSON.stringify(ctx.data.variables) + '\n' + st.msgs.map(m => `[${m.role}] ${m.text}`).join('\n'))));
    } else if (st.view === 'gal') {
      body.append($('div', 'dc-col', null, $('div', 'dc-gal', null, GAL.map((g, i) => $('div', null, { style: { background: g }, onclick: () => ctx.stub('图片查看器') }, '第 ' + (i + 1) + ' 轮 · 场景图')))));
    } else renderChat(body);

    function modeSwitch() {
      return $('div', 'dc-mode', null, ['chat', 'script'].map(k => $('button', st.mode === k ? 'on' : '', { onclick: () => { st.mode = k; rr(); } }, k === 'chat' ? '对话' : '剧本模式')));
    }
    function msgNode(m, idx) {
      if (m.role === 'user') {
        return $('div', null, { style: { alignSelf: 'flex-end', maxWidth: '85%' } }, $('div', 'dc-user', null, m.text), $('div', 'dc-acts', { style: { justifyContent: 'flex-end' } },
          act('复制', () => copy(m.text)), act('编辑', () => { m.editing = true; rr(); }), act('删除', () => del(idx))));
      }
      const prose = m.editing
        ? $('div', null, null, $('textarea', 'dc-edit', { id: 'dc-ed' + idx }, m.text), $('div', 'dc-acts', null, act('保存', () => { m.text = document.getElementById('dc-ed' + idx).value; m.editing = false; rr(); }), act('取消', () => { m.editing = false; rr(); })))
        : $('div', 'dc-prose', null, m.text.split(/\n+/).map(p => $('p', null, { html: esc(p).replace(/(“[^”]*”)/g, '<span class="qt">$1</span>') })));
      return $('div', null, null, idx === 0 ? $('div', 'dc-chapter', null, '第一章 · 雨夜委托') : null, prose,
        m.editing ? null : $('div', 'dc-acts', null, act('复制', () => copy(m.text)), act('编辑', () => { m.editing = true; rr(); }), act('朗读', () => ctx.stub('TTS 朗读')), act('回退', () => rollback(idx)), act('删除', () => del(idx)), act('重新生成', () => stream())));
    }

    function renderChat(body) {
      const col = $('div', 'dc-col'); body.append(col);
      col.append(modeSwitch());
      if (st.mode === 'script') {
        col.append($('div', 'dc-script', null,
          SCRIPT.slice(0, st.script + 1).map(l => l.choice ? l.choice.map(c => $('button', 'ch', { onclick: () => { ctx.toast('选择:' + c); st.script = 0; rr(); } }, c)) : $('div', 'line', null, $('div', 'who', null, l.who), l.text)),
          st.script < SCRIPT.length - 1 ? $('button', 'dc-btn', { onclick: () => { st.script++; rr(); } }, '点击继续 ▸') : null));
        return;
      }
      st.msgs.forEach((m, i) => col.append(msgNode(m, i)));
      if (st.stream) {
        const s = st.stream;
        col.append($('div', null, null,
          $('details', 'dc-think', { open: true }, $('summary', null, null, s.text ? '已思考 · 2 步' : '思考中…'), '先接住对方的情绪,再抛出皮箱这条线索。'),
          $('div', 'dc-prose', null, s.text.split(/\n+/).map(p => $('p', null, null, p)))));
      } else {
        const vars = ctx.data.variables, open = st.open.rc;
        col.append($('div', 'dc-receipt', null, $('button', null, { onclick: () => { st.open.rc = !open; rr(); } }, $('span', 'dc-dot'), '变量已更新 · ' + Object.keys(vars).length + ' 项', open ? ' ▴' : ' ▾'),
          open ? $('table', null, null, Object.entries(vars).map(([k, v]) => $('tr', null, null, $('td', null, null, k), $('td', null, null, String(v))))) : null));
        const bar = $('div', 'dc-bar', null, $('button', null, { onclick: () => { st.cand = true; ctx.toast('候选项已重新生成'); rr(); } }, '重新生成候选项'), $('button', null, { onclick: () => stream() }, '重新生成正文'),
          $('button', null, { onclick: () => { st.more = !st.more; rr(); } }, '更多 ▾'));
        if (st.more) bar.append($('div', 'dc-menu', { style: { top: '100%', right: '0', left: 'auto' } }, [['回退', () => rollback(st.msgs.length - 2 < 0 ? 0 : st.msgs.length - 2)], ['压缩上下文', () => ctx.stub('压缩上下文')]].map(([l, f]) => $('button', null, { onclick: () => { st.more = false; f(); rr(); } }, l))));
        col.append(bar);
        const cand = $('div', 'dc-cand', null, $('button', 'hd', { onclick: () => { st.cand = !st.cand; rr(); } }, $('b', null, null, '接下来的行动'), $('small', null, null, ctx.data.candidates.length + ' 个'), $('span', 'dc-sp'), st.cand ? '▴' : '▾'));
        if (st.cand) cand.append($('div', 'list', null, ctx.data.candidates.map(c => $('button', null, { onclick: () => { st.input = c; rr(); setTimeout(() => { const t = el.querySelector('textarea'); t && t.focus(); }, 0); } }, c))));
        col.append(cand);
      }
      requestAnimationFrame(() => { if (!st.noScroll) body.scrollTop = body.scrollHeight; });
      const jump = $('button', 'dc-jump fork-chat-jump-latest', { 'aria-label': '回到最新', style: { display: 'none' }, onclick: () => { body.scrollTop = body.scrollHeight; } }, '↓');
      body.append(jump);
      body.addEventListener('scroll', () => { jump.style.display = body.scrollHeight - body.scrollTop - body.clientHeight > 200 ? 'block' : 'none'; });
    }

    const ta = $('textarea', null, { rows: 1, placeholder: '发消息或创建任务，/ 调用指令，@ 文件或对话' });
    ta.value = st.input;
    ta.addEventListener('input', () => { st.input = ta.value; send.disabled = !ta.value.trim() && !st.stream; });
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !(ctx.state.settings && ctx.state.settings.disableEnterSend)) { e.preventDefault(); submit(); } });
    const send = $('button', 'dc-send', { disabled: !st.input.trim() && !st.stream, title: st.stream ? '停止' : '发送', onclick: () => st.stream ? stop() : submit() }, st.stream ? '■' : '↑');
    const sel = (opts, key) => $('select', null, { 'aria-label': key, onchange: e => { st[key] = e.target.value; } }, opts.map(o => $('option', null, { selected: st[key] === o }, o)));
    el.append($('div', 'dc-foot', null, $('div', 'dc-comp', null, ta, $('div', 'dc-tools', null,
      $('button', null, { title: '更多', onclick: () => ctx.stub('＋ 菜单') }, '＋'), $('button', null, { title: '附件', onclick: () => ctx.stub('添加附件') }, '📎'),
      sel(['完全权限', '询问后执行', '只读'], 'perm'), $('span', 'dc-sp'),
      sel([...new Set((ctx.data.cards || []).map(c => c.name))], 'card'),
      send)),
      $('div', 'dc-status', null, st.stream ? `${st.stream.round} 轮 ${st.stream.step} 步 · ${st.stream.tps} tok/s` : '2 轮 2 步 · 0 tok/s')));
    if (!st.perm) st.perm = '完全权限';

    function submit() {
      const t = st.input.trim(); if (!t || st.stream) return;
      st.msgs.push({ role: 'user', text: t }); st.input = ''; stream();
    }
    function stream() {
      if (st.stream) return;
      if (st.msgs.length && st.msgs[st.msgs.length - 1].role === 'assistant') st.msgs.pop();
      st.stream = { text: '', round: 1, step: 1, tps: 0 }; rr();
      const t0 = Date.now(); let i = 0;
      st.iv = setInterval(() => {
        if (!st.stream) return clearInterval(st.iv);
        if (Date.now() - t0 < 1000) return;
        i += 3; st.stream.text = SIM.slice(0, i); st.stream.step = 2; st.stream.tps = 42 + (i % 7);
        if (i >= SIM.length) { clearInterval(st.iv); st.msgs.push({ role: 'assistant', text: SIM }); st.stream = null; }
        const keep = st.input; rr();
        const t = document.querySelector('.dc textarea:not(.dc-edit)'); if (t) t.value = keep;
      }, 60);
    }
    function stop() { clearInterval(st.iv); if (st.stream.text) st.msgs.push({ role: 'assistant', text: st.stream.text }); st.stream = null; ctx.toast('已停止'); rr(); }
  }
  DemoTabs.chat = { render };
})();
