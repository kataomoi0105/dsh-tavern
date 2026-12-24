// Demo runtime contract. Vanilla DOM, no build step. Every area file registers itself here.
(function () {
  const reg = { tabs: {}, modals: {}, order: [], afterCssChunks: [] };
  function h(tag, cls, attrs, ...kids) {
    // h('div','dsh-x',{onclick:fn,title:'..'},'text',childEl)
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat(9)) if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(String(k)));
    return el;
  }
  const DemoTabs = {
    h,
    // register({id:'cards', title:'人物卡库', icon:'svg-or-emoji', render(root, ctx){...}})
    register(def) { reg.tabs[def.id] = def; if (!reg.order.includes(def.id)) reg.order.push(def.id); },
    // registerModal({id:'card-picker', title:'选择人物卡', open(ctx, arg){ ctx.modal({title, body, ...}) }})
    registerModal(def) { reg.modals[def.id] = def; },
    // CSS that only applies in the "after" version; write selectors starting with body.demo-after
    afterCss(css) { reg.afterCssChunks.push(css); const s = document.getElementById('demo-after-css') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'demo-after-css' })); s.textContent = reg.afterCssChunks.join('\n'); },
    // CSS needed by both versions that is demo-specific (not in tavern.css)
    css(css) { document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css })); },
    reg,
  };
  window.DemoTabs = DemoTabs;
})();
