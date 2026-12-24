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
.dc-col>*{flex-shrink:0;min-width:0}.dc-mode{flex-shrink:0}
.dc-macts{display:flex;gap:2px;margin-top:2px;flex-wrap:wrap}
.dc-macts button{white-space:nowrap;background:none;border:0;color:${V('label-tertiary','#999')};font-size:12px;padding:6px 8px;border-radius:6px}
.dc-macts button:hover{background:${V('interactive-bg-hover','#f1f2f4')};color:${V('label-primary','#222')}}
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

.dcb .dc-col{max-width:720px;padding:20px 16px 8px;gap:10px}
.dcb-ic{width:16px;height:16px;display:inline-block;vertical-align:middle;flex:none}
.dcb-head{display:flex;align-items:center;gap:6px;padding:14px 20px 0 28px;min-width:0}
.dcb-head button{background:none;border:0;display:inline-flex;align-items:center;gap:6px;color:${V('label-secondary','#666')};font-size:13px;padding:6px;border-radius:6px}
.dcb-head button:hover{background:${V('interactive-bg-hover','#f1f2f4')}}
.dcb-head .t{font-size:14px;color:${V('label-primary','#222')};padding:6px 4px}
.dcb-tabs{display:flex;gap:6px;padding:8px 28px 0;border-bottom:1px solid ${V('border-l1','#eee')};position:relative}
.dcb-tabs>button{background:none;border:0;padding:8px 10px;color:${V('label-secondary','#666')};border-bottom:2px solid transparent;font-size:13px;white-space:nowrap}
.dcb-tabs>button.on{color:${V('button-info-fill','#d9694a')};border-color:currentColor}
.dcb-floor{display:flex;align-items:center;gap:8px;font-size:11px;color:${V('label-secondary','#666')};padding:6px 0 0 76px}
.dcb-pill{background:color-mix(in srgb,${V('button-info-fill','#d9694a')} 14%,${V('bg-base','#fff')});color:${V('label-secondary','#666')};border-radius:6px;padding:1px 6px;font-size:11px}
.dcb-msg{padding-left:76px}
.dcb-msg .dc-prose p{font-size:14px;line-height:1.8;margin:0 0 8px}
.dcb-icons{display:flex;gap:2px;margin-top:10px;margin-left:-6px}
.dcb-icons button{background:none;border:0;color:${V('label-secondary','#666')};padding:6px 8px;border-radius:6px;display:inline-flex}
.dcb-icons button:hover{background:${V('interactive-bg-hover','#f1f2f4')}}
.dcb-usr{align-self:flex-end;max-width:70%}
.dcb-pills{display:flex;gap:8px;justify-content:center;position:relative;padding:0 0 10px}
.dcb-pills>button{display:inline-flex;align-items:center;gap:6px;background:${V('bg-base','#fff')};border:1px solid ${V('border-l2','#ddd')};border-radius:6px;padding:5px 10px;font-size:12px}
.dcb-foot{padding:0 16px calc(6px + env(safe-area-inset-bottom))}
.dcb-comp{max-width:710px;margin:0 auto;border:1px solid ${V('border-l2','#ddd')};border-radius:18px;background:${V('bg-layer-1','#faf9f6')};padding:12px 14px 10px}
.dcb-comp textarea{width:100%;box-sizing:border-box;border:0;outline:0;resize:none;background:none;color:inherit;font:inherit;font-size:14px;min-height:36px;max-height:160px}
.dcb-tools{display:flex;align-items:center;gap:8px;margin-top:6px}
.dcb-tools>button{background:none;border:0;display:inline-flex;align-items:center;gap:4px;color:${V('label-secondary','#666')};font-size:13px;padding:4px 8px;border-radius:8px;position:relative}
.dcb-plus{width:30px;height:30px;border-radius:50%!important;background:${V('interactive-bg-hover','#eee')}!important;justify-content:center}
.dcb-send{width:34px;height:34px;border-radius:50%;border:0;background:color-mix(in srgb,${V('button-info-fill','#d9694a')} 60%,${V('bg-base','#fff')});color:#fff;display:inline-flex;align-items:center;justify-content:center;padding:0}
.dcb-send:not([disabled]){background:${V('button-info-fill','#d9694a')}}
.dcb-status{text-align:center;font-size:11px;color:${V('label-secondary','#777')};padding-top:6px;display:flex;gap:4px;justify-content:center;align-items:center}
.dcb-pop{position:absolute;bottom:100%;left:0;z-index:30;min-width:150px;background:${V('bg-layer-2','#fff')};border:1px solid ${V('border-l2','#ddd')};border-radius:10px;padding:4px;box-shadow:0 8px 24px #0003}
.dcb-pop button{display:block;width:100%;text-align:left;background:none;border:0;padding:8px 12px;border-radius:6px;font-size:13px;color:${V('label-primary','#222')}}
.dcb-pop button:hover{background:${V('interactive-bg-hover','#f1f2f4')}}
.dcb .dc-menu{top:100%}
.dcs{display:flex;flex-direction:column;height:100%;min-height:0}
.dcs .dsh-tavern-script-reader{flex:1;display:flex;flex-direction:column;min-height:0;overflow:hidden}
.dcs .dsh-tavern-script-reading-area{flex:1;overflow:auto;padding:16px 20px}
.dcs .dsh-script-reader-head .row{display:flex;align-items:center;gap:8px}
.dcs .dsh-script-reader-head h2{margin:0;font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dcs .dsh-tavern-script-preview{white-space:pre-wrap;font-family:inherit;margin:0 auto;max-width:720px}
.dcs .dsh-tavern-script-pages{display:flex;align-items:center;gap:10px;justify-content:center;padding:8px 12px;border-top:1px solid ${V('border-l2','#ddd')};flex-wrap:wrap}
.dcs .dsh-tavern-btn,.dcs .dsh-tavern-script-pages input{border:1px solid ${V('border-l2','#ddd')};background:${V('bg-base','#fff')};color:inherit;border-radius:8px;padding:5px 12px;font-size:13px}
.dcs .dsh-tavern-btn[disabled]{opacity:.4}
.dcs .dsh-tavern-script-pages input{width:52px;padding:4px 6px;text-align:center}
.dcs .dsh-script-reader-toc{flex:1;overflow:auto;padding:8px 16px}
.dcs .dsh-script-reader-toc-list{list-style:none;margin:0;padding:0}
.dcs .dsh-script-reader-toc-item{display:flex;width:100%;justify-content:space-between;background:none;border:0;border-bottom:1px solid ${V('border-l1','#eee')};padding:11px 4px;font-size:14px;color:inherit;text-align:left}
.dcs .dsh-script-reader-toc-item.active{color:${V('button-info-fill','#d9694a')}}
.dcs .dsh-script-reader-typo{display:flex;gap:16px;padding:6px 12px;flex-wrap:wrap;align-items:center;font-size:13px}
.dcs .dsh-script-reader-typo-group{display:inline-flex;gap:6px;align-items:center}
.dcs .dsh-script-reader-tool{border:1px solid ${V('border-l2','#ddd')};background:none;color:inherit;border-radius:8px;padding:3px 10px;font-size:13px}
.dcs .dsh-script-reader-tool.active{color:${V('button-info-fill','#d9694a')}}
.dcs .dsh-script-reader-count{margin-left:auto;font-size:12px;opacity:.7;white-space:nowrap}
.dcs .dsh-script-reader-head{padding:8px 12px;border-bottom:1px solid ${V('border-l1','#eee')}}
.dcs-after .dsh-script-reader-tool,.dcs-after .dsh-tavern-btn,.dcs-after .dsh-script-reader-toc-item{min-height:44px;min-width:44px}
.dcs-after .dsh-tavern-script-pages{position:sticky;bottom:0;gap:8px;padding:8px 12px calc(8px + env(safe-area-inset-bottom))}
.dcs-after .dsh-tavern-script-pages .dsh-tavern-btn{flex:1}
.dcs-after .dsh-tavern-script-pages label{display:none!important}
.dcs-after .dsh-tavern-script-reading-area{padding:20px 18px}
.dcs-after .dsh-script-reader-count{display:none}
.dcs .dsh-script-reader-heading{display:block;font-weight:600;font-size:1.15em;margin:.6em 0}
@media(max-width:767px){.dcb-head{padding:10px 12px 0}.dcb-tabs{padding:6px 12px 0}.dcb-floor,.dcb-msg{padding-left:0}.dcb-msg{padding-left:0}.dcb-comp textarea{font-size:16px}.dcb-usr{max-width:90%}}
@media(max-width:767px){.dc-head{padding:10px 12px 0}.dc-title{max-width:34%}.dc-hide-m{display:none}.dc-col{padding:16px 12px 8px}.dc-tabs{padding:4px 12px 0;gap:16px;overflow-x:auto}.dc-comp textarea{font-size:16px}}
`);
  DemoTabs.afterCss(`
body.demo-after .dc-tabs{gap:4px;padding:8px 12px;border:0}
body.demo-after .dc-tabs button{border:0;border-radius:999px;padding:8px 14px;min-height:36px}
body.demo-after .dc-tabs button.on{background:color-mix(in srgb,${V('button-info-fill','#d9694a')} 14%,${V('bg-base','#fff')})}
body.demo-after .dc-macts button{min-height:32px;color:${V('label-secondary','#666')}}
body.demo-after .dc-bar>button{border-radius:999px;padding:8px 14px;min-height:36px}
body.demo-after .dc-comp{border-radius:22px;box-shadow:0 4px 18px #0000001a}
body.demo-after .dc-tools button,body.demo-after .dc-tools select{min-height:36px}
body.demo-after .dc-tools .dc-send{flex:none;width:40px;height:40px}
body.demo-after .dc-cand .list{flex-direction:row;flex-wrap:wrap;gap:6px}
body.demo-after .dc-cand .list button{border:1px solid ${V('border-l2','#ddd')};border-radius:999px;padding:8px 14px}
@media(pointer:coarse){body.demo-after .dc-macts button,body.demo-after .dc-tools button{min-height:44px;min-width:44px}}
`);

  const GAL = ['linear-gradient(135deg,#3b4a63,#8aa0b8)', 'linear-gradient(135deg,#c06c52,#f2c9a5)', 'linear-gradient(135deg,#1d2b53,#7e57c2)', 'linear-gradient(135deg,#2f5d50,#9fd3c1)'];
  const SCRIPT = [
    { who: '旁白', text: '舰桥的警报短促地响了一声。' },
    { who: '舰长', text: '“副舰长,跃迁坐标确认了吗?”' },
    { choice: ['确认坐标,准备跃迁', '请求延迟十分钟', '先检查左舷引擎'] },
  ];
  const SIM = '她把伞靠在门边,水顺着伞尖一滴一滴落在地板上。“其实……我也不确定该不该来。”\n\n你把茶杯推到她面前。窗外的雨声忽然大了起来,像是在替她回答。\n\n皮箱的锁扣轻轻响了一声。';
  const IC = {
    full:'<path d="M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3"/>',
    agent:'<circle cx="8" cy="3.5" r="1.8"/><circle cx="3.5" cy="12" r="1.8"/><circle cx="12.5" cy="12" r="1.8"/><path d="M8 5.3v2.2M8 7.5 4.5 10.4M8 7.5l3.5 2.9"/>',
    more:'<circle cx="3" cy="8" r=".6"/><circle cx="8" cy="8" r=".6"/><circle cx="13" cy="8" r=".6"/>',
    copy:'<rect x="5.5" y="5.5" width="8" height="8" rx="1.8"/><path d="M10.5 3.5v-.2A1.3 1.3 0 0 0 9.2 2H3.8A1.8 1.8 0 0 0 2 3.8v5.4A1.3 1.3 0 0 0 3.3 10.5h.2"/>',
    edit:'<path d="M12.5 8.5v3.2a1.8 1.8 0 0 1-1.8 1.8H4.3a1.8 1.8 0 0 1-1.8-1.8V5.3a1.8 1.8 0 0 1 1.8-1.8h3.2"/><path d="M11.5 2.5l2 2-5 5H6.5v-2z"/>',
    eye:'<path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="1.9"/>',
    sliders:'<path d="M2 4.5h7M12 4.5h2M2 11.5h2M7 11.5h7"/><circle cx="10.5" cy="4.5" r="1.5"/><circle cx="5.5" cy="11.5" r="1.5"/>',
    regen:'<path d="M13.5 8A5.5 5.5 0 1 1 11.9 4.1"/><path d="M13.5 2.5v3h-3"/>',
    share:'<circle cx="4" cy="8" r="1.6"/><circle cx="12" cy="3.8" r="1.6"/><circle cx="12" cy="12.2" r="1.6"/><path d="M5.5 7.2l5-2.6M5.5 8.8l5 2.6"/>',
    list:'<path d="M6 4h8M6 8h8M6 12h8"/><circle cx="2.8" cy="4" r=".7"/><circle cx="2.8" cy="8" r=".7"/><circle cx="2.8" cy="12" r=".7"/>',
    plus:'<path d="M8 3v10M3 8h10"/>',
    shield:'<path d="M8 1.8l5 1.8v4c0 3-2.2 5-5 6-2.8-1-5-3-5-6v-4z"/><path d="M8 5v3.5M8 10.5v.2"/>',
    chev:'<path d="M4 6l4 4 4-4"/>',
    up:'<path d="M8 13V3M3.5 7.5L8 3l4.5 4.5"/>',
    stop:'<rect x="4" y="4" width="8" height="8" rx="1.5" fill="currentColor"/>',
    gauge:'<path d="M2.5 11a5.5 5.5 0 1 1 11 0"/><path d="M8 11l2.5-3.5"/>',
  };
  const ico = (n, sz) => $('span', 'dcb-ic', { html: `<svg viewBox="0 0 16 16" width="${sz || 16}" height="${sz || 16}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>` });
  const CHAPTERS = [
    ['第一章 跃迁前十分钟', '舰桥的警报短促地响了一声。\n\n“副舰长,跃迁坐标确认了吗?”舰长没有回头,目光始终落在全息星图上那条闪烁的红线。\n\n你把终端转向她:“三次校验,三次一致。但是引擎舱报告左舷耦合器温度偏高。”\n\n舰长沉默了几秒。白鹭号的嗡鸣低而稳,像一头在等待命令的巨兽。\n\n“那就再给它十分钟。”她说。'],
    ['第二章 左舷耦合器', '引擎舱里的空气带着金属与冷却液的味道。轮机长蹲在耦合器旁边,用袖子擦了擦额头。\n\n“不是故障,”她抬头,“是有人动过它。”\n\n你俯身看向接口处新鲜的划痕。这不是磨损,是工具留下的痕迹。\n\n舷窗外,恒星的光被拉成细长的丝线。'],
    ['第三章 未登记的乘客', '货舱的灯一盏盏亮起。清单上写着十二个集装箱,而扫描仪给出的是十三个。\n\n第十三个箱子没有编号,表面覆着一层薄霜。当你的手指靠近时,霜花忽然沿着金属边缘迅速退去,露出一道细细的缝。\n\n里面传来很轻、很轻的敲击声。'],
  ];
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  function render(root, ctx) {
    root.textContent = '';
    const st = ctx.state.chat = ctx.state.chat || { view: 'chat', msgs: null, input: '', stream: null, cand: true, open: {}, mode: 'chat', sub: false, more: false, script: 0, noSession: false, rd: { ch: 0, toc: false, typo: false, fs: 15, lh: 1.85 }, tabMore: false, pop: null };
    const B = !ctx.isAfter();
    if (st.cand === true && !st.candInit) { st.candInit = 1; st.cand = !B; }
    const sid = ctx.state.activeSession || (ctx.state.side && ctx.state.side.active) || ctx.state.sessionId || 's1';
    const sess = (ctx.data.sessions || []).find(x => x.id === sid) || { name: '雨夜委托' };
    const isScript = sid === 's4';
    if (!st.msgs) st.msgs = ctx.data.messages.map(m => ({ ...m }));
    const rr = () => ctx.rerender();
    const el = $('div', 'dc' + (B ? ' dcb' : ''));
    root.append(el);
    const act = (l, f) => $('button', null, { onclick: f, title: l }, l);
    const copy = t => { try { navigator.clipboard.writeText(t); } catch (e) {} ctx.toast('已复制'); };
    const del = async i => { if (await ctx.confirm('删除这条消息?')) { st.msgs.splice(i, 1); rr(); } };
    const rollback = async i => { if (await ctx.confirm('回退到这一轮?之后的内容将被移除')) { st.msgs.length = i + 1; ctx.toast('已回退'); rr(); } };

    const subWrap = $('div', 'dc-sub', null, $('button', null, { onclick: () => { st.sub = !st.sub; rr(); } }, '2 个子代理 ▾'));
    if (st.sub) subWrap.append($('div', 'dc-menu', null, ['调查员 · 空闲', '记录员 · 运行中'].map(s => $('button', null, { onclick: () => { st.sub = false; ctx.toast(s); rr(); } }, s))));
    if (B && !st.noSession) {
      const subItems = ['调查员 · 空闲', '记录员 · 运行中'];
      const hb = $('div', 'dcb-head', null, $('span', 't', null, sess.name), $('button', null, { title: '全屏', onclick: () => ctx.stub('全屏聊天') }, ico('full')),
        $('span', 'dc-sub', null, $('button', null, { onclick: () => { st.sub = !st.sub; rr(); } }, ico('agent'), '子代理'), st.sub ? $('div', 'dc-menu', null, subItems.map(x => $('button', null, { onclick: () => { st.sub = false; ctx.toast(x); rr(); } }, x))) : null),
        $('span', 'dc-sp'), $('span', 'dc-sub', { style: { position: 'relative' } }, $('button', null, { title: '更多', onclick: () => { st.hm = !st.hm; rr(); } }, ico('more')),
          st.hm ? $('div', 'dc-menu', { style: { left: 'auto', right: 0 } }, [['酒馆状态', () => ctx.openTab('status')], ['导出对话', () => ctx.stub('导出对话')]].map(([l, f]) => $('button', null, { onclick: () => { st.hm = false; f(); rr(); } }, l))) : null));
      el.append(hb);
    } else el.append($('div', 'dc-head', null,
      $('span', 'dc-title', null, st.noSession ? '未选择对局' : sess.name), st.noSession ? null : $('span', 'dc-sep dc-hide-m', null, '/'),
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

    if (isScript && !st.noSession) { renderScript(); return; }
    const views = B ? [['chat', '对话'], ['trace', '轨迹'], ['gal', '画廊']] : [['chat', '对话'], ['trace', '轨迹'], ['ctx', '完整上下文'], ['gal', '画廊']];
    if (B) {
      const extra = [['ctx', '完整上下文'], ['polish', '精修']];
      el.append($('div', 'dcb-tabs', null, views.map(([id, n]) => $('button', st.view === id ? 'on' : '', { onclick: () => { st.view = id; st.tabMore = false; rr(); } }, n)),
        $('button', st.view === 'ctx' || st.view === 'polish' ? 'on' : '', { title: '更多视图', onclick: () => { st.tabMore = !st.tabMore; rr(); } }, '…'),
        st.tabMore ? $('div', 'dc-menu', { style: { left: '150px', top: '38px' } }, extra.map(([id, n]) => $('button', null, { onclick: () => { st.tabMore = false; if (id === 'polish') ctx.toast('精修:本轮正文暂无可对比的润色'); else st.view = id; rr(); } }, n))) : null));
    } else el.append($('div', 'dc-tabs', null, views.map(([id, n]) => $('button', st.view === id ? 'on' : '', { onclick: () => { st.view = id; rr(); } }, n))));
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
      if (B) return msgNodeB(m, idx);
      if (m.role === 'user') {
        return $('div', null, { style: { alignSelf: 'flex-end', maxWidth: '85%' } }, $('div', 'dc-user', null, m.text), $('div', 'dc-macts', { style: { justifyContent: 'flex-end' } },
          act('复制', () => copy(m.text)), act('编辑', () => { m.editing = true; rr(); }), act('删除', () => del(idx))));
      }
      const prose = m.editing
        ? $('div', null, null, $('textarea', 'dc-edit', { id: 'dc-ed' + idx }, m.text), $('div', 'dc-macts', null, act('保存', () => { m.text = document.getElementById('dc-ed' + idx).value; m.editing = false; rr(); }), act('取消', () => { m.editing = false; rr(); })))
        : $('div', 'dc-prose', null, m.text.split(/\n+/).map(p => $('p', null, { html: esc(p).replace(/(“[^”]*”)/g, '<span class="qt">$1</span>') })));
      return $('div', null, null, idx === 0 ? $('div', 'dc-chapter', null, '第一章 · 雨夜委托') : null, prose,
        m.editing ? null : $('div', 'dc-macts', null, act('复制', () => copy(m.text)), act('编辑', () => { m.editing = true; rr(); }), act('朗读', () => ctx.stub('TTS 朗读')), act('回退', () => rollback(idx)), act('删除', () => del(idx)), act('重新生成', () => stream())));
    }

    function floorNo(idx) { return st.msgs.slice(0, idx + 1).filter(x => x.role === 'assistant').length; }
    function msgNodeB(m, idx) {
      if (m.role === 'user') {
        return $('div', 'dcb-usr', null, $('div', 'dc-user', null, m.text), $('div', 'dcb-icons', { style: { justifyContent: 'flex-end' } },
          ibtn('edit', '编辑这条输入', () => { m.editing = true; rr(); }), ibtn('share', '从这一轮分叉', () => ctx.stub('从这一轮分叉')), ibtn('copy', '复制', () => copy(m.text))));
      }
      const prose = m.editing
        ? $('div', null, null, $('textarea', 'dc-edit', { id: 'dc-ed' + idx }, m.text), $('div', 'dc-macts', null, act('保存', () => { m.text = document.getElementById('dc-ed' + idx).value; m.editing = false; rr(); }), act('取消', () => { m.editing = false; rr(); })))
        : $('div', 'dc-prose', null, m.text.split(/\n+/).map(p => $('p', null, { html: esc(p) })));
      const last = idx === st.msgs.length - 1;
      return $('div', null, null, $('div', 'dcb-floor', { style: { padding: 0 } }, $('b', null, { style: { fontWeight: 500 } }, '第 ' + floorNo(idx) + ' 楼'), idx === 0 ? $('span', 'dcb-pill', null, '开场') : null),
        $('div', 'dcb-msg', { style: { paddingLeft: 0, marginTop: '10px' } }, prose, m.editing ? null : $('div', 'dcb-icons', null,
          ibtn('copy', '复制', () => copy(m.text)), ibtn('edit', '编辑', () => { m.editing = true; rr(); }), ibtn('eye', '查看原文', () => ctx.stub('查看这一楼原文 / 提示词')),
          ibtn('sliders', '调整', () => ctx.stub('调整这一楼')), ibtn('regen', '重新生成', () => last ? stream() : ctx.toast('只能重新生成最新一楼')),
          ibtn('more', '更多', () => { st.pop = st.pop === 'm' + idx ? null : 'm' + idx; rr(); }), ibtn('share', '从这一轮分叉', () => ctx.stub('从这一轮分叉'))),
        st.pop === 'm' + idx ? $('div', 'dc-menu', { style: { position: 'relative', top: 0 } }, [['回退到这一楼', () => rollback(idx)], ['删除', () => del(idx)], ['朗读', () => ctx.stub('TTS 朗读')]].map(([l, f]) => $('button', null, { onclick: () => { st.pop = null; f(); rr(); } }, l))) : null));
    }
    function ibtn(ic, l, f) { return $('button', null, { title: l, 'aria-label': l, onclick: f }, ico(ic)); }
    function renderScript() {
      const rd = st.rd, n = CHAPTERS.length;
      if (!rd.loaded) { rd.loaded = 1; try { const p = JSON.parse(localStorage.getItem('dsh-tavern:script-reader-prefs') || '{}'); if (p.fontSize) rd.fs = Math.max(12, Math.min(24, p.fontSize)); if (p.lineHeight) rd.lh = p.lineHeight; const q = JSON.parse(localStorage.getItem('dsh-tavern:script-reader-pages') || '{}'); if (Number.isInteger(q[sid])) rd.ch = Math.min(n - 1, q[sid]); } catch (e) {} }
      const ch = CHAPTERS[rd.ch];
      const save = () => { try { localStorage.setItem('dsh-tavern:script-reader-prefs', JSON.stringify({ fontSize: rd.fs, lineHeight: rd.lh, pageSize: 10 })); localStorage.setItem('dsh-tavern:script-reader-pages', JSON.stringify({ [sid]: rd.ch })); } catch (e) {} };
      save();
      const go = i => { rd.ch = Math.max(0, Math.min(n - 1, i)); rd.toc = false; rr(); };
      const tool = (cls, label, ttl, f, on) => $('button', 'dsh-script-reader-tool' + (on ? ' active' : ''), { title: ttl, 'aria-pressed': on ? 'true' : 'false', onclick: f }, label);
      const typo = (lab, key, d, fmt, lo, hi) => $('span', 'dsh-script-reader-typo-group', null, lab, tool('', '−', '减小' + lab, () => { rd[key] = Math.round(Math.max(lo, rd[key] - d) * 10) / 10; rr(); }), $('span', 'dsh-script-reader-typo-val', null, fmt(rd[key])), tool('', '+', '增大' + lab, () => { rd[key] = Math.round(Math.min(hi, rd[key] + d) * 10) / 10; rr(); }));
      const jump = $('input', null, { type: 'number', min: 1, max: n, value: rd.ch + 1, 'aria-label': '章节序号', onchange: e => go((parseInt(e.target.value, 10) || 1) - 1) });
      const reader = $('div', 'dsh-tavern-resources dsh-tavern-script-reader', { tabindex: -1, onkeydown: e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'ArrowLeft') go(rd.ch - 1); if (e.key === 'ArrowRight') go(rd.ch + 1); } },
        $('header', 'ap-ui dsh-script-reader-head', null, $('div', 'row', null, $('button', 'dsh-script-reader-tool', { title: '返回详情', 'aria-label': '返回详情', onclick: () => ctx.toast('返回详情') }, '‹'), $('h2', null, { title: sess.name }, sess.name + ' · 剧本'),
          $('span', 'dsh-script-reader-count', null, '第 ' + (rd.ch + 1) + ' / ' + n + ' 章'), tool('', '目录', '章节目录', () => { rd.toc = !rd.toc; rr(); }, rd.toc), tool('', 'Aa', '阅读排版设置', () => { rd.typo = !rd.typo; rr(); }, rd.typo)),
          rd.typo ? $('div', 'dsh-script-reader-typo', null, typo('字号', 'fs', 1, v => v, 12, 24), typo('行距', 'lh', 0.1, v => v.toFixed(1), 1.4, 2.4)) : null),
        rd.toc ? $('div', 'dsh-tavern-resource-body dsh-script-reader-toc', { role: 'region', 'aria-label': '章节目录' }, $('ul', 'dsh-script-reader-toc-list', null, CHAPTERS.map((c, i) => $('li', null, null, $('button', 'dsh-script-reader-toc-item' + (i === rd.ch ? ' active' : ''), { onclick: () => go(i) }, $('span', 'dsh-script-reader-toc-title', null, c[0]), $('span', 'dsh-script-reader-toc-meta', null, c[1].length + ' 字'))))))
          : $('div', 'dsh-tavern-resource-body dsh-tavern-script-reading-area', { role: 'region', 'aria-label': '剧本正文', tabindex: 0 },
            $('pre', 'dsh-tavern-script-preview', { style: { fontSize: `calc(15px * ${rd.fs / 15})`, lineHeight: rd.lh } }, $('span', 'dsh-script-reader-heading', null, ch[0] + '\n'), ch[1])),
        $('nav', 'dsh-tavern-script-pages', { 'aria-label': '剧本翻页' }, $('button', 'dsh-tavern-btn', { disabled: rd.ch <= 0, onclick: () => go(rd.ch - 1) }, '上一章'),
          $('span', null, { role: 'status' }, '第 ' + (rd.ch + 1) + ' / ' + n + ' 章'), $('button', 'dsh-tavern-btn', { disabled: rd.ch >= n - 1, onclick: () => go(rd.ch + 1) }, '下一章'),
          $('label', null, { style: { fontSize: '13px', display: 'inline-flex', gap: '6px', alignItems: 'center' } }, '跳转到', jump)));
      el.append($('div', 'dcs' + (B ? '' : ' dcs-after'), null, reader));
    }

    function renderChat(body) {
      const col = $('div', 'dc-col'); body.append(col);
      if (!B) col.append(modeSwitch());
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
        const bar = B ? null : $('div', 'dc-bar', null, $('button', null, { onclick: () => { st.cand = true; ctx.toast('候选项已重新生成'); rr(); } }, '重新生成候选项'), $('button', null, { onclick: () => stream() }, '重新生成正文'),
          $('button', null, { onclick: () => { st.more = !st.more; rr(); } }, '更多 ▾'));
        if (!B && st.more) bar.append($('div', 'dc-menu', { style: { top: '100%', right: '0', left: 'auto' } }, [['回退', () => rollback(st.msgs.length - 2 < 0 ? 0 : st.msgs.length - 2)], ['压缩上下文', () => ctx.stub('压缩上下文')]].map(([l, f]) => $('button', null, { onclick: () => { st.more = false; f(); rr(); } }, l))));
        if (bar) col.append(bar);
        const cand = $('div', 'dc-cand', null, $('button', 'hd', { onclick: () => { st.cand = !st.cand; rr(); } }, $('b', null, null, '接下来的行动'), $('small', null, null, ctx.data.candidates.length + ' 个'), $('span', 'dc-sp'), st.cand ? '▴' : '▾'));
        if (st.cand) cand.append($('div', 'list', null, ctx.data.candidates.map(c => $('button', null, { onclick: () => { st.input = c; rr(); setTimeout(() => { const t = el.querySelector('textarea'); t && t.focus(); }, 0); } }, c))));
        if (!B || st.cand) col.append(cand);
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
    if (!st.perm) st.perm = '完全权限';
    if (B) {
      const pop = (key, items) => st.pop === key ? $('div', 'dcb-pop', null, items.map(([l, f]) => $('button', null, { onclick: () => { st.pop = null; f && f(); rr(); } }, l))) : null;
      const pillsRow = st.view === 'chat' && !st.stream ? $('div', 'dcb-pills', null,
        $('button', null, { onclick: () => { st.cand = true; ctx.toast('候选项已生成'); rr(); } }, ico('list', 14), '生成候选项'),
        $('button', null, { onclick: () => stream() }, ico('regen', 14), '重新生成正文'),
        $('button', null, { onclick: () => { st.pop = st.pop === 'more' ? null : 'more'; rr(); } }, '更多', ico('chev', 12)),
        pop('more', [['编辑正文', () => ctx.stub('编辑正文')], ['回退本轮', () => rollback(Math.max(0, st.msgs.length - 2))], ['遇到问题？交给调试 Agent', () => ctx.stub('调试 Agent')], ['压缩上下文', () => ctx.stub('压缩上下文')]])) : null;
      const permWrap = $('button', null, { onclick: () => { st.pop = st.pop === 'perm' ? null : 'perm'; rr(); } }, ico('shield', 14), st.perm, ico('chev', 12), pop('perm', ['完全权限', '询问后执行', '只读'].map(o => [o, () => { st.perm = o; }])));
      const modelWrap = $('button', null, { onclick: () => { st.pop = st.pop === 'model' ? null : 'model'; rr(); } }, st.model || '请选择模型', ico('chev', 12), pop('model', ['模型 A (示例)', '模型 B (示例)'].map(o => [o, () => { st.model = o; }])));
      if (st.pop === 'model') modelWrap.lastChild.style.right = '0', modelWrap.lastChild.style.left = 'auto';
      const bsend = $('button', 'dcb-send', { disabled: !st.input.trim() && !st.stream, title: st.stream ? '停止' : '发送', onclick: () => st.stream ? stop() : submit() }, ico(st.stream ? 'stop' : 'up', 18));
      ta.placeholder = '下一步行动'; ta.rows = 1;
      ta.addEventListener('input', () => { bsend.disabled = !ta.value.trim() && !st.stream; });
      el.append($('div', 'dcb-foot', null, pillsRow, $('div', 'dcb-comp', null, ta, $('div', 'dcb-tools', null,
        $('button', 'dcb-plus', { title: '更多', onclick: () => ctx.stub('＋ 菜单') }, ico('plus')), permWrap, $('span', 'dc-sp'), modelWrap, bsend)),
        $('div', 'dcb-status', null, ico('gauge', 12), st.stream ? `${st.stream.round} 轮 ${st.stream.step} 步 · ${st.stream.tps} tok/s` : `1 轮 1 步`)));
      return;
    }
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
