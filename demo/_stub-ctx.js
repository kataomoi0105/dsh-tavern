// Standalone ctx implementation (ctx API from AGENT-BRIEF). Usable in test pages:
//   const ctx = DemoCtx.create(); ctx.mountTab('worldbooks', rootEl);
// shell.js builds on this: it sets ctx.openTab and adds rerender hooks.
(function () {
  const h = () => window.DemoTabs.h;
  const CSS = `
.demo-ov{position:fixed;inset:0;z-index:9000;background:rgba(20,16,12,.45);display:flex;align-items:center;justify-content:center;padding:16px}
.demo-md{background:var(--dsh-ui-surface,var(--dsh-surface,#fff));color:var(--dsh-ui-text,var(--dsh-text,#222));border:1px solid var(--dsh-ui-border,rgba(0,0,0,.12));border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.3);display:flex;flex-direction:column;max-height:90vh;width:100%;max-width:560px;overflow:hidden}
.demo-md.sm{max-width:380px}.demo-md.lg{max-width:860px}.demo-md.full{max-width:min(1200px,96vw);height:90vh}
.demo-md-h{display:flex;align-items:center;gap:8px;padding:12px 16px;border-bottom:1px solid var(--dsh-ui-border,rgba(0,0,0,.1));font-weight:600}
.demo-md-h span{flex:1}.demo-md-x{border:0;background:none;color:inherit;font-size:20px;line-height:1;cursor:pointer;min-width:32px;min-height:32px;border-radius:8px}
.demo-md-b{padding:16px;overflow:auto;flex:1;min-height:0}.demo-md-f{padding:12px 16px;border-top:1px solid var(--dsh-ui-border,rgba(0,0,0,.1));display:flex;gap:8px;justify-content:flex-end}.demo-md-f:empty{display:none}
@media(max-width:600px){.demo-ov{align-items:flex-end;padding:0}.demo-md{border-radius:18px 18px 0 0;max-width:none!important;max-height:92vh}}
.demo-toasts{position:fixed;left:50%;bottom:80px;transform:translateX(-50%);z-index:9500;display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none}
.demo-toast{background:#2a2622;color:#fff;border-radius:10px;padding:8px 14px;font-size:13px;box-shadow:0 6px 20px rgba(0,0,0,.3);max-width:86vw}`;
  function create(opts) {
    opts = opts || {};
    const D = window.DemoTabs, hh = D.h;
    if (!document.getElementById('demo-stub-css')) document.head.appendChild(Object.assign(document.createElement('style'), { id: 'demo-stub-css', textContent: CSS }));
    const ctx = {
      data: window.DEMO_DATA, state: {}, stubs: [], _hooks: new Set(), _modals: [],
      isAfter: () => document.body.classList.contains('demo-after'),
      setColorScheme(s) { document.documentElement.setAttribute('data-dsh-color-scheme', s); ctx.rerender(); },
      openTab(id, arg) { ctx.state.pendingTabArg = arg; if (ctx._openTab) return ctx._openTab(id, arg); const r = document.getElementById('demo-tab-root') || document.body.appendChild(hh('div', '', { id: 'demo-tab-root' })); ctx.mountTab(id, r, arg); },
      openModal(id, arg) { const m = D.reg.modals[id]; if (!m) return ctx.stub('弹窗 ' + id); m.open(ctx, arg); },
      toast(msg) {
        let box = document.querySelector('.demo-toasts') || document.body.appendChild(hh('div', 'demo-toasts'));
        const t = hh('div', 'demo-toast', { role: 'status' }, msg); box.append(t); setTimeout(() => t.remove(), 2600);
      },
      stub(label) { ctx.stubs.push(label); ctx.toast('（demo 未实现）' + label); window.dispatchEvent(new CustomEvent('demo-stub', { detail: label })); },
      confirm(msg) {
        return new Promise((res) => {
          let done = false; const fin = (v) => { if (!done) { done = true; res(v); } };
          const m = ctx.modal({ title: '确认', size: 'sm', body: (el) => { el.textContent = msg; }, onClose: () => fin(false), footer: (f) => {
            f.append(hh('button', 'dsh-tavern-btn', { onclick: () => { fin(false); m.close(); } }, '取消'), hh('button', 'dsh-tavern-btn primary', { onclick: () => { fin(true); m.close(); } }, '确定'));
          } });
        });
      },
      modal(o) {
        const ov = hh('div', 'demo-ov'), box = hh('div', 'demo-md ' + (o.size || 'md'), { role: 'dialog', 'aria-modal': 'true' });
        const body = hh('div', 'demo-md-b'), foot = hh('div', 'demo-md-f');
        const rec = { o, body, foot, el: box };
        const close = () => { ov.remove(); ctx._modals = ctx._modals.filter((x) => x !== rec); document.removeEventListener('keydown', esc); if (o.onClose) o.onClose(); };
        const esc = (e) => { if (e.key === 'Escape' && ctx._modals[ctx._modals.length - 1] === rec) close(); };
        document.addEventListener('keydown', esc);
        box.append(hh('div', 'demo-md-h', null, hh('span', '', null, o.title || ''), hh('button', 'demo-md-x', { 'aria-label': '关闭', onclick: close }, '×')), body, foot);
        ov.append(box); ov.addEventListener('mousedown', (e) => { if (e.target === ov) close(); });
        document.body.append(ov);
        rec.fill = () => { body.textContent = ''; foot.textContent = ''; const r = o.body && o.body(body); if (r && r.nodeType) body.append(r); if (o.footer) o.footer(foot); };
        rec.fill(); rec.close = close; ctx._modals.push(rec);
        return { el: box, body, footer: foot, close };
      },
      mountTab(id, root, arg) {
        const def = D.reg.tabs[id]; root.textContent = '';
        if (!def) { root.append(hh('div', 'demo-unimpl', null, '未实现:' + id)); return; }
        root.dataset.demoTab = id; ctx._hooks.add(() => { if (root.isConnected) def.render(root, ctx, arg); }); def.render(root, ctx, arg);
      },
      rerender() {
        for (const f of [...ctx._hooks]) { try { f(); } catch (e) { console.error(e); } }
        for (const m of ctx._modals) { try { m.fill(); } catch (e) { console.error(e); } }
      },
    };
    return ctx;
  }
  window.DemoCtx = { create };
})();
