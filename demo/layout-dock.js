// 把标签拖到「分栏」(中间区域右侧) 或「底部」(中间区域下方)，拖到右栏则放回。电脑宽度专用。
// 只靠 DOM：把 shell.js 已建好的 .demo-tabroot 搬进新容器，不改 shell.js 的状态。
(function () {
  const wide = () => matchMedia('(min-width:1024px)').matches;
  function boot() {
    const shell = document.querySelector('.demo-shell'); if (!shell) return setTimeout(boot, 50);
    const center = shell.querySelector('.demo-center'), right = shell.querySelector('.demo-right'), panel = right.querySelector('.demo-panel');
    const gR = shell.querySelector('.demo-grip.g-r');
    const mk = (t, c) => { const e = document.createElement(t); e.className = c; return e; };
    const D = { split: { ids: [], active: null }, bottom: { ids: [], active: null } };
    const el = {};
    for (const k of ['split', 'bottom']) {
      const d = mk('div', 'demo-dock ' + k), g = mk('div', 'demo-dgrip ' + k), bar = mk('div', 'demo-tabbar'), tabs = mk('div', 'demo-tabs'), body = mk('div', 'demo-dock-body');
      d.hidden = g.hidden = true; bar.append(tabs); d.append(bar, body);
      el[k] = { d, g, bar, tabs, body };
    }
    shell.insertBefore(el.split.g, gR); shell.insertBefore(el.split.d, el.split.g);   // [中间][分栏][把手][右栏]
    center.append(el.bottom.g, el.bottom.d);
    const root = (id) => shell.querySelector('.demo-tabroot[data-demo-tab="' + id + '"]');
    const origBtn = (id) => right.querySelector('.demo-tab[data-tab="' + id + '"]');
    const zoneOf = (id) => ['split', 'bottom'].find(k => D[k].ids.includes(id)) || null;
    function sync() {
      for (const k of ['split', 'bottom']) {
        const z = D[k]; z.ids = z.ids.filter(id => { const r = root(id); return r && r.isConnected; });
        if (!z.ids.includes(z.active)) z.active = z.ids[0] || null;
        el[k].d.hidden = el[k].g.hidden = !z.ids.length || !wide();
        for (const id of z.ids) { const r = root(id), hide = id !== z.active; if (r.hidden !== hide) r.hidden = hide; }
        // 标签条：克隆右栏里原标签的图标和标题
        el[k].tabs.textContent = '';
        for (const id of z.ids) {
          const o = origBtn(id), b = o ? o.cloneNode(true) : mk('button', 'demo-tab'); b.classList.remove('docked'); b.classList.toggle('on', id === z.active); b.dataset.dock = k; b.dataset.tab = id; el[k].tabs.append(b);
        }
      }
      const all = [...right.querySelectorAll('.demo-tab')];
      all.forEach(b => b.classList.toggle('docked', !!zoneOf(b.dataset.tab)));
      shell.classList.toggle('dock-r-off', wide() && all.length > 0 && all.every(b => zoneOf(b.dataset.tab)));
    }
    const obsTabs = new MutationObserver(() => { const need = [...right.querySelectorAll('.demo-tab')].some(b => !!zoneOf(b.dataset.tab) !== b.classList.contains('docked')); if (need) sync(); });
    obsTabs.observe(right.querySelector('.demo-tabbar'), { childList: true, subtree: true });
    const obsHidden = new MutationObserver(() => sync());
    obsHidden.observe(panel, { attributes: true, attributeFilter: ['hidden'], subtree: true });
    // 关闭停靠区里的标签时，原 root 被移除：监听两个 body
    for (const k of ['split', 'bottom']) new MutationObserver(() => sync()).observe(el[k].body, { childList: true });

    function moveTo(id, zone) {
      let r = root(id);
      if (!r) { const o = origBtn(id); if (o) o.click(); r = root(id); if (!r) return; }
      const from = zoneOf(id);
      if (from) D[from].ids = D[from].ids.filter(x => x !== id);
      if (zone === 'main') {
        panel.append(r); r.hidden = false;
        const o = origBtn(id); if (o) o.click();
      } else {
        // 它在右栏里正被选中时，先把右栏切到另一个标签
        if (!from && right.querySelector('.demo-tab.on')?.dataset.tab === id) { const other = [...right.querySelectorAll('.demo-tab')].find(b => b.dataset.tab !== id && !zoneOf(b.dataset.tab)); if (other) other.click(); }
        el[zone].body.append(r); D[zone].ids.push(id); D[zone].active = id; r.hidden = false;
      }
      sync();
    }
    // 点停靠区里的标签 / 关闭
    shell.addEventListener('click', (e) => {
      const b = e.target.closest('.demo-tab[data-dock]'); if (!b) return;
      const k = b.dataset.dock, id = b.dataset.tab;
      if (e.target.closest('.x')) { const o = origBtn(id); o?.querySelector('.x')?.click(); setTimeout(sync, 0); return; }
      D[k].active = id; sync();
    });
    // 拖标签
    const ghost = mk('div', 'demo-ghost'), drop = mk('div', 'demo-drop'); document.body.append(ghost); shell.append(drop);
    let drag = null;
    function zoneAt(e) {
      const c = center.getBoundingClientRect(), r = right.getBoundingClientRect();
      const off = getComputedStyle(right).display === 'none', sr = shell.getBoundingClientRect();
      if (off ? e.clientX > sr.right - sr.width * .22 : e.clientX >= r.left) return 'main';
      if (e.clientX > c.left + c.width * .55 && e.clientX < c.right && e.clientY < c.top + c.height * .72 && e.clientY > c.top) return 'split';
      if (e.clientY > c.top + c.height * .6 && e.clientX >= c.left && e.clientX <= c.right) return 'bottom';
      return null;
    }
    function rectFor(z) {
      const s = shell.getBoundingClientRect(), c = center.getBoundingClientRect(), r = right.getBoundingClientRect();
      const sr = shell.getBoundingClientRect(), box = z === 'main' ? (r.width ? r : { left: sr.right - sr.width * .22, top: sr.top, width: sr.width * .22, height: sr.height }) : z === 'split' ? { left: c.left + c.width * .55, top: c.top, width: c.width * .45, height: c.height * .72 } : { left: c.left, top: c.top + c.height * .6, width: c.width, height: c.height * .4 };
      const L = box.left, T = box.top, W = box.width ?? (box.right - box.left), H = box.height ?? (box.bottom - box.top);
      return { left: L - s.left, top: T - s.top, width: W, height: H };
    }
    shell.addEventListener('pointerdown', (e) => {
      if (!wide() || e.button) return;
      const t = e.target.closest('.demo-tab'); if (!t || e.target.closest('.x') || !t.dataset.tab) return;
      drag = { id: t.dataset.tab, el: t, x: e.clientX, y: e.clientY, on: false, z: null };
    }, true);
    addEventListener('pointermove', (e) => {
      if (!drag) return;
      if (!drag.on) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return; drag.on = true; drag.el.classList.add('dragging'); ghost.textContent = (drag.el.textContent || '').replace(/×/g, '').trim(); ghost.style.display = 'block'; }
      ghost.style.left = e.clientX + 10 + 'px'; ghost.style.top = e.clientY + 10 + 'px';
      let z = zoneAt(e); if (z && z === (zoneOf(drag.id) || 'main')) z = null;
      drag.z = z;
      if (z) { const r = rectFor(z); Object.assign(drop.style, { display: 'block', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); } else drop.style.display = 'none';
    });
    addEventListener('pointerup', () => {
      if (!drag) return; const d = drag; drag = null; ghost.style.display = drop.style.display = 'none'; d.el.classList.remove('dragging');
      if (d.on) { if (d.z) moveTo(d.id, d.z); const sup = (ev) => { ev.stopPropagation(); ev.preventDefault(); }; addEventListener('click', sup, { capture: true, once: true }); setTimeout(() => removeEventListener('click', sup, true), 0); }
    });
    // 拖停靠区把手改大小
    function gripDrag(g, k) {
      g.addEventListener('pointerdown', (e) => { g.setPointerCapture(e.pointerId); g.classList.add('drag'); e.preventDefault(); });
      g.addEventListener('pointermove', (e) => {
        if (!g.classList.contains('drag')) return;
        const d = el[k].d.getBoundingClientRect();
        if (k === 'split') el.split.d.style.setProperty('--dock-w', Math.max(240, Math.min(innerWidth * .5, d.right - e.clientX)) + 'px');
        else { const c = center.getBoundingClientRect(); el.bottom.d.style.setProperty('--dock-h', Math.max(120, Math.min(c.height * .6, c.bottom - e.clientY)) + 'px'); }
      });
      g.addEventListener('pointerup', () => g.classList.remove('drag'));
    }
    gripDrag(el.split.g, 'split'); gripDrag(el.bottom.g, 'bottom');
    // 变窄（手机）时全部放回右栏，免得内容消失
    matchMedia('(min-width:1024px)').addEventListener('change', () => { if (!wide()) for (const k of ['split', 'bottom']) [...D[k].ids].forEach(id => { const r = root(id); if (r) { panel.append(r); } D[k].ids = D[k].ids.filter(x => x !== id); }); sync(); });
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 0)); else setTimeout(boot, 0);
})();
