# 弹窗区 (modals) 改动说明

脚本加载顺序: `areas/skins-data.js` -> `areas/modals.js` -> `areas/settings.js`(settings 依赖 modals 导出的 DemoKit)。
注册弹窗 id: card-picker, opening-setup, history-manager, global-settings(可传 arg=分区 id), update-check, error-center。

## card-picker 选卡弹窗
- before: 还原 `dsh-tavern-card-picker` 瀑布流封面墙(标签带在封面顶部)、导入存档 ▾、搜索、筛选/排序按钮(弹出菜单)、每卡 ⋯。
- after: 搜索 + 标签 chip 一行直接可见(不再藏在筛选菜单里) — 少一步点击;排序改成分段按钮(最近/名字/新导入);手机 2 列大封面,⋯ 触控区 44px;底部固定「导入 / 存档管理」— 拇指可达。
- 未实现/假的: 导入文件/网址/存档、拖入文件只弹 stub;卡片「修改」是 stub;封面是渐变色不是图片。

## opening-setup 开局准备
- before: 放弃开局 + 卡名·游戏准备、‹ 1/N › 开场白切换、开场白预览框、玩家称呼 + 人设 + 开始游玩;星舰卡带 v2 开局表单(称呼/航线卡片/点数滑块/开关)。
- after: 封面头图 + 气泡式开场白 + 圆点翻页(44px 箭头);称呼与人设做成一行 chip,开始游玩固定在底部大按钮 — 主操作永远可见,不用滚。
- 未实现: 没有真实开场白渲染(只文本);「开始游玩」只在 ctx.data.sessions 新建一条并设置 ctx.state.sessionId/cardId,触发 `demo-session-selected` 事件。

## history-manager 存档管理
- before: 按卡分组可折叠、全选、搜索、卡片/状态下拉筛选、行内 ⋯(打开/重命名/收藏/归档/恢复/彻底删除)、底部批量条。
- after: 状态筛选改成分段按钮;整行可点选(勾选框 28px),行高 64px+,⋯ 手机变底部动作面板;批量条固定在底部。
- 真的: 搜索/筛选/选择/重命名/收藏/归档/复制/删除都在内存里生效。未实现: 无。

## global-settings 全局设置
分区(取自 settings.section 注册 + 源码): 外观(颜色模式/皮肤/壁纸/字体/自定义 CSS)、DSH Tavern(默认模型、模型方案、开局默认、候选项、显示与交互含顶栏设置拖动排序、防截断、高级含上下文压缩/存档格式/提示词模板入口、关于)、配图、语音后端、本地模型、酒馆插件(安装/ZIP/更新/删除)、内置插件(5 个模组各自配置页,字段取自各 mod.json settingsSchema)、手机访问、酒馆启动器、提示词模板调试、通用(语言/安全区/动画)、关于。
- 皮肤: Terracotta + Flexoki/Nord/Everforest + 15 套 Bloom(取自 tavern-themes.json 真实 token) + Paper + 壁纸 + 导入 .css;点选立即改 CSS 变量,明暗自动取对应变体。
- before: 左侧导航 + 右侧内容,卡片行 = 名称+「?」 / 控件。
- after: 手机上先出分区列表(52px 行)再进详情页,带返回;导航顶部加搜索;行高 56px,开关/输入手机放大;「?」点开才显示说明。
- 未实现/假的: 所有模型下拉是示意选项;配图/语音/本地模型/手机访问/启动器的后端调用都是 stub;语言切换只弹提示;设置值只存在内存;搜索设置目前只过滤分区名。
- 顶栏设置: 拖动排序(桌面 HTML5 拖拽) + 上移/下移按钮(手机)均可用。

## update-check / error-center
- update-check: 检查中 -> 发现 v1.5.0 -> 下载 -> 安装 -> 重启,均为假进度;离线更新/重启是 stub。
- error-center: 还原 `dsh-tavern-error-center` 的最新错误卡(来源/重复次数/详情折叠);复制是 stub。
