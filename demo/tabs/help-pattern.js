// help-pattern.js — "after" mode only. Converts every ? help mark into the agreed pattern, without editing each tab file:
//   keep  -> label becomes a dotted-underline term; click expands the text INLINE under the row (no floating popup)
//   warn  -> consequence text is shown as a visible ⚠ line next to the control (never hidden)
//   drop  -> short restatement becomes a one-line small text, no ?
//   a labelled pill 「ⓘ 说明」 at the top of every tab panel expands / collapses all of them (remembered)
// Load after the tabs in areas.json (or at the end of index.html). Needs no change to the tab files.
(function () {
  const LS = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (_) { return null; } };
  const WARN = /影响|重建|缓存|费用|矛盾|混淆|覆盖|无法|只能|必须|须|不改写|清除|丢失|授权|不会修改|超限|不再|慢|失效/;
  const CONCEPT = /触发|常驻|召回|灯|剧本|主书|世界书|导演|差分|服装|叠字|构图|CG|BGM|情景|开场|回退|同义|压缩|模板|决策|候选|submit_story|Skill|人设|舞台|素材包|插槽|待机|计时|演出|路由|画风|镜像/;
  const BTN = 'button[class="[object Object]"],.fork-help-tip-button,.fork-help-tip-face:not(.dsh-tavern-worldbook-primary),.dm-help,.ap-help,.dm-q';
  const kind = (t) => (t.length <= 110 && WARN.test(t) ? 'warn' : (t.length < 30 && !CONCEPT.test(t) ? 'drop' : 'keep'));
  const on = () => LS('hp-on') === '1';
  function harvest(btn) {
    const direct = btn.getAttribute('title') || (btn.matches('.dm-help') ? btn.getAttribute('aria-label') : '');
    if (direct && direct.length > 3 && !/ ?说明$/.test(direct)) return direct;
    const seen = new Set(document.querySelectorAll('.fork-help-tip-body,.dsh-demo-help'));
    const toasts = document.querySelectorAll('.demo-toast').length;
    btn.dataset.hpHarvest = '1'; btn.click(); delete btn.dataset.hpHarvest;
    let txt = '';
    for (const n of document.querySelectorAll('.fork-help-tip-body,.dsh-demo-help')) if (!seen.has(n)) { txt = n.textContent.trim(); n.remove(); }
    if (!txt) { const t = [...document.querySelectorAll('.demo-toast')].slice(toasts).pop(); if (t) { txt = t.textContent.trim(); t.remove(); } }
    return txt;
  }
  function rowOf(btn) {
    let r = btn.closest('.fork-inline-field,.dsh-tavern-settings-row,.ap-section-head,.wbx-lbl,.wbx-grp,.wbx-row,.dm-help-line,h2,h3,header') || btn.parentElement;
    if (r && /^H[23]$/.test(r.tagName) && r.parentElement && r.parentElement.matches('.wbx-top,.ap-head,.ap-section-head,header')) r = r.parentElement;
    return r;
  }
  function convert(btn) {
    if (btn.dataset.hp) return; btn.dataset.hp = '1';
    const text = harvest(btn); if (!text) { btn.dataset.hp = 'x'; return; }
    const row = rowOf(btn), k = kind(text), host = btn.closest('.fork-help-tip') || btn;
    host.style.display = 'none'; btn.style.display = 'none';
    const label = row.querySelector('.fork-inline-label-text,.dsh-tavern-settings-title,.ap-section-title,h2,h3,strong') || row;
    if (k === 'warn') {
      const w = document.createElement('div'); w.className = 'hp-warn'; w.textContent = '⚠ ' + text; row.after(w); return;
    }
    if (k === 'drop') {
      const s = document.createElement('div'); s.className = 'hp-sub'; s.textContent = text; row.after(s); return;
    }
    const inl = document.createElement('div'); inl.className = 'hp-inl'; inl.textContent = text; inl.hidden = !on(); row.after(inl);
    label.classList.add('hp-term'); label.setAttribute('role', 'button'); label.tabIndex = 0; label.setAttribute('aria-expanded', String(!inl.hidden));
    const tg = (e) => { if (e.target.closest('button,input,select,textarea,a') && e.target !== label) return; e.preventDefault(); inl.hidden = !inl.hidden; label.setAttribute('aria-expanded', String(!inl.hidden)); };
    label.addEventListener('click', tg); label.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') tg(e); });
  }
  function pill(root) {
    if (root.querySelector(':scope > .hp-bar')) return;
    const bar = document.createElement('div'); bar.className = 'hp-bar';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hp-sw'; b.setAttribute('aria-pressed', String(on()));
    b.textContent = 'ⓘ 说明';
    b.onclick = () => { const v = !on(); LS('hp-on', v ? '1' : '0'); document.querySelectorAll('.hp-sw').forEach((x) => x.setAttribute('aria-pressed', String(v))); document.querySelectorAll('.hp-inl').forEach((x) => { x.hidden = !v; const t = x.previousElementSibling; }); document.querySelectorAll('.hp-term').forEach((l) => l.setAttribute('aria-expanded', String(v))); };
    bar.append(b); root.prepend(bar);
  }
  let busy = false;
  function sweep() {
    if (busy || !document.body.classList.contains('demo-after')) return; busy = true;
    try { document.querySelectorAll('.demo-tabroot').forEach((r) => { if (r.querySelector(BTN) || r.querySelector('.hp-inl,.hp-warn')) pill(r); }); document.querySelectorAll('.demo-tabroot ' + BTN.split(',').join(',.demo-tabroot ')).forEach(convert); } finally { busy = false; }
  }
  const css = `
body.demo-after .hp-term{border-bottom:1.5px dotted var(--dsh-ui-accent,#c9694a);cursor:pointer;min-height:24px}
body.demo-after .hp-inl{background:color-mix(in srgb,var(--dsh-ui-accent,#c9694a) 12%,var(--dsh-ui-bg,var(--bg,#fff)));color:var(--dsh-ui-text,var(--ink,#222));border-radius:8px;padding:8px 10px;margin:6px 0;font-size:12.5px;line-height:1.5}
body.demo-after .hp-inl{max-height:34vh;overflow:auto}
body.demo-after .hp-inl[hidden]{display:none}
body.demo-after .hp-warn{color:var(--dsh-ui-warn,#b5502f);font-size:12.5px;line-height:1.5;margin:4px 0}
body.demo-after .hp-sub{color:var(--dsh-ui-text-muted,#8a837b);font-size:12px;margin:2px 0}
body.demo-after .hp-bar{display:flex;justify-content:flex-end;padding:6px 12px 0;position:sticky;top:0;z-index:3}
body.demo-after .hp-sw{min-height:32px;padding:2px 12px;border-radius:99px;border:1px solid var(--dsh-ui-border,#ddd);background:var(--dsh-ui-surface,#fff);color:var(--dsh-ui-text,#222);font:inherit;font-size:12.5px}
body.demo-after .hp-sw[aria-pressed=true]{background:var(--dsh-ui-accent,#c9694a);color:var(--dsh-ui-on-accent,#fff);border-color:transparent}
@media (pointer:coarse){body.demo-after .hp-sw{min-height:44px}body.demo-after .hp-term{min-height:44px;display:inline-flex;align-items:center}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  new MutationObserver(() => requestAnimationFrame(sweep)).observe(document.body, { childList: true, subtree: true });
  sweep();
})();
