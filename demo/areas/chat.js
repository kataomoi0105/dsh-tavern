// Centre column of the app: header, view tabs, transcript, receipts, candidates, composer.
(function () {
  const $ = DemoTabs.h;
  const V = (n, d) => `var(--dsw-alias-${n}, ${d})`;
  DemoTabs.css(`
.stg-ov{position:fixed;inset:0;z-index:9000;background:radial-gradient(ellipse at 50% 25%,#382c56 0%,#241a3d 45%,#0f0a1c 100%);color:#eee;font-family:-apple-system,'PingFang SC','Noto Sans CJK SC','Microsoft YaHei',sans-serif;overflow:hidden;user-select:none}
.stg-ov.cls-sakura{background:radial-gradient(ellipse at 50% 25%,#5a3550,#2a1a2c 60%,#120a14)}
.stg-ov button{font:inherit;color:inherit;cursor:pointer}
.stg-fig{position:absolute;left:50%;bottom:32%;transform:translateX(-50%);width:120px;height:260px;pointer-events:none;--k:1}
.stg-fig i{position:absolute;left:50%;transform:translateX(-50%);display:block}
.stg-fig .fh{top:22px;width:56px;height:56px;border-radius:50%;background:#f2d5c4}
.stg-fig .fb{top:80px;width:92px;height:120px;border-radius:40px 40px 10px 10px;background:linear-gradient(#d9798a,#a24f66)}
.stg-fig .fl{top:200px;width:50px;height:60px;border-radius:4px;background:#5c86c9}
.stg-fig em{position:absolute;top:0;left:50%;transform:translateX(-50%);font-size:12px;white-space:nowrap;background:#0006;padding:2px 8px;border-radius:10px;font-weight:400}
.stg-keys{position:absolute;top:12px;right:12px;display:grid;grid-template-columns:auto auto;gap:6px 18px;padding:10px 12px;border:1px solid #fff8;border-radius:8px;background:#000a;font-size:12px}
.stg-keys span{display:flex;align-items:center;gap:8px;white-space:nowrap}
.stg-keys kbd{font:600 12px inherit;border:1px solid #fffc;border-radius:8px;padding:1px 7px;min-width:12px;text-align:center}
.stg-ov .stg-box{position:absolute;left:3%;right:3%;bottom:3%;min-height:18%;max-height:40%;box-sizing:border-box;border:1px solid #fff3;border-radius:6px;background:linear-gradient(#2a2640cc,#17132aee);padding:14px 38px 38px;display:flex;z-index:2;flex-direction:column;justify-content:flex-end}
.stg-who{font-size:13px;opacity:.7;margin-bottom:4px}
.stg-txt{overflow:auto;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere;min-height:5.1em;max-height:calc(40vh - 90px)}
.stg-ov .stg-box>div:not([class]){min-height:0;flex:0 1 auto;display:flex;flex-direction:column;justify-content:flex-end}
.stg-more{display:inline-block;margin-left:8px;font-size:11px;opacity:.7;animation:stgb 1s infinite}
@keyframes stgb{50%{transform:translateY(3px)}}
.stg-pg{position:absolute;left:38px;bottom:6px;z-index:1;font-size:11px;opacity:.7}
.stg-ic{position:absolute;right:14px;bottom:5px;display:flex;gap:2px}
.stg-ic button{background:none;border:0;width:30px;height:30px;font-size:14px;opacity:.75;border-radius:6px}
.stg-ic button:hover,.stg-ic button.on{opacity:1;background:#fff2}
.stg-panel{position:absolute;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:3}
.stg-card{background:#241d3a;border:1px solid #fff3;border-radius:12px;padding:14px;width:min(90vw,460px);max-height:80%;overflow:auto}
.stg-card h4{margin:0 0 10px;font-size:15px}
.stg-card .r{padding:8px 0;border-bottom:1px solid #fff1;font-size:13px;line-height:1.5}.stg-card .r small{opacity:.6;display:block}
.stg-card button.m{display:block;width:100%;text-align:left;background:#fff1;border:0;border-radius:8px;padding:12px;margin-top:6px}
.rb-card{width:min(92vw,560px)}
.rb-head{display:flex;align-items:center;gap:8px;margin-bottom:8px}.rb-head h4{margin:0}
.rb-x{background:none;border:0;font-size:20px;line-height:1;width:30px;height:30px;border-radius:6px}.rb-x:hover{background:#fff2}
.rb-help{position:relative;width:18px;height:18px;border:1px solid #fff6;border-radius:50%;font-size:11px;display:inline-flex;align-items:center;justify-content:center;opacity:.8;cursor:help}
.rb-tip{display:none;position:absolute;left:0;top:24px;z-index:5;width:220px;background:#000d;padding:8px 10px;border-radius:8px;font-size:12px;line-height:1.6;flex-direction:column}.rb-help:hover .rb-tip,.rb-help:focus .rb-tip{display:flex}
.rb-div{font-size:12px;opacity:.65;letter-spacing:.1em;margin:12px 0 4px;border-bottom:1px solid #fff2;padding-bottom:3px}
.rb-row{padding:6px 4px;font-size:13px;line-height:1.6;display:flex;gap:8px;border-radius:6px}.rb-row b{flex:none;color:#e9b8c6;font-weight:500}.rb-row.cur{cursor:pointer}.rb-row.cur:hover{background:#fff1}.rb-row.here{background:#fff2}
.rb-pl{opacity:.75;border-left:2px solid #fff4;padding-left:8px}
.stg-hint{position:absolute;top:12px;left:50%;transform:translateX(-50%);font-size:12px;background:#000a;padding:4px 12px;border-radius:12px;z-index:4}
@media (max-width:760px){.stg-keys{display:none}.stg-ov .stg-box{padding:10px 16px 44px;left:2%;right:2%;max-height:45%}.stg-txt{max-height:calc(45vh - 110px)}.stg-pg{left:16px;bottom:14px}.stg-ic{bottom:5px;right:8px}.stg-ov .stg-box:after{content:'';position:absolute;left:12px;right:12px;bottom:40px;border-top:1px solid #fff1}}
@media (max-height:480px){.stg-ov .stg-box{min-height:30%;max-height:52%;padding:8px 16px 36px}.stg-txt{min-height:3.4em;max-height:calc(52vh - 70px)}.stg-fig{bottom:30%;transform:translateX(-50%) scale(.55);transform-origin:bottom}}

.dc{font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Noto Sans CJK SC','Microsoft YaHei',sans-serif;display:flex;flex-direction:column;height:100%;min-height:0;position:relative;background:${V('bg-base','#fff')};color:${V('label-primary','#222')};font-size:14px}
.dc button{font:inherit;color:inherit;cursor:pointer}
.dc-head{display:flex;align-items:center;gap:8px;padding:12px 16px 0;min-width:0}
.dc-title{font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:40%}
.dc-sep{color:${V('label-tertiary','#999')}}
.dc-sub{position:relative}
.dc-sub>button{background:none;border:0;color:${V('label-secondary','#666')};padding:6px 4px;border-radius:8px;font-size:13px;white-space:nowrap}
.dcc-btn{border:1px solid ${V('border-l2','#ddd')};padding:7px 12px;background:${V('bg-base','#fff')};color:${V('label-primary','#222')};border-radius:8px;font-size:13px;white-space:nowrap}
.dcc-btn.accent{background:color-mix(in srgb,${V('button-info-fill','#d9694a')} 14%,${V('bg-base','#fff')});border-color:transparent;color:${V('button-info-fill','#d9694a')}}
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
.dc-actbar{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;position:relative}
.dc-actbar>button{background:${V('bg-base','#fff')};border:1px solid ${V('border-l2','#ddd')};border-radius:6px;padding:5px 10px;font-size:12px}
.dc-cand{border:1px solid ${V('border-l2','#ddd')};border-radius:12px;background:${V('bg-layer-1','#f9fafb')}}
.dc-cand>button.hd{display:flex;width:100%;align-items:baseline;gap:8px;background:none;border:0;padding:10px 12px;text-align:left}
.dc-cand b{font-size:15px}.dc-cand small{color:${V('label-tertiary','#999')}}
.dc-cand .list{display:flex;flex-direction:column;padding:0 8px 8px}
.dc-cand .list button{text-align:left;background:none;border:0;border-radius:8px;padding:9px 10px;line-height:1.5}
.dc-cand .list button:hover{background:${V('interactive-bg-hover','#f1f2f4')}}
.dcc-foot{padding:6px 16px calc(10px + env(safe-area-inset-bottom));background:${V('bg-base','#fff')}}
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
@media(max-width:767px){.dc-head{padding:10px 12px 0;gap:6px}.dc-title{max-width:none;flex:1 1 auto;min-width:3.5em}.dc-sp{display:none}.dcc-btn{padding:7px 10px}.dc-sub>button{padding:6px 2px}.dc-hide-m{display:none}.dc-col{padding:16px 12px 8px}.dc-tabs{padding:4px 12px 0;gap:16px;overflow-x:auto}.dc-comp textarea{font-size:16px}}
@media(max-width:600px){.dcb-pw>.dcb-pop{left:auto;right:0;max-width:calc(100vw - 24px)}}
.dcb-pw{position:relative;display:inline-flex}.dcb-pw>.dcb-pop{white-space:nowrap}.dcb-pw>button{display:inline-flex;align-items:center;gap:6px;background:${V('bg-base','#fff')};border:1px solid ${V('border-l2','#ddd')};border-radius:6px;padding:5px 10px;font-size:12px}
.dcb-tools>button,.dcb-pills button{white-space:nowrap;flex:none}.dcb-tools{min-width:0}.dcb-tools>.dc-sp{min-width:0}
@media(max-width:420px){.dcb-tools>button{padding:4px 6px;font-size:12px}.dcb-tools{gap:4px}}
@media(max-height:500px){.dcb-pills,.dc-actbar,.dc-cand,.dc-status,.dcb-status{display:none!important}.dcb-comp textarea,.dc-comp textarea{min-height:28px;max-height:56px}.dcb-comp,.dc-comp{padding:6px 10px}.dcb-head,.dc-head{padding-top:4px}.dc-col,.dcb .dc-col{padding-top:8px}.dcb-foot,.dcc-foot{padding-top:2px}.dcb-tools,.dc-tools{margin-top:2px}.dc-body{min-height:90px}}
`);
  DemoTabs.afterCss(`
body.demo-after .dc-tabs{gap:4px;padding:8px 12px;border:0}
body.demo-after .dc-tabs button{border:0;border-radius:999px;padding:8px 14px;min-height:36px}
body.demo-after .dc-tabs button.on{background:color-mix(in srgb,${V('button-info-fill','#d9694a')} 14%,${V('bg-base','#fff')})}
body.demo-after .dc-macts button{min-height:32px;color:${V('label-secondary','#666')}}
body.demo-after .dc-actbar>button{border-radius:999px;padding:8px 14px;min-height:36px}
body.demo-after .dc-comp{border-radius:22px;box-shadow:0 4px 18px #0000001a}
body.demo-after .dc-tools button,body.demo-after .dc-tools select{min-height:36px}
body.demo-after .dc-tools .dc-send{flex:none;width:40px;height:40px}
body.demo-after .dc-cand .list{flex-direction:row;flex-wrap:wrap;gap:6px}
body.demo-after .dc-cand .list button{border:1px solid ${V('border-l2','#ddd')};border-radius:999px;padding:8px 14px}
.dc-pop{display:none}
@media(max-width:767px){
body.demo-after .dc-comp{position:relative;display:flex;align-items:flex-end;gap:4px;padding:6px 8px;border-radius:24px}
body.demo-after .dc-comp textarea{flex:1;min-width:0;min-height:36px;max-height:96px;padding:8px 4px;width:auto}
body.demo-after .dc-comp .dc-tools{display:contents}
body.demo-after .dc-comp .dc-tools .dc-plus{order:-1;flex:none;width:40px;height:40px;padding:0;font-size:20px}
body.demo-after .dc-comp .dc-tools .dc-send{order:2;margin-bottom:0}
body.demo-after .dc-comp .dc-inl,body.demo-after .dc-comp .dc-sp{display:none}
body.demo-after .dc-pop{display:flex;flex-direction:column;gap:8px;position:absolute;left:0;bottom:calc(100% + 8px);z-index:20;width:min(280px,88vw);padding:12px;border-radius:14px;background:${V('bg-layer-2','#fff')};border:1px solid ${V('border-l2','#ddd')};box-shadow:0 8px 28px #0004}
body.demo-after .dc-pop label{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px;color:${V('label-secondary','#666')}}
body.demo-after .dc-pop select{flex:1;max-width:none;min-height:40px;border:1px solid ${V('border-l2','#ddd')};border-radius:8px;padding:0 8px;background:${V('bg-base','#fff')};color:${V('label-primary','#222')};color-scheme:inherit}
body.demo-after .dc-pop button{min-height:40px;text-align:left;color:${V('label-primary','#222')};border:1px solid ${V('border-l2','#ddd')};border-radius:8px;background:none;padding:0 10px}
}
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

  /* ===== centre view tabs: 轨迹 / 完整上下文 / 画廊 (data local to this file) ===== */
  DemoTabs.css(`
.dsh-tavern-gallery-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--dti-masonry-min,126px),1fr));gap:10px;align-items:start}
.dsh-tavern-gallery-row.is-compact{grid-template-columns:repeat(2,minmax(0,1fr));max-width:610px}
.dc-body .dsh-tavern-full-context{max-width:980px;margin:0 auto}
.dc-body .dsh-context-section pre{white-space:pre-wrap;word-break:break-word}
.dsh-ctx-viz-bar{display:flex;height:34px;border-radius:8px;overflow:hidden;gap:2px;margin:10px 0}
.dsh-ctx-viz-bar>i{display:block;min-width:3px}
.dv-trace{padding:16px;max-width:760px;margin:0 auto;font-size:13px}
.dv-trace .dsh-tavern-step-fold-toggle{background:none;border:1px solid ${V('border-l2','#ddd')};border-radius:8px;padding:5px 10px;color:${V('label-secondary','#666')};font-size:12px}
.dv-step{border:1px solid ${V('border-l2','#ddd')};border-radius:10px;margin:6px 0;background:${V('bg-layer-1','#f9fafb')}}
.dv-step>summary{padding:8px 12px;cursor:pointer;display:flex;gap:8px;align-items:center;list-style:none}
.dv-step pre{margin:0;padding:8px 12px;white-space:pre-wrap;font:12px/1.6 ui-monospace,monospace;border-top:1px solid ${V('border-l1','#eee')}}
.dv-viewer{display:flex;flex-direction:column;gap:12px;align-items:center}
.dv-viewer .pic{width:100%;max-width:520px;aspect-ratio:3/2;border-radius:12px}
.dv-viewer .nav{display:flex;gap:12px;align-items:center}
.dv-viewer .nav button{min-width:44px;min-height:44px;border-radius:10px;border:1px solid ${V('border-l2','#ddd')};background:${V('bg-base','#fff')};color:${V('label-primary','#222')};font-size:18px}
.dv-viewer .nav button[disabled]{opacity:.35}
`);
  DemoTabs.afterCss(`
