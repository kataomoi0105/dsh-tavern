// story-transcript: 故事历史(楼层列表)。源码里它是中间对话区的楼层列表(story-transcript-list.js),不是右栏标签页;
// 这里作为标签注册,便于单独预览 before/after。
(function () {
  const D = window.DemoTabs, h = D.h;
  const FLOORS = [
    { no: 1, role: 'assistant', greeting: true, text: '雨声里,门铃响了。\n“请问……这里还接委托吗?”' },
    { no: 2, role: 'user', text: '接。先进来避雨吧,把伞放门口。' },
    { no: 3, role: 'assistant', text: '她收起伞,水珠顺着伞尖滴在旧地板上。\n“我想找一个人。三天前,他在雾港码头消失了。”' },
    { no: 4, role: 'user', text: '他最后出现的地方是哪里?' },
    { no: 5, role: 'assistant', hidden: true, text: '(这一层已被隐藏,不会发给模型。)' },
    { no: 6, role: 'assistant', text: '“七号仓库。”她压低声音,“但那里三年前就封了。”' },
  ];
  D.css(`
.sth-wrap{display:flex;flex-direction:column;gap:14px;padding:12px}
.sth-floor{white-space:pre-wrap}
.sth-bubble{padding:8px 12px;border-radius:12px;background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.15));align-self:flex-end;max-width:88%;margin-top:4px}
.sth-body{margin-top:4px;line-height:1.7}
.sth-acts{display:flex;gap:4px;margin-top:6px}
`);
  D.afterCss(`
body.demo-after .sth-wrap{gap:0;padding:8px 12px}
body.demo-after .sth-floor{padding:14px 0;border-bottom:1px solid var(--dsh-ui-border,rgba(128,128,128,.2))}
body.demo-after .sth-bar{position:sticky;top:0;z-index:2;display:flex;gap:8px;padding:8px 12px;background:var(--dsh-ui-surface,var(--dsw-alias-bg-layer-1,#fff));color:var(--dsh-ui-text,inherit)}
body.demo-after .sth-bar input{flex:1;min-width:0;min-height:44px;font:inherit;font-size:16px;color:inherit;background:transparent;border:1px solid var(--dsh-ui-border,rgba(128,128,128,.4));border-radius:10px;padding:0 12px}
body.demo-after .sth-bar button,body.demo-after .sth-act{min-width:44px;min-height:44px;border:1px solid var(--dsh-ui-border,rgba(128,128,128,.4));border-radius:10px;background:transparent;color:inherit;font:inherit;cursor:pointer}
body.demo-after .sth-act{border:0;min-width:44px}
body.demo-after .sth-act:active,body.demo-after .sth-bar button:active{transform:scale(.97)}
body.demo-after .sth-bubble{max-width:92%;font-size:15px}
body.demo-after .sth-floor.hid .sth-body{opacity:.5}
`);
  D.register({
    id: 'story-transcript', title: '故事历史',
    render(root, ctx) {
      root.textContent = '';
      const st = ctx.state.sth || (ctx.state.sth = { q: '', hidden: new Set([5]), shown: false });
      const after = ctx.isAfter();
      const wrap = h('div', 'sth-wrap', { 'data-story-transcript': '' });
      const draw = () => {
        wrap.textContent = '';
        for (const f of FLOORS.filter((x) => !st.q || x.text.includes(st.q))) {
          const hid = st.hidden.has(f.no);
          const head = h('div', 'dsh-tavern-story-floor-head', null, h('span', 'dsh-tavern-story-floor-no', null, '第 ' + f.no + ' 楼'),
            f.greeting ? h('span', 'dsh-tavern-story-floor-tag', null, '开场') : null, hid ? h('span', 'dsh-tavern-story-floor-tag dsh-tavern-story-hidden-tag', null, '已隐藏') : null);
          const el = h('article', 'sth-floor dsh-tavern-story-transcript-row dsh-tavern-story-floor' + (f.role === 'user' ? '' : ' dsh-tavern-assistant') + (hid ? ' dsh-tavern-story-hidden hid' : ''));
          el.append(head, f.role === 'user' ? h('div', 'sth-bubble dsh-tavern-user-bubble', null, f.text) : h('div', 'sth-body dsh-tavern-story-body', null, f.text));
          if (after) el.append(h('div', 'sth-acts', null,
            h('button', 'sth-act', { type: 'button', 'aria-label': hid ? '取消隐藏' : '隐藏', onclick: () => { hid ? st.hidden.delete(f.no) : st.hidden.add(f.no); draw(); } }, hid ? '显示' : '隐藏'),
            h('button', 'sth-act', { type: 'button', 'aria-label': '复制', onclick: () => ctx.toast('已复制') }, '复制')));
          wrap.append(el);
        }
      };
      draw();
      if (after) root.append(h('div', 'sth-bar', null, h('input', '', { type: 'search', placeholder: '搜索楼层', value: st.q, 'aria-label': '搜索楼层', oninput: (e) => { st.q = e.target.value; draw(); } }),
        h('button', '', { type: 'button', 'aria-label': '回到底部', onclick: () => root.scrollTo && root.scrollTo(0, 1e5) }, '↓')));
      root.append(wrap);
    },
  });
})();
