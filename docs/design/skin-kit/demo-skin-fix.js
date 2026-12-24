/* 放进 demo(在 shell.js 之后加载):<script src="areas/skin-fix.js"></script>
 * 只在「改后」(body.demo-after)生效。原理:任何皮肤下,把强调色、次要/三级文字自动校正到对比度 ≥4.5,
 * 并补上几处原版/改后都读不清的局部样式。原版不受影响。 */
(function () {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); cv.canvas.width = cv.canvas.height = 1;
  const rgb = s => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; };
  const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const L = c => .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]);
  const cr = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const mix = (a, b, t) => a.map((v, i) => Math.round(v * (1 - t) + b[i] * t));
  const css = c => `rgb(${c.join(',')})`;
  const ACCENT_VARS = ['--dsw-alias-brand-primary', '--dsw-alias-button-info-fill', '--fork-accent-fill', '--fork-accent', '--dsh-tavern-accent', '--dsh-tavern-accent-active', '--dsh-ui-accent', '--dsh-theme-accent', '--fork-state-global', '--dsw-focus-ring-color', '--demo-acc', '--fork-lamp-blue'];
  const TEXT_VARS = { secondary: ['--dsw-alias-label-secondary'], tertiary: ['--dsw-alias-label-tertiary'] };
  const owned = [...ACCENT_VARS, ...TEXT_VARS.secondary, ...TEXT_VARS.tertiary, '--dsk-on', '--dsk-danger', '--dsk-warn', '--dsk-ok'];
  function toward(fg, target, ok) { if (ok(fg)) return fg; for (let p = .04; p <= 1.001; p += .04) { const m = mix(fg, target, p); if (ok(m)) return m; } return target; }
  let busy = false;
  function run() {
    if (busy) return; busy = true;
    const body = document.body; owned.forEach(k => body.style.removeProperty(k));
    if (body.classList.contains('demo-after')) {
      const cs = getComputedStyle(body), get = k => cs.getPropertyValue(k).trim();
      const bg = rgb(get('--dsw-alias-bg-base') || '#fff'), l1 = rgb(get('--dsw-alias-bg-layer-1') || get('--dsw-alias-bg-base')), l2 = rgb(get('--dsw-alias-bg-layer-2') || get('--dsw-alias-bg-base'));
      const dark = L(bg) < .3, ink = rgb(get('--dsw-alias-label-primary') || (dark ? '#fff' : '#000')), grounds = [bg, l1, l2];
      const on = rgb(get('--dsh-tavern-on-accent') || (dark ? '#1a1a1a' : '#fff')), target = dark ? [255, 255, 255] : [0, 0, 0];
      const brand = rgb(get('--dsw-alias-brand-primary') || '#d9694f');
      const accent = toward(brand, target, m => grounds.every(g => cr(m, g) >= 4.5 && cr(m, mix(g, m, .2)) >= 4.5) && cr(on, m) >= 4.5);
      ACCENT_VARS.forEach(k => body.style.setProperty(k, css(accent)));
      body.style.setProperty('--dsk-on', css(cr(on, accent) >= cr([255, 255, 255], accent) ? on : [255, 255, 255]));
      const danger = toward(rgb('#d93025'), target, m => grounds.every(g => cr(m, g) >= 4.5 && cr(m, mix(g, m, .2)) >= 4.5)); body.style.setProperty('--dsk-danger', css(danger)); body.style.setProperty('--dsk-warn', css(toward(rgb('#b7791f'), target, m => grounds.every(g => cr(m, g) >= 4.5)))); body.style.setProperty('--dsk-ok', css(toward(rgb('#16766b'), target, m => grounds.every(g => cr(m, g) >= 4.5))));
      for (const [name, vars] of Object.entries(TEXT_VARS)) { const c0 = rgb(get(vars[0]) || css(ink)); const c = toward(c0, ink, m => grounds.every(g => cr(m, g) >= 5.6)); vars.forEach(k => body.style.setProperty(k, css(c))); }
    }
    busy = false;
  }
  const mo = new MutationObserver(run);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'data-dsh-color-scheme', 'class'] });
  mo.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-ds-dark-theme'] });
  window.addEventListener('DOMContentLoaded', run); run();
  const rules = `
body.demo-after .fork-help-tip-button{color:var(--dsw-alias-label-secondary)!important}
body.demo-after .cv{isolation:isolate}
body.demo-after .cv::before{content:"";position:absolute;inset:auto 0 0 0;height:65%;background:linear-gradient(transparent,rgba(0,0,0,.62));z-index:-1;pointer-events:none}
body.demo-after .dc-initial,body.demo-after .cv,body.demo-after .dm-op-name,body.demo-after .dm-op-tags{text-shadow:0 1px 3px rgba(0,0,0,.6)}
body.demo-after .stbadge{background:rgba(20,20,20,.88);border-radius:999px;padding:1px 6px;line-height:1.3}
/* 强调色填充的控件:文字用算好的 --dsk-on(浅色皮肤白字,深色皮肤深字) */
body.demo-after :is(.dsh-tavern-btn.primary,.wbx-btn.primary,.lmx-btn.primary,.dm-btn.is-primary,.dsh-sg-node-badge.is-current,.demo-seg button.on,.dc-chip.is-on,.dm-chip[aria-pressed=true],.dsh-tavern-side-new,.dsh-tavern-side-new *){color:var(--dsk-on)!important}
body.demo-after .stg-after-nav [role=tab][aria-selected=true]{background:var(--dsw-alias-brand-primary)!important;color:var(--dsk-on)!important}
body.demo-after .dsh-tavern-error-meta,body.demo-after .dsh-tavern-error-meta *{color:var(--dsk-warn)!important}
body.demo-after .dm-hubcard.is-on :is(small,span,div){color:var(--dsw-alias-label-primary)!important}
body.demo-after :is(small,.dsh-sg-live-label,.dsh-sg-live-stat,.dsh-sg-trail-label,.dsh-sg-trail-arrow,.dsh-tavern-side-row-preview){color:var(--dsw-alias-label-secondary)!important}
body.demo-after :is(.dsh-sg-live-label,.dsh-sg-live-stat,.dsh-sg-trail-label,.dsh-sg-trail-arrow){color:var(--dsw-alias-label-primary)!important}
body.demo-after :is(.dsh-sg-tag,.dsh-sg-kind-pill,.dsh-tavern-story-floor-tag){color:var(--dsw-alias-label-primary)!important}
body.demo-after .hp-warn{color:var(--dsk-warn)!important}
body.demo-after .dsh-tavern-prompt-state.is-toggle.on{color:var(--dsk-ok)!important}
body.demo-after :is(.dsh-tavern-btn.danger,.dm-btn.is-danger){color:var(--dsk-danger)!important}
body.demo-after code{color:var(--dsw-alias-label-primary)}
/* 我看改后手机版不顺眼的两处:输入区下方的模型/权限下拉被挤成「完 ⌄」「雾.. ⌄」,读不出是什么;轮次状态行被挤在输入区右边折成三行 */
body.demo-after :has(>.dc-status){flex-wrap:wrap}
body.demo-after .dc-status{flex:1 0 100%;order:9;white-space:nowrap}
@media(max-width:560px){body.demo-after .dc-tools{flex-wrap:wrap}body.demo-after .dc-tools select{flex:1 1 42%;max-width:none;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;min-height:44px}}
`;
  if (window.DemoTabs && DemoTabs.afterCss) DemoTabs.afterCss(rules); else document.head.appendChild(Object.assign(document.createElement('style'), { textContent: rules }));
})();