body.demo-after .dv-wrap{padding:12px 12px 24px;max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:12px}
body.demo-after .dv-card{background:${V('bg-layer-1','#f9fafb')};border:1px solid ${V('border-l1','#eee')};border-radius:14px;padding:14px}
body.demo-after .dv-kpi{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
body.demo-after .dv-kpi b{font-size:28px;font-weight:600}
body.demo-after .dv-kpi span{color:${V('label-secondary','#666')};font-size:13px}
body.demo-after .dv-bar{display:flex;height:14px;border-radius:7px;overflow:hidden;gap:2px;margin:12px 0 10px;background:${V('border-l1','#eee')}}
body.demo-after .dv-bar>i{display:block;min-width:3px}
body.demo-after .dv-legend{display:flex;flex-wrap:wrap;gap:6px}
body.demo-after .dv-legend button,body.demo-after .dv-chip{min-height:44px;padding:0 14px;border-radius:999px;border:1px solid ${V('border-l2','#ddd')};background:${V('bg-base','#fff')};color:${V('label-primary','#222')};display:inline-flex;align-items:center;gap:6px;font-size:13px;white-space:nowrap}
body.demo-after .dv-legend button.on,body.demo-after .dv-chip.on{background:color-mix(in srgb,${V('button-info-fill','#d9694a')} 14%,${V('bg-base','#fff')});border-color:transparent;color:${V('label-primary','#222')}}
body.demo-after .dv-dot{width:10px;height:10px;border-radius:50%;flex:none}
body.demo-after .dv-search{position:sticky;top:0;z-index:3;background:${V('bg-base','#fff')};padding:4px 0;display:flex;gap:8px}
body.demo-after .dv-search input{flex:1;min-width:0;min-height:44px;border-radius:12px;border:1px solid ${V('border-l2','#ddd')};padding:0 14px;font-size:16px;background:${V('bg-base','#fff')};color:${V('label-primary','#222')}}
body.demo-after .dv-icon{min-width:44px;min-height:44px;border-radius:12px;border:1px solid ${V('border-l2','#ddd')};background:${V('bg-base','#fff')};color:${V('label-primary','#222')};display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 12px;font-size:13px}
body.demo-after .dv-icon:active,body.demo-after .dv-chip:active{transform:scale(.97)}
body.demo-after .dv-chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}
body.demo-after .dv-sec{border:1px solid ${V('border-l1','#eee')};border-radius:14px;background:${V('bg-base','#fff')};overflow:hidden}
body.demo-after .dv-sec>summary{list-style:none;min-height:56px;padding:10px 14px;display:flex;flex-direction:column;gap:6px;cursor:pointer}
body.demo-after .dv-sec>summary::-webkit-details-marker{display:none}
body.demo-after .dv-sec .r1{display:flex;gap:8px;align-items:center;justify-content:space-between}
body.demo-after .dv-sec .r1 b{font-weight:600;font-size:14px}
body.demo-after .dv-sec .meter{height:4px;border-radius:2px;background:${V('border-l1','#eee')};overflow:hidden}
body.demo-after .dv-sec .meter i{display:block;height:100%}
body.demo-after .dv-sec pre{margin:0;padding:12px 14px;white-space:pre-wrap;word-break:break-word;font:12.5px/1.7 ui-monospace,monospace;border-top:1px solid ${V('border-l1','#eee')};color:${V('label-primary','#222')}}
body.demo-after .dv-sec .tok{color:${V('label-secondary','#666')};font-size:12px;white-space:nowrap}
body.demo-after .dv-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
@media(min-width:768px){body.demo-after .dv-grid{grid-template-columns:repeat(3,1fr)}}
body.demo-after .dv-shot{position:relative;border:0;padding:0;border-radius:14px;overflow:hidden;aspect-ratio:4/5;display:flex;align-items:flex-end;color:#fff;text-align:left}
body.demo-after .dv-shot .cap{width:100%;padding:24px 10px 8px;background:linear-gradient(transparent,#0009);font-size:12px}
body.demo-after .dv-shot .ck{position:absolute;top:8px;left:8px;width:28px;height:28px;border-radius:50%;background:#0007;border:2px solid #fff;display:flex;align-items:center;justify-content:center;color:#fff}
body.demo-after .dv-shot.picked{outline:3px solid ${V('button-info-fill','#d9694a')};outline-offset:-3px}
body.demo-after .dv-selbar{position:sticky;bottom:8px;display:flex;gap:8px;align-items:center;padding:8px;border-radius:14px;background:${V('bg-layer-2','#fff')};border:1px solid ${V('border-l2','#ddd')};box-shadow:0 6px 20px #0003}
body.demo-after .dv-turnh{font-size:13px;font-weight:600;color:${V('label-secondary','#666')};margin:6px 2px 0}
body.demo-after .dv-tl{position:relative;padding-left:26px;display:flex;flex-direction:column;gap:10px}
body.demo-after .dv-tl:before{content:'';position:absolute;left:9px;top:6px;bottom:6px;width:2px;background:${V('border-l2','#ddd')}}
body.demo-after .dv-tl .it{position:relative;background:${V('bg-layer-1','#f9fafb')};border:1px solid ${V('border-l1','#eee')};border-radius:12px}
body.demo-after .dv-tl .it:before{content:'';position:absolute;left:-23px;top:16px;width:10px;height:10px;border-radius:50%;background:var(--c);border:2px solid ${V('bg-base','#fff')}}
body.demo-after .dv-tl summary{list-style:none;min-height:48px;padding:8px 12px;display:flex;gap:8px;align-items:center;cursor:pointer}
body.demo-after .dv-tl summary::-webkit-details-marker{display:none}
body.demo-after .dv-tl .k{font-size:11px;padding:2px 8px;border-radius:999px;color:${V('label-primary','#222')};background:color-mix(in srgb,var(--c) 22%,${V('bg-base','#fff')});flex:none}
body.demo-after .dv-tl pre{margin:0;padding:10px 12px;white-space:pre-wrap;font:12px/1.6 ui-monospace,monospace;border-top:1px solid ${V('border-l1','#eee')}}
body.demo-after .dv-tl .ms{margin-left:auto;color:${V('label-secondary','#666')};font-size:12px}
`);
  const CAT = { preset: ['预设', '#c46e52'], card: ['人物卡', '#4f8fd6'], wb: ['世界书', '#4caf7d'], hist: ['对话历史', '#9a6bd6'], tool: ['工具', '#e8a33d'], mvu: ['变量', '#3fb0b0'] };
  function ctxSections(ctx) {
    const v = ctx.data.variables || {}, card = (ctx.data.cards || [])[0] || {};
    const hist = (ctx.state.chat && ctx.state.chat.msgs || ctx.data.messages || []);
    const s = [
      { t: 'system · 前段预设', cat: 'preset', src: '默认叙事预设', tk: 1840, text: '你是一名中文叙事引擎。保持第三人称近距离视角,每轮 300–600 字。\n不替用户做决定,不重复用户已说过的话。\n对话使用中文引号“”,环境描写克制,以细节推动情绪。' },
      { t: 'system · 人物卡系统提示', cat: 'card', src: card.name || '人物卡', tk: 920, text: `【${card.name}】\n${card.desc || ''}\n性格:${card.personality || ''}\n场景:${card.scenario || ''}` },
      { t: 'system · 常驻世界书', cat: 'wb', src: '雾港地理志', tk: 3120, text: '[雾港] 北方临海的老港口城市,梅雨季长达四十天。\n[老街] 侦探社所在,石板路,夜里只有一盏路灯。\n[潮钟] 每逢涨潮,港口的钟会自行鸣响三声。' },
      { t: 'system · 本轮世界书', cat: 'wb', src: '侦探社规矩', tk: 640, text: '触发词「委托」:侦探社的规矩——先收茶钱,后谈案情;不接涉及军方的委托。' },
      { t: 'system · 当前变量', cat: 'mvu', src: 'MVU 正文', tk: 160, text: JSON.stringify(v, null, 2) },
      { t: 'system · 中段预设', cat: 'preset', src: '默认叙事预设', tk: 420, text: '写作指引:先写动作与环境,再写台词;避免总结式收尾。' },
      ...hist.map((m, i) => ({ t: (m.role === 'user' ? 'user' : 'assistant') + ' · 第 ' + (i + 1) + ' 条', cat: 'hist', src: '消息正文', tk: Math.max(40, Math.round(m.text.length * 1.4)), text: m.text })),
      { t: 'tools · 工具定义', cat: 'tool', src: '工具', tk: 2210, text: '[\n  { "name": "read_worldbook", "description": "读取世界书条目" },\n  { "name": "update_variables", "description": "更新变量" },\n  { "name": "roll_dice", "description": "掷骰" }\n]' },
      { t: 'system · 末尾预设投影', cat: 'preset', src: '默认叙事预设', tk: 260, text: '输出前自检:是否替用户行动?是否出现总结式结尾?' },
    ];
    return s;
  }
  const fmtT = n => n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);
  function svgPic(i) {
    const P = [['#3b4a63', '#8aa0b8'], ['#c06c52', '#f2c9a5'], ['#1d2b53', '#7e57c2'], ['#2f5d50', '#9fd3c1'], ['#5a3b63', '#d8a0c0']][i % 5];
    const hgt = [300, 360, 260, 340][i % 4];
    const s = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="${hgt}" viewBox="0 0 240 ${hgt}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${P[0]}"/><stop offset="1" stop-color="${P[1]}"/></linearGradient></defs><rect width="240" height="${hgt}" fill="url(#g)"/><circle cx="${60 + i * 25 % 120}" cy="${hgt * 0.35}" r="34" fill="#fff" fill-opacity=".18"/><path d="M0 ${hgt} L0 ${hgt * 0.72} Q80 ${hgt * 0.6} 140 ${hgt * 0.74} T240 ${hgt * 0.7} L240 ${hgt}Z" fill="#000" fill-opacity=".28"/></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(s);
  }
  const SHOTS = [
    { id: 'g1', turn: 1, cap: '雨夜门口的委托人', g: GAL[0] }, { id: 'g2', turn: 1, cap: '桌上的旧皮箱', g: GAL[1] },
    { id: 'g3', turn: 2, cap: '窗外的雾港灯塔', g: GAL[2] }, { id: 'g4', turn: 3, cap: '皮箱锁扣特写', g: GAL[3] },
    { id: 'g5', turn: 3, cap: '侦探社内景', g: GAL[0] }, { id: 'g6', turn: 5, cap: '潮钟鸣响的码头', g: GAL[2] },
  ];
  SHOTS.forEach((x, i) => x.n = i);
  const TRACE = [
    { round: 1, steps: [
      { k: '思考', c: '#9a6bd6', t: '分析委托人的情绪', ms: 820, body: '用户想追查三年前的失踪。先接住对方的情绪,再抛出皮箱这条线索。' },
      { k: '工具', c: '#e8a33d', t: 'read_worldbook(雾港地理志)', ms: 140, body: '→ 24 条,命中 [雾港][老街][潮钟]' },
      { k: '工具', c: '#e8a33d', t: 'update_variables', ms: 35, body: '好感度 +5\n时间 = 雨夜 21:40' },
      { k: '输出', c: '#4caf7d', t: '生成正文 412 字', ms: 5200, body: '“她迟疑了一下,还是走了进来……”' } ] },
    { round: 2, steps: [
      { k: '思考', c: '#9a6bd6', t: '决定是否展示皮箱内容', ms: 640, body: '保持悬念,只描写声响。' },
      { k: '子代理', c: '#4f8fd6', t: '记录员 · 结算变量', ms: 1900, body: '金币 10 → 10\n地点 = 雾港侦探社' },
      { k: '输出', c: '#4caf7d', t: '生成正文 286 字', ms: 3800, body: '“皮箱的锁扣轻轻响了一声。”' } ] },
  ];
  function viewer(ctx, list, idx) {
    let i = idx; const SHOTS = list;
    ctx.modal({ title: '画廊', size: 'md', body: el => {
      const draw = () => {
        el.textContent = '';
        const s = SHOTS[i];
        el.append($('div', 'dv-viewer', null, $('img', 'pic', { src: svgPic(s.n), alt: s.cap, style: { objectFit: 'cover' } }), $('div', null, null, `第 ${s.turn} 轮 · ${s.cap}`),
          $('div', 'nav', null, $('button', null, { 'aria-label': '上一张', disabled: i <= 0, onclick: () => { i--; draw(); } }, '‹'), $('span', null, null, `${i + 1} / ${SHOTS.length}`), $('button', null, { 'aria-label': '下一张', disabled: i >= SHOTS.length - 1, onclick: () => { i++; draw(); } }, '›'))));
      };
      draw();
      el.tabIndex = 0; el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' && i > 0) { i--; draw(); } if (e.key === 'ArrowRight' && i < SHOTS.length - 1) { i++; draw(); } });
    } });
  }
  function renderTrace(body, ctx, st, B, rr) {
    const open = st.tr = st.tr || { all: false, o: {} };
    if (B) {
      const w = $('div', 'dv-trace');
      w.append($('div', null, { style: { display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' } },
        $('button', 'dsh-tavern-step-fold-toggle', { onclick: () => { open.all = !open.all; rr(); } }, open.all ? '收起所有工作步骤' : '展开所有被收起的工作步骤')));
      TRACE.forEach(r => {
        const folded = !open.all && !open.o['r' + r.round];
        w.append($('div', 'dsh-tavern-step-fold', null, $('b', null, null, '第 ' + r.round + ' 轮 · ' + r.steps.length + ' 步'), ' ',
          $('button', 'dsh-tavern-step-fold-toggle', { onclick: () => { open.o['r' + r.round] = !open.o['r' + r.round]; rr(); } }, folded ? '查看步骤' : '收起步骤')));
        if (!folded) r.steps.forEach(s => w.append($('details', 'dv-step', null, $('summary', null, null, $('b', null, { style: { color: s.c } }, s.k), $('span', null, null, s.t), $('span', null, { style: { marginLeft: 'auto', opacity: .6 } }, s.ms + ' ms')), $('pre', null, null, s.body))));
      });
      body.append(w); return;
    }
    const w = $('div', 'dv-wrap');
    w.append($('div', null, { style: { display: 'flex', gap: '8px' } }, $('button', 'dv-chip' + (open.all ? ' on' : ''), { onclick: () => { open.all = !open.all; rr(); } }, open.all ? '全部收起' : '全部展开')));
    TRACE.forEach(r => {
      w.append($('div', 'dv-turnh', null, '第 ' + r.round + ' 轮 · ' + r.steps.length + ' 步 · ' + (r.steps.reduce((a, s) => a + s.ms, 0) / 1000).toFixed(1) + 's'));
      w.append($('div', 'dv-tl', null, r.steps.map(s => $('details', 'it', { style: { '--c': s.c }, open: open.all || undefined }, $('summary', null, null, $('span', 'k', null, s.k), $('span', null, null, s.t), $('span', 'ms', null, s.ms + 'ms')), $('pre', null, null, s.body)))));
    });
    body.append(w);
  }
  function renderCtx(body, ctx, st, B, rr) {
    const c = st.cx = st.cx || { q: '', f: 'all', scope: 'fg', mode: 'bar' };
    const all = ctxSections(ctx), used = all.reduce((a, s) => a + s.tk, 0), WIN = 200000;
    const byCat = Object.keys(CAT).map(k => ({ k, n: CAT[k][0], col: CAT[k][1], tk: all.filter(s => s.cat === k).reduce((a, s) => a + s.tk, 0), cnt: all.filter(s => s.cat === k).length })).filter(x => x.tk);
    const vis = all.filter(s => (c.f === 'all' || s.cat === c.f) && (!c.q || (s.t + s.text + s.src).toLowerCase().includes(c.q.toLowerCase())));
    const pct = (used / WIN * 100).toFixed(1) + '%';
    const copyJson = () => { try { navigator.clipboard.writeText(JSON.stringify(all.map(s => ({ role: s.t, content: s.text })), null, 2)); } catch (e) {} ctx.toast('已复制'); };
    const search = (cls) => { const i = $('input', null, { type: 'search', 'aria-label': '搜索完整上下文', placeholder: B ? '搜索提示词、来源（如世界书/预设/插件）、消息或工具…' : '搜索上下文', value: c.q }); i.addEventListener('input', () => { c.q = i.value; const pos = i.selectionStart; rr(); const n = body.querySelector('input[type=search]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }); return i; };
    if (B) {
      const s = $('section', 'dsh-tavern-full-context');
      s.append($('div', 'dsh-ctx-card', null,
        $('div', 'dsh-ctx-card-top', null, $('div', 'dsh-ctx-card-title-row', null, $('span', 'dsh-ctx-card-title', null, '上下文窗口'), $('span', 'dsh-ctx-model-pill', null, '模型 A (示例)')),
          $('div', 'dsh-ctx-scope-switch', { role: 'group', 'aria-label': '作用域切换' }, [['fg', '前台'], ['bg', '后台']].map(([k, n]) => $('button', 'dsh-ctx-scope-btn' + (c.scope === k ? ' is-active' : ''), { onclick: () => { c.scope = k; rr(); } }, n)))),
        $('div', 'dsh-ctx-kpi-grid', null,
          $('div', 'dsh-ctx-kpi', null, $('div', 'dsh-ctx-kpi-label', null, $('span', null, null, '已用上下文'), $('span', 'dsh-ctx-measure-tag', null, '估算')),
            $('div', 'dsh-ctx-kpi-main', null, $('strong', 'dsh-ctx-kpi-value', null, fmtT(used)), $('span', 'dsh-ctx-kpi-cap', null, ' / 200k token')), $('div', 'dsh-ctx-kpi-sub', null, `已用 ${pct} · 剩余 ${fmtT(WIN - used)}`)),
          $('div', 'dsh-ctx-kpi', null, $('div', 'dsh-ctx-kpi-label', null, $('span', null, null, '缓存命中率')),
            $('div', 'dsh-ctx-kpi-main', null, $('strong', 'dsh-ctx-kpi-value', null, '82%')), $('div', 'dsh-ctx-kpi-sub', null, '读取 8.1k · 写入 1.8k'))),
        $('div', 'dsh-ctx-viz-bar', { 'aria-label': '内容分布' }, byCat.map(x => $('i', null, { style: { flex: x.tk, background: x.col }, title: x.n + ' ' + fmtT(x.tk) }))),
        $('div', 'dsh-ctx-legend', { role: 'group', 'aria-label': '语境桶图例' }, byCat.map(x => $('button', 'dsh-ctx-legend-item' + (c.f === x.k ? ' is-active' : ''), { onclick: () => { c.f = c.f === x.k ? 'all' : x.k; rr(); } },
          $('span', 'dsh-ctx-dot', { style: { background: x.col } }), $('span', 'dsh-ctx-legend-name', null, x.n), $('span', 'dsh-ctx-legend-val', null, fmtT(x.tk)))))));
      s.append($('div', 'dsh-context-meta', null, $('span', 'dsh-context-badge', null, '第 2 轮 · 步骤 1'), $('span', 'dsh-context-badge', null, '普通前台'), $('span', null, null, '模型 A (示例)'), $('time', null, null, '2026/12/24 21:40')));
      s.append($('div', 'dsh-context-toolbar', null, search(), $('button', null, { onclick: copyJson }, '复制 JSON'), $('button', null, { onclick: () => ctx.stub('下载 JSON') }, '下载 JSON')));
      s.append($('div', 'dsh-context-source-filters', { role: 'group', 'aria-label': '按来源筛选' }, $('button', 'dsh-context-filter-chip' + (c.f === 'all' ? ' is-active' : ''), { onclick: () => { c.f = 'all'; rr(); } }, `全部 (${all.length})`),
        byCat.map(x => $('button', 'dsh-context-filter-chip is-src-' + x.k + (c.f === x.k ? ' is-active' : ''), { onclick: () => { c.f = c.f === x.k ? 'all' : x.k; rr(); } }, `${x.n} (${x.cnt})`))));
      const list = $('div', 'dsh-context-list');
      vis.forEach((x, i) => list.append($('details', 'dsh-context-section', { open: (!!c.q && i < 20) || undefined }, $('summary', 'dsh-context-section-summary', null,
        $('span', 'dsh-context-section-head', null, $('span', 'dsh-context-chevron', null, '›'), $('span', 'dsh-context-section-title', null, x.t)),
        $('span', 'dsh-context-section-meta', null, $('span', 'dsh-context-source-tags', null, $('span', 'dsh-context-source-pill is-src-' + x.cat, null, x.src)), $('span', 'dsh-context-count', null, `${x.text.length.toLocaleString()} 字符 · 约 ${x.tk.toLocaleString()} tokens`))),
        $('div', 'dsh-context-part', null, $('pre', null, null, x.text)))));
      if (!vis.length) list.append($('p', 'dsh-context-empty', null, '没有匹配的内容'));
      s.append(list, $('p', 'dsh-context-footnote', null, '发送时的上下文快照 · 供应商协议转换前 · 前缀标记来自本地请求对比'));
      body.append(s); return;
    }
    const w = $('div', 'dv-wrap');
    w.append($('div', 'dv-card', null, $('div', 'dv-kpi', null, $('b', null, null, fmtT(used)), $('span', null, null, `/ 200k · ${pct}`), $('span', null, { style: { marginLeft: 'auto' } }, '缓存 82%')),
      $('div', 'dv-bar', null, byCat.map(x => $('i', null, { style: { flex: x.tk, background: x.col } }))),
      $('div', 'dv-legend', null, byCat.map(x => $('button', c.f === x.k ? 'on' : '', { onclick: () => { c.f = c.f === x.k ? 'all' : x.k; rr(); } }, $('span', 'dv-dot', { style: { background: x.col } }), x.n + ' ' + fmtT(x.tk))))));
    w.append($('div', 'dv-search', null, search(), $('button', 'dv-icon', { 'aria-label': '复制 JSON', onclick: copyJson }, '复制'), $('button', 'dv-icon', { 'aria-label': '下载 JSON', onclick: () => ctx.stub('下载 JSON') }, '下载')));
    const max = Math.max(...all.map(s => s.tk));
    vis.forEach(x => w.append($('details', 'dv-sec', null, $('summary', null, null, $('div', 'r1', null, $('b', null, null, x.t), $('span', 'tok', null, '约 ' + x.tk.toLocaleString() + ' tk')),
      $('div', 'meter', null, $('i', null, { style: { width: Math.max(3, x.tk / max * 100) + '%', background: CAT[x.cat][1] } }))), $('pre', null, null, x.text))));
    if (!vis.length) w.append($('div', 'dc-empty', null, '没有匹配的内容', $('button', 'dv-chip', { onclick: () => { c.q = ''; c.f = 'all'; rr(); } }, '清除筛选')));
    body.append(w);
  }
  function renderGal(body, ctx, st, B, rr) {
    const g = st.gl = st.gl || { pick: false, sel: {}, del: {} };
    const shots = SHOTS.filter(s => !g.del[s.id]);
    const rm = async list => { if (await ctx.confirm(list.length > 1 ? `删除选中的 ${list.length} 张图片？只移除图片，不影响正文与存档。` : '删除这张图片？只移除图片，不影响正文与存档。')) { list.forEach(s => g.del[s.id] = 1); g.sel = {}; g.pick = false; rr(); } };
    const turns = [...new Set(shots.map(s => s.turn))];
    const open = s => viewer(ctx, shots, shots.indexOf(s));
    const tgl = s => { g.sel[s.id] ? delete g.sel[s.id] : g.sel[s.id] = 1; rr(); };
    const chosen = shots.filter(s => g.sel[s.id]);
    if (B) {
      const s = $('section', 'dsh-tavern-full-context dsh-tavern-gallery' + (g.pick ? ' is-picking' : ''));
      s.append($('header', 'dsh-context-header', null, $('div', null, null, $('h3', null, null, '画廊'), $('p', null, null, `本局共 ${shots.length} 张，按轮次排列`)),
        $('div', 'dsh-tavern-gallery-tools', null, $('button', 'dsh-gallery-icon', { title: '刷新', 'aria-label': '刷新', onclick: () => ctx.toast('已刷新') }, '↻'), shots.length && !g.pick ? $('button', null, { onclick: () => { g.pick = true; rr(); } }, '批量删除') : null)));
      if (g.pick) s.append($('div', 'dsh-context-toolbar', null, $('button', null, { onclick: () => { g.sel = chosen.length === shots.length ? {} : Object.fromEntries(shots.map(x => [x.id, 1])); rr(); } }, chosen.length === shots.length ? '取消全选' : '全选'),
        $('button', 'danger', { disabled: !chosen.length, onclick: () => rm(chosen) }, `删除选中的 ${chosen.length} 张`), $('button', null, { onclick: () => { g.pick = false; g.sel = {}; rr(); } }, '完成')));
      if (!shots.length) s.append($('p', 'dsh-context-empty', null, '这一局还没有插图。'));
      turns.forEach(t => { const row = shots.filter(x => x.turn === t);
        s.append($('section', 'dsh-tavern-gallery-turn', null, $('h4', null, null, '第 ' + t + ' 轮'), $('div', 'dsh-tavern-gallery-row' + (row.length < 3 ? ' is-compact' : ''), null, row.map(x =>
          $('article', 'dsh-tavern-gallery-shot' + (g.sel[x.id] ? ' is-picked' : ''), null,
            $('button', 'dsh-tavern-image-preview', { 'aria-label': '放大插图', onclick: () => g.pick ? tgl(x) : open(x) }, $('img', null, { src: svgPic(x.n), alt: x.cap })),
            g.pick ? $('label', 'dsh-tavern-gallery-pick', null, $('input', null, { type: 'checkbox', checked: !!g.sel[x.id], onchange: () => tgl(x) }))
              : $('footer', 'dsh-tavern-gallery-actions', null, $('span', null, { title: x.cap }, x.cap), $('button', 'dsh-tavern-gallery-delete', { title: '删除这张图片', 'aria-label': '删除这张图片', onclick: () => rm([x]) }, '🗑')))))));
      });
      body.append(s); return;
    }
    const w = $('div', 'dv-wrap');
    w.append($('div', null, { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, $('b', null, { style: { flex: 1 } }, `${shots.length} 张`),
      shots.length ? $('button', 'dv-chip' + (g.pick ? ' on' : ''), { onclick: () => { g.pick = !g.pick; g.sel = {}; rr(); } }, g.pick ? '完成' : '选择') : null));
    if (!shots.length) w.append($('div', 'dc-empty', null, '这一局还没有插图'));
    turns.forEach(t => { w.append($('div', 'dv-turnh', null, '第 ' + t + ' 轮'));
      w.append($('div', 'dv-grid', null, shots.filter(x => x.turn === t).map(x => $('button', 'dv-shot' + (g.sel[x.id] ? ' picked' : ''), { 'aria-label': x.cap, style: { backgroundImage: `url("${svgPic(x.n)}")`, backgroundSize: 'cover' }, onclick: () => g.pick ? tgl(x) : open(x) },
        g.pick ? $('span', 'ck', null, g.sel[x.id] ? '✓' : '') : null, $('span', 'cap', null, x.cap))))); });
    if (g.pick) w.append($('div', 'dv-selbar', null, $('span', null, { style: { flex: 1, paddingLeft: '8px' } }, `已选 ${chosen.length}`), $('button', 'dv-icon', { onclick: () => { g.sel = chosen.length === shots.length ? {} : Object.fromEntries(shots.map(x => [x.id, 1])); rr(); } }, '全选'), $('button', 'dv-icon', { disabled: !chosen.length, onclick: () => rm(chosen) }, '删除')));
    body.append(w);
  }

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
        $('span', 'dc-sp'), $('button', 'dcc-btn dc-stg', { title: '进入舞台模式（F12 切换，Esc 打开菜单）', 'data-stage-enter': '1', onclick: () => enterStage(ctx, st) }, '舞台'), $('span', 'dc-sub', { style: { position: 'relative' } }, $('button', null, { title: '更多', onclick: () => { st.hm = !st.hm; rr(); } }, ico('more')),
          st.hm ? $('div', 'dc-menu', { style: { left: 'auto', right: 0 } }, [['存档', () => ctx.stub('导出存档')], ['日志（用于排查错误）', () => ctx.stub('导出日志')], ['故事正文', () => ctx.stub('导出故事正文')], ['SillyTavern 聊天记录（.jsonl）', () => ctx.stub('导出 SillyTavern 记录')]].map(([l, f]) => $('button', null, { onclick: () => { st.hm = false; f(); rr(); } }, l))) : null));
      el.append(hb);
    } else el.append($('div', 'dc-head', null,
      $('span', 'dc-title', null, st.noSession ? '未选择对局' : sess.name), st.noSession ? null : $('span', 'dc-sep dc-hide-m', null, '/'),
      st.noSession ? null : subWrap, $('span', 'dc-sp'),
      st.noSession ? null : $('button', 'dcc-btn dc-hide-m', { title: '全屏', onclick: () => ctx.stub('全屏聊天') }, '⛶'),
      $('button', 'dcc-btn', { title: '进入舞台模式（F12 切换，Esc 打开菜单）', 'data-stage-enter': '1', onclick: () => enterStage(ctx, st) }, '舞台'),
      $('button', 'dcc-btn accent', { onclick: () => ctx.openTab('status') }, '酒馆状态'),
      $('button', 'dcc-btn demo-export', { onclick: () => ctx.stub('导出对话') }, '导出')));

    if (st.noSession) {
      el.append($('div', 'dc-body', null, $('div', 'dc-empty', null, $('div', null, { style: { fontSize: '40px' } }, '🍺'),
        $('b', null, null, '还没有进行中的游玩'),
        $('button', 'dcc-btn accent', { onclick: () => { st.noSession = false; rr(); } }, '＋ 选择人物卡 · 新开游玩'))));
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

    if (st.view === 'trace') renderTrace(body, ctx, st, B, rr);
    else if (st.view === 'ctx') renderCtx(body, ctx, st, B, rr);
    else if (st.view === 'gal') renderGal(body, ctx, st, B, rr);
    else renderChat(body);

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
      const nv = Object.keys(ctx.data.variables || {}).length, rt = '变量已更新 · ' + nv + ' 项（点击查看详情）';
      const receipt = ibtn('sliders', rt, () => receiptDialog(floorNo(idx), nv));
      const menuItems = last ? [['编辑正文', () => { m.editing = true; }], ['回退本轮', () => rollback(Math.max(0, idx - 1))]] : [['编辑正文', () => { m.editing = true; }], ['回退到这一轮', () => rollback(idx)]];
      return $('div', null, null, $('div', 'dcb-floor', { style: { padding: 0 } }, $('b', null, { style: { fontWeight: 500 } }, '第 ' + floorNo(idx) + ' 楼'), idx === 0 ? $('span', 'dcb-pill', null, '开场') : null),
        $('div', 'dcb-msg', { style: { paddingLeft: 0, marginTop: '10px' } }, prose, m.editing ? null : $('div', 'dcb-icons', null,
          ibtn('copy', '复制', () => copy(m.text)), last ? ibtn('edit', '编辑正文', () => { m.editing = true; rr(); }) : null, ibtn('eye', '查看提示词', () => ctx.stub('查看提示词')),
          receipt, last ? ibtn('regen', '重新生成这一轮正文', () => stream()) : null,
          ibtn('more', '更多', () => { st.pop = st.pop === 'm' + idx ? null : 'm' + idx; rr(); }), ibtn('share', '从这一轮分叉', () => ctx.stub('从这一轮分叉'))),
        st.pop === 'm' + idx ? $('div', 'dc-menu', { style: { position: 'relative', top: 0 } }, menuItems.map(([l, f]) => $('button', null, { onclick: () => { st.pop = null; f(); rr(); } }, l))) : null));
    }
    function receiptDialog(n, nv) {
      const vars = ctx.data.variables || {};
      ctx.modal({ title: '变量变化', size: 'sm', body: el => el.append($('div', null, { style: { fontSize: '12px', opacity: .7, marginBottom: '8px' } }, '第 ' + n + ' 轮 · ' + nv + ' 项'),
        $('table', null, { style: { width: '100%', borderCollapse: 'collapse' } }, Object.entries(vars).map(([k, v]) => $('tr', null, null, $('td', null, { style: { padding: '5px 8px 5px 0', opacity: .7 } }, k), $('td', null, null, String(v)))))) });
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
          st.script < SCRIPT.length - 1 ? $('button', 'dcc-btn', { onclick: () => { st.script++; rr(); } }, '点击继续 ▸') : null));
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
        if (!B) col.append($('div', 'dc-receipt', null, $('button', null, { onclick: () => { st.open.rc = !open; rr(); } }, $('span', 'dc-dot'), '变量已更新 · ' + Object.keys(vars).length + ' 项', open ? ' ▴' : ' ▾'),
          open ? $('table', null, null, Object.entries(vars).map(([k, v]) => $('tr', null, null, $('td', null, null, k), $('td', null, null, String(v))))) : null));
        const bar = B ? null : $('div', 'dc-actbar', null, $('button', null, { onclick: () => { st.cand = true; ctx.toast('候选项已重新生成'); rr(); } }, '重新生成候选项'), $('button', null, { onclick: () => stream() }, '重新生成正文'),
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
    const sel = (opts, key, cls) => $('select', cls || null, { 'aria-label': key, onchange: e => { st[key] = e.target.value; } }, opts.map(o => $('option', null, { selected: st[key] === o }, o)));
    if (!st.perm) st.perm = '完全权限';
    if (!B && ctx.isAfter() && innerWidth < 768) ta.placeholder = '发消息…';
    if (B) {
      const pop = (key, items) => st.pop === key ? $('div', 'dcb-pop', null, items.map(([l, f]) => $('button', null, { onclick: () => { st.pop = null; f && f(); rr(); } }, l))) : null;
      const pillsRow = st.view === 'chat' && !st.stream ? $('div', 'dcb-pills', null,
        $('button', null, { onclick: () => { st.cand = true; ctx.toast('候选项已生成'); rr(); } }, ico('list', 14), '生成候选项'),
        $('button', null, { onclick: () => stream() }, ico('regen', 14), '重新生成正文'),
        $('span', 'dcb-pw', null, $('button', null, { onclick: () => { st.pop = st.pop === 'more' ? null : 'more'; rr(); } }, '更多', ico('chev', 12)),
        pop('more', [['编辑正文', () => ctx.stub('编辑正文')], ['回退本轮', () => rollback(Math.max(0, st.msgs.length - 2))], ['遇到问题？交给调试 Agent', () => ctx.stub('调试 Agent')], ['压缩上下文', () => ctx.stub('压缩上下文')]]))) : null;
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
    el.append($('div', 'dcc-foot', null, $('div', 'dc-comp', null, ta, $('div', 'dc-tools', null,
      $('button', 'dc-plus', { title: '更多', onclick: () => { if (ctx.isAfter() && innerWidth < 768) { st.pop = st.pop === 'plus' ? null : 'plus'; rr(); } else ctx.stub('＋ 菜单'); } }, '＋'), $('button', 'dc-inl', { title: '附件', onclick: () => ctx.stub('添加附件') }, '📎'),
      sel(['完全权限', '询问后执行', '只读'], 'perm', 'dc-inl'), $('span', 'dc-sp'),
      sel([...new Set((ctx.data.cards || []).map(c => c.name))], 'card', 'dc-inl'),
      send), st.pop === 'plus' ? $('div', 'dc-pop', null,
        $('label', null, null, '权限', sel(['完全权限', '询问后执行', '只读'], 'perm')),
        $('label', null, null, '人物卡', sel([...new Set((ctx.data.cards || []).map(c => c.name))], 'card')),
        $('button', null, { onclick: () => { st.pop = null; ctx.stub('添加附件'); rr(); } }, '📎 添加附件')) : null),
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

  // ---- full-screen stage mode overlay (driven by conversation msgs + stage settings) ----
  function stageOn(ctx) { const S = ctx.state.stage; if (!S || !S.sw || !S.sw.stage) return true; const o = S.sw.stage; return o.c ? o.c === 'on' : !!o.g; }
  function enterStage(ctx, st) {
    if (document.querySelector('.stg-ov')) return;
    if (!stageOn(ctx)) return ctx.toast('舞台未开启：请先到「舞台设置」打开舞台开关');
    const S = ctx.state.stage || {};
    const lines = (st.msgs || []).filter(m => m.role !== 'user' || true).map(m => ({ who: m.role === 'user' ? '你' : (S.cast && S.cast[0] && S.cast[0].name) || '旁白', text: String(m.text || m.content || '').replace(/\s+/g, ' ').trim() })).filter(l => l.text);
    if (!lines.length) lines.push({ who: '旁白', text: '（暂无对话）' });
    let i = lines.length - 1, shown = 0, timer = null, auto = false, hidden = false, panel = null, ct = null;
    const scale = (S.textScale || 100) / 100, spd = S.textSpeed == null ? 30 : S.textSpeed;
    const ov = $('div', 'stg-ov' + (S.theme && S.theme !== 'classic' ? ' cls-' + S.theme : ''), { tabindex: '-1' });
    const keys = [['A', '自动'], ['按住 Ctrl', '跳过'], ['H', '隐藏'], ['L', '履历'], ['V', '重播配音'], ['Esc', '菜单'], ['G', '重新生成'], ['F12', '回聊天']];
    const kb = $('div', 'stg-keys', null, keys.map(([k, t]) => $('span', null, null, $('kbd', null, null, k), t)));
    const who = $('div', 'stg-who'), txt = $('div', 'stg-txt', { style: { fontSize: (16 * scale) + 'px' } }), more = $('span', 'stg-more', null, '▾');
    const pg = $('div', 'stg-pg');
    const ib = (ic, t, f) => $('button', null, { title: t, 'aria-label': t, onclick: e => { e.stopPropagation(); f(); } }, ic);
    const autoB = ib('▶', '自动播放 (A)', () => toggleAuto());
    const box = $('div', 'stg-box', null, who, $('div', null, null, txt), pg,
      $('div', 'stg-ic', null, autoB, ib('⏭', '跳过 (Ctrl)', () => { i = lines.length - 1; show(); }), ib('◌', '隐藏 (H)', () => hide()), ib('‹', '上一句', () => go(-1)), ib('☰', '履历 (L)', () => history()), ib('≡', '菜单 (Esc)', () => menu())));
    const fig = $('div', 'stg-fig', null, $('em', null, { style: { fontStyle: 'normal' } }, ''), $('i', 'fh'), $('i', 'fb'), $('i', 'fl'));
    ov.append(fig, kb, box);
    function show() {
      clearInterval(timer); const l = lines[i]; shown = 0; who.textContent = l.who; who.style.display = l.who ? '' : 'none'; fig.firstChild.textContent = l.who; pg.textContent = (i + 1) + ' / ' + lines.length;
      txt.textContent = ''; more.style.display = 'none';
      const step = spd >= 100 ? l.text.length : Math.max(1, Math.round(spd / 15));
      timer = setInterval(() => { shown = Math.min(l.text.length, shown + step); txt.textContent = l.text.slice(0, shown); if (shown >= l.text.length) { clearInterval(timer); txt.append(more); more.style.display = ''; arm(); } }, 33);
    }
    function arm() { clearTimeout(ct); if (auto && i < lines.length - 1) ct = setTimeout(() => go(1), (S.autoWait || 1.5) * 1000); }
    function go(d) { if (d > 0 && shown < lines[i].text.length) { clearInterval(timer); shown = lines[i].text.length; txt.textContent = lines[i].text; txt.append(more); more.style.display = ''; arm(); return; } const n = i + d; if (n < 0) return; if (n >= lines.length) return ctx.toast('已是最后一句'); i = n; show(); }
    function toggleAuto() { auto = !auto; autoB.classList.toggle('on', auto); ctx.toast(auto ? '自动播放：开' : '自动播放：关'); arm(); }
    function hide() { hidden = !hidden; box.style.display = kb.style.display = hidden ? 'none' : ''; if (hidden) ctx.toast('已隐藏界面，点击或按 H 恢复'); }
    function close() { clearInterval(timer); clearTimeout(ct); document.removeEventListener('keydown', onKey, true); ov.remove(); }
    function closePanel() { if (panel) { panel.remove(); panel = null; } }
    function openPanel(card) { closePanel(); panel = $('div', 'stg-panel', { onclick: e => { if (e.target === panel) closePanel(); } }, card); ov.append(panel); }
    function history() {
      // faithful to stage backlog-view.cjs: 第 N 轮 dividers (· 本轮 for the current one), player input rows, story rows; click a current-turn row to jump back.
      const turns = []; let cur = null;
      lines.forEach((l, k) => { if (l.who === '你' || !cur) { cur = { n: turns.length + 1, rows: [] }; turns.push(cur); } cur.rows.push({ l, k }); });
      const list = $('div', 'rb-list', { tabindex: 0, 'aria-label': '已读内容' }, turns.map((t, ti) => $('div', null, null,
        $('div', 'rb-div', null, '第 ' + t.n + ' 轮' + (ti === turns.length - 1 ? ' · 本轮' : '')),
        t.rows.map(({ l, k }) => $('div', 'rb-row' + (k === i ? ' here' : '') + (ti === turns.length - 1 ? ' cur' : ''), { title: ti === turns.length - 1 ? (k === i ? '当前这一页（点击回到舞台）' : '回到这一页') : null, onclick: () => { if (ti === turns.length - 1) { i = k; closePanel(); show(); } } },
          l.who === '你' ? $('span', 'rb-pl', null, l.text.slice(0, 160)) : [$('b', null, null, l.who), $('span', null, null, l.text.slice(0, 160))])))));
      const tip = $('span', 'rb-help', { title: '履历操作说明', 'aria-label': '履历操作说明', tabindex: 0 }, '?', $('span', 'rb-tip', null, $('span', null, null, '点击本轮的句子回到那一页'), $('span', null, null, '滚轮向下到底、右键或 Esc 关闭')));
      openPanel($('div', 'stg-card rb-card', null, $('div', 'rb-head', null, $('h4', null, null, '履历'), tip, $('span', 'dc-sp'), $('button', 'rb-x', { title: '关闭履历', 'aria-label': '关闭履历', onclick: closePanel }, '×')), lines.length ? list : $('p', null, null, '还没有可以回看的内容')));
    }
    function menu() { if (panel) return closePanel(); const mb = (t, f) => $('button', 'm', { onclick: f }, t); openPanel($('div', 'stg-card', null, $('h4', null, null, '舞台菜单'), mb('继续', closePanel), mb('回聊天', () => { closePanel(); close(); }), mb('舞台设置', () => { closePanel(); close(); ctx.openTab('stage'); }), mb('履历', history))); }
    function regen() { const l = lines[i]; if (l.who === '你') return ctx.toast('只能重新生成角色台词'); const alts = ['（她轻轻点了点头，眼神里带着一丝笑意。）', '「好的，那就这样决定了。」', '雨声渐渐小了，空气里是潮湿而安静的气息。']; l.text = alts[(i + 1) % alts.length]; ctx.toast('已重新生成（演示文本）'); show(); }
    function onKey(e) {
      if (e.key === 'F12') { e.preventDefault(); e.stopPropagation(); return close(); }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return menu(); }
      if (panel) return;
      const k = e.key.toLowerCase(); let used = true;
      if (k === 'a') toggleAuto(); else if (k === 'h') hide(); else if (k === 'l') history(); else if (k === 'g') regen(); else if (k === 'v') ctx.toast('重播配音：演示无音频');
      else if (k === ' ' || k === 'enter' || k === 'arrowright') go(1); else if (k === 'arrowleft') go(-1); else if (e.key === 'Control') { i = Math.min(lines.length - 1, i + 1); show(); } else used = false;
      if (used) { e.preventDefault(); e.stopPropagation(); }
    }
    document.addEventListener('keydown', onKey, true);
    ov.addEventListener('click', () => { if (hidden) hide(); else go(1); });
    document.body.append(ov); ov.focus(); show();
  }
  DemoTabs.chat = { render };
})();
