# DSH Tavern 设计规范

本文记录界面的视觉与交互约定，内容来自现有实现（`tavern-plugin/lib/client-assets/tavern.css`、`theme.css`、`website/style.css`），写新界面和改旧界面时以它为准。产品层面的取舍见 [产品设计原则](docs/product-design.md)。可直接查看效果的组件清单见 [docs/design/components.html](docs/design/components.html)。

# DSH Tavern 设计规范（补充篇）

仓库里已有两份规范，本文不重复它们，只补它们没有写的部分：

| 文档 | 管什么 |
| --- | --- |
| [`.stitch/DESIGN.md`](.stitch/DESIGN.md) | 视觉语言：颜色（暖纸 Paper 与暗夜 Dark 两套语义色）、字体、字号、间距、圆角、动效、核心组件的结构 |
| [`docs/specs/ui-architecture.md`](docs/specs/ui-architecture.md) | 架构：`--dsh-ui-*` 令牌、`@layer` 分层、`--dsh-z-*` 层级、三档断点、原语与弹层协议、防退化基线 |
| 本文 | 手机优先与各种屏幕、文字与背景的对比度配对、流畅度目标、对现有界面的审查结果、组件清单与命名 |

**数值冲突时以上面两份为准。** 本文只引用它们的令牌名，不另立一套。组件样例见 [docs/design/components.html](docs/design/components.html)（样例页为了能单独打开，用 `--fork-*` 旧名加回退值，真实应用里这些旧名已桥接到 `--dsh-ui-*`）。产品层面的取舍见 [产品设计原则](docs/product-design.md)。

> **待确认**：`.stitch/DESIGN.md` 的定位是桌面端应用，写的是三栏桌面布局。lee 估计用户里手机占约七成，本文因此按“手机优先、桌面完整支持”来写。需要 lee 确认后，再回头让 `.stitch/DESIGN.md` 补上手机布局。

## 1. 原则

1. **冰山**：玩家只看到故事、人物和少量必要选择。内部状态、日志、注入内容默认收起，需要时才展开。
2. **默认值即答案**：每个控件都有开箱可用的默认值。能由程序推导的值不让用户填。
3. **只读语义令牌，不写死色值**：颜色、圆角、字体都用 `--dsh-ui-*`，由皮肤赋值。组件里不写死色值，换皮肤、深浅色、卡片舞台配色才会一起生效。
4. **作用范围要说清**：同一个开关可能影响“这张卡”或“全局”，界面必须用文字加状态标签标出，不让用户猜。
5. **说玩家的话**：文案用玩家能理解的词，不出现内部术语和原始日志。
6. **手机优先，桌面完整支持**：用户中手机端与桌面端约为 7:3（lee 的估计，待有真实数据再校正），所以先按手机设计和验收，再放大到桌面。桌面不是手机界面的拉伸：宽屏要用上多栏、悬停、快捷键和更高的信息密度。设计评审时手机上不好用的方案，不因桌面好用而通过。

## 2. 令牌

### 2.1 命名与分层

新代码只用 `--dsh-ui-*`（视觉与结构）、`--dsh-z-*`（层级）、`--dsh-safe-*`（安全区）、`--dsh-motion-*`（动效）。历史前缀 `--dsh-tavern-*`、`--fork-*`、`--fk-*`、`--ap-*`、`--bgm-*` 正在桥接到 `--dsh-ui-*`，不再新增前缀（`bin/ui-architecture-audit.mjs` 会检查）。读旧代码时的对照：

| 旧名（仍在代码里） | 新名 |
| --- | --- |
| `--fork-ink` / `--fork-ink-2` / `--fork-ink-3` | `--dsh-ui-text` / `--dsh-ui-text-secondary` / `--dsh-ui-text-muted` |
| `--fork-surface` / `--fork-surface-2` / `--fork-raised` | `--dsh-ui-surface` / `--dsh-ui-surface-sunken`、`--dsh-ui-surface-lowest` / `--dsh-ui-surface-raised`（按实际层级选，没有一一对应） |
| `--fork-hairline`、`--ap-border` | `--dsh-ui-border`（强调用 `--dsh-ui-border-strong`） |
| `--fork-hover` | `--dsh-ui-hover` |
| `--fork-accent` / `--fork-accent-soft` | `--dsh-ui-accent` / `--dsh-ui-accent-soft` |
| `--fork-danger`、`--ap-error` | `--dsh-ui-error`（软底 `--dsh-ui-error-soft`） |
| `--fork-warn` | `--dsh-ui-warn` |
| `--dsh-tavern-radius-*`（6/8/12） | `--dsh-ui-radius-*`（6/10/14/18/pill） |
| `--fk-z-*` | `--dsh-z-*` |

卡片舞台可以指定 `light` 或 `dark` 配色，所以组件必须读令牌，不能读固定值。明暗以 `<html data-dsh-color-scheme>` 为唯一来源。

### 2.2 取值（引自 `ui-architecture.md` §3.2 与 `.stitch/DESIGN.md`）

| 类别 | 令牌与值 |
| --- | --- |
| 间距 | `--dsh-ui-space-1…8`：4 / 8 / 12 / 16 / 24 / 32px |
| 圆角 | `--dsh-ui-radius-sm 6 / md 10 / lg 14 / xl 18 / pill 9999` |
| 字号 | `--dsh-ui-fs-xs 12 / sm 13 / md 14 / body 15 / title 18 / headline 22` |
| 字体 | `--dsh-ui-font-sans`（Inter 加系统中文）、`--dsh-ui-font-serif`（霞鹜文楷等，用于标题与正文阅读）、`--dsh-ui-font-mono` |
| 禁用 | `--dsh-ui-disabled-opacity: 0.45`，同时禁用指针事件 |
| 层级 | `--dsh-z-base 0 / sticky 10 / stage 20 / drawer 30 / dropdown 40 / backdrop 50 / modal 60 / toast 70`，引擎域不写大于 100 的裸数字 |
| 动效 | 状态变化 120ms ease-out；面板进入 220ms `cubic-bezier(0.2,0,0,1)`；退出 150ms `cubic-bezier(0.3,0,1,1)` |

界面最小字号 12px，长篇叙事正文 15px。字重用 400、500、600。

### 2.3 颜色用法

颜色值见 `.stitch/DESIGN.md`。用法规则：

- 状态色不能单独表达含义，必须同时有文字或图标。
- 危险操作用 `--dsh-ui-error`，只在悬停或确认时放大，平时保持安静。
- 强调色只用于“当前选中”“主要动作”“链接”，一屏内不要出现多个主要动作。
- 作用范围状态沿用“关（灰空心）/ 仅本卡（绿）/ 全局（蓝）”三态标签，颜色加文字。

### 2.4 间距与尺寸

- 间距取 `--dsh-ui-space-*`。相关元素间距 8，分组之间 16 到 24。
- 点击目标：见第 8.3 节第 6 条。
- 面板内行与行之间用 `1px dashed` 细线分隔，不加阴影。
- 刘海与窗口顶部：铺满窗口的层要避开 `--dsh-safe-top`，底部使用 `--dsh-safe-bottom`。

## 3. 状态

每个可交互控件都要覆盖这些状态：

| 状态 | 规则 |
| --- | --- |
| 默认 | 细描边加透明底（次要按钮），主要按钮用实心强调色 |
| 悬停 | 底色 `--dsh-ui-hover`；主要按钮用强调色悬停态 |
| 按下 | `scale(.97)`，160ms |
| 焦点 | 键盘焦点用 2px 强调色实线，偏移 1px（输入框聚焦为 2px 强调色描边）。不要用 `outline: none` 去掉而不补替代 |
| 禁用 | `opacity: var(--dsh-ui-disabled-opacity)`（0.45）加禁用指针事件；禁用控件不要求对比度，但旁边要有文字说明为什么不能用 |
| 加载 | 用 `fork-spinner` 或 `PanelLoading` 骨架，保持原尺寸，防止布局跳动 |
| 错误 | 左侧 2px 错误色竖线加文字；需要强调时用同色描边胶囊 |
| 空 | 一行说明加一个下一步动作，用次要文字色 |

## 4. 组件规则

组件的标准类名和样例见 [components.html](docs/design/components.html)。

| 组件 | 类 | 规则 |
| --- | --- | --- |
| 主要按钮 | `button.ap-primary` | 宿主 primary 填充，一屏最多一个 |
| 次要按钮 | `.ap-ui button` | 描边胶囊，最小高 30px |
| 软按钮 | `.dsh-tavern-btn` | 强调软底，用于独立面板里的常规动作 |
| 危险按钮 | `.dsh-tavern-btn.danger` | 危险色软底，不放在主要动作旁边的默认位置 |
| 图标按钮 | `button.ap-icon-button` | 必须有 `aria-label` 和 `title`，危险态只在悬停变色 |
| 状态标签 | `.ap-state-tag[data-state]` | `off` 灰色空心、`card` 绿、`global` 蓝，高 24px，带文字 |
| 开关行 | `.ap-switch-row` | 左名称右开关，可带说明，行间虚线 |
| 菜单 | `.ap-popover` + `.ap-menu-item` | 圆角 10px，项高 32px，危险项红字，Esc 与点外部关闭 |
| 提示条 | `.ap-notice` | 图标、文字、可选右侧标签，不用背景色块 |
| 错误条 | `.ap-alert` | 左竖线样式，必须说明影响和下一步 |
| 加载 | `.ap-loading` | 旋转图标加一句话，保留占位高度 |
| 空状态 | `.ap-empty` | 一句话，次要色 |
| 模态 | `LargeModal` | 约 80vw × 80vh，最宽 1200px，Esc 与点击背景关闭，打开时聚焦首个控件，Tab 在内部循环，关闭后焦点回到触发处 |
| 帮助提示 | `.fork-help-tip` | 小问号，点击或悬停展开，不做必读信息 |

## 5. 可访问性

- 文字对比度不低于 4.5:1（大字与图标 3:1），具体做法见第 9 节。
- 所有图标按钮、仅图标的标签都带可读名称。
- 键盘能完成所有操作，弹层里 Tab 不能跑出弹层，Esc 先关最上层。
- 手机竖屏下表单控件字号不小于 16px，触控目标不小于 36px。
- 状态不只靠颜色表达。

## 6. 官网

官网（`website/style.css`）使用独立的暖色纸感风格，不与应用界面共享令牌：底 `#faf9f5`、面板 `#fffdf8`、文字 `#141413`、次要 `#6c6a64`、强调 `#cc785c`、分隔 `#e6dfd8`。标题字距 -3px，主要按钮强调色底白字，悬停加深为 `#a9583e` 并上移 2px，焦点环 2px 强调色。

## 8. 屏幕尺寸与手机适配

> 这 8 个是按常见手机、平板、电脑选定的检查尺寸，不是设备清单。以后发现新的常见尺寸，在表里增减即可。

### 8.1 8 个检查尺寸（CSS 像素，竖屏）

| 编号 | 宽×高 | 代表设备 | 档位 |
| --- | --- | --- | --- |
| S1 | 320×568 | 老款小屏手机，最窄的底线 | phone |
| S2 | 360×800 | 主流安卓 | phone |
| S3 | 375×667 | iPhone SE | phone |
| S4 | 390×844 | 主流 iPhone | phone |
| S5 | 430×932 | 大屏手机 | phone |
| S6 | 768×1024 | 平板竖屏 | tablet |
| S7 | 1024×768 | 平板横屏、小笔记本 | desktop |
| S8 | 1440×900 | desktop | 桌面 |

另外必须看两种情况：手机横屏（如 844×390，高度只有 390）和软键盘弹起（可视高度减少约 40%）。折叠屏展开宽度落在 S6 附近，按 S6 看。

手机尺寸 S1 到 S5 是主验收对象，任何改动先在 S2 与 S4 上过一遍，再看平板与桌面。

### 8.2 断点：沿用架构规范的三档

`ui-architecture.md` §3.4 已规定唯一断点，由 `ViewportController` 写入 `data-dsh-viewport="phone|tablet|desktop"` 与 `data-dsh-input="touch|pointer"`：

| 档 | 条件 | 对应检查尺寸 | 行为 |
| --- | --- | --- | --- |
| phone | 宽度 < 768px | S1 到 S5 | 单列，侧栏变抽屉，弹层改为底部抽屉或全屏，页边距 12–16px |
| tablet | 768px 到 1023px | S6 | 触屏外壳，侧栏可收起，目标尺寸仍按触屏，可两栏 |
| desktop | ≥ 1024px | S7、S8 | 完整三栏（侧栏、对话、右侧面板） |

- 宽度决定布局形态，`pointer: coarse` 只决定触控热区与手势增强。平板横屏宽度够大，但仍是触屏。
- 基础样式写手机样式，宽屏用 `min-width: 768px` 与 `min-width: 1024px` 增强，不要先写桌面再用 `max-width` 一层层覆盖。旧样式里的 `max-width` 覆盖暂时保留，改到相关部分时顺手调整。
- 档内再细分（例如 320 与 430 的差别）不新增断点，用 `clamp()`、`minmax()` 和容器查询（`@container`）解决。面板放在弹窗、侧栏或整页里宽度都不同，所以面板内部一律用容器查询。
- 不再新增 380、420、480、520、560、600、640、720、767、900 这类零散断点（现状见 11.2）。

### 8.3 布局规则

1. 内容宽度用 `min()`、`clamp()`、`minmax(0, 1fr)`，不写固定宽度。网格子项一律加 `min-width: 0`，否则长文本会撑破布局。
2. 正文阅读宽度上限 720px，更宽的屏幕留白，不拉长行。
3. 视口高度用 `100dvh`（地址栏收起时会变化），不用 `100vh`。顶部与底部分别避开 `--dsh-safe-top` 和 `--dsh-safe-bottom`，左右用 `--dsh-safe-left/right`（横屏刘海）。
4. 软键盘弹起时输入区必须留在可视范围内，弹层用 `max-height: calc(100dvh - 安全区 - 边距)`，内部滚动。
5. 手机上的弹层：phone 档（< 768px）时模态占满宽度，高度不超过可视高度，圆角只留顶部，做成底部抽屉。关闭按钮放在拇指能到的位置，同时支持 Esc 与点击背景。
6. 点击目标：触屏下至少 44×44（可视尺寸可以更小，用内边距或伪元素扩大点击区），相邻目标间隔不少于 8px。桌面不低于 30px。
7. 触屏下输入框字号 16px，避免 iOS 聚焦时页面放大。
8. 悬停才出现的操作，在 `(hover: none)` 下必须常驻或可长按触发，不能让手机用户找不到。
9. 文字允许换行和 `overflow-wrap: anywhere`，按钮标签允许两行，不要因为中文长词被截成省略号就丢信息。省略号只用于文件名等次要信息，并提供完整内容的查看方式。
10. 字号随“界面大小”设置缩放，布局不能因为 15px 或 17px 的基准字号而溢出，至少在最窄的 S1 下用最大字号看一遍。

### 8.4 手机布局（phone 档，< 768px）

`.stitch/DESIGN.md` 只写了桌面三栏。手机上同一批部件这样排（名称见第 13 节）：

| 区域 | 手机上的做法 |
| --- | --- |
| 左侧栏 | 收成左侧抽屉（`--dsh-z-drawer`），顶栏左上角汉堡按钮打开，向左划或点遮罩关闭。里面仍是“游玩 / 卡片”切换、新开游玩、游玩历史、设置 |
| 对话区 | 占满整屏，正文宽度为屏宽减两侧 16px 边距，不再限制 720px。顶栏吸顶，只留局名、视图标签入口和更多菜单 |
| 视图标签（对话 / 轨迹 / 完整上下文 / 画廊） | 横向可滑动的分段标签，当前项居中，不换行 |
| 右侧面板 | 收成右侧抽屉或全屏页，由顶栏图标或底部入口打开，一次只开一个标签。标签栏横向滑动 |
| 输入区（Composer） | 吸附屏幕底部，避开 `--dsh-safe-bottom`；键盘弹起时贴在键盘上方；输入框 16px；附件、模型、权限收进“＋”面板 |
| 回合操作条与候选行动 | 候选行动做成纵向大按钮（高 ≥ 44px），回合操作只留 3 到 4 个高频图标，其余进“更多” |
| 选卡弹窗 | 全屏，封面墙 2 列（≥ 430px 宽时 3 列），顶部搜索与导入，卡的“⋯”菜单为底部抽屉 |
| 人物卡库 / 世界书库 等右栏标签 | 列表整行可点，详情页整页推入，左上角返回；保存按钮固定在底部 |
| LargeModal 与确认框 | 底部抽屉，顶部圆角，最大高度 `calc(100dvh - 安全区 - 16px)`，内部滚动，拖动手柄可下拉关闭 |
| 设置页 | 单列，开关行整行可点；分区用折叠标题 |

手势：从屏幕左边缘右划开侧栏，右划返回上一层，下拉关闭抽屉；手势都要有按钮替代，且遵守 `prefers-reduced-motion`。

## 9. 文字颜色与背景：杜绝深底深字

深色背景配深色文字（或浅配浅）几乎都来自同一个原因：只写了一半。规则是**颜色成对声明，并且跟着令牌走**。

1. **文字色和底色同时来自同一套令牌**。用 `--dsh-ui-text*` 配 `--dsh-ui-surface*`、`--dsh-ui-hover`，换主题时一起变。不要写 `color: #fff` 或 `color: #333` 这类字面值，也不要只设底色不设文字色。
2. **只设底色的元素，同时设文字色**。需要固定底色时（图片遮罩、状态标签、预览框），在同一个规则里把文字色一并写死，并保证两者的对比度。
3. **叠在图片、立绘、CG 上的文字**必须加底：渐变遮罩、半透明底板，或 `text-shadow` 兜底。不能假设背景亮度。
4. **状态色成对**：像 `.ap-state-tag` 那样，底用状态色 16% 透明，字用状态色混合主文字色，浅深两种主题下都读得清。需要写死颜色时，必须同时提供深色版本（例如 `[data-ds-dark-theme]` 或卡片舞台 `dark` 下的覆盖）。
5. **卡片自带 HTML**（状态栏、消息框）走 `--dsh-theme-*` 契约（`bg`、`surface`、`text`、`muted`、`accent`、`border`），由 `frame-theme.js` 注入 iframe。卡片作者不应写死黑底或白底。
6. **对比度底线**：正文与控件文字 ≥ 4.5:1，大字（≥18px 或 ≥14px 粗体）与图标 ≥ 3:1，边框与焦点环 ≥ 3:1。
7. **弱文字（`--dsh-ui-text-muted`）** 只用于补充信息，不承载必须读到的内容，同样要达到 4.5:1。官方 Paper 色板里的弱文字 `#A79D8C` 对底面 `#FAF9F5` 只有 2.5:1，不达标，只能用于装饰性占位；其余次要说明用 `--dsh-ui-text-secondary`（`#6F6759`，5.3:1）。
8. **不要靠透明度降低文字**：`opacity` 会把文字和底一起变淡，对比度不可控。用 `--dsh-ui-text-secondary`。
9. **自动检查**：对每个主题（浅色、深色、卡片舞台 light/dark、每个内置皮肤）各截图一遍；样式改动加上对比度检查脚本。清单页用 `?theme=light|dark` 切换。
10. 皮肤作者可以改 `--dsh-tavern-*` 令牌，所以组件里凡是读令牌的颜色都会跟着变；写死的颜色不会，这是上面所有规则的根据。

## 10. 流畅度：以 Telegram 为标杆

“像 Telegram 一样流畅”在这里拆成可以检查的几条。数字是目标，不是已经达到的事实，达到与否要在真机上测。

| 方面 | 目标 | 做法 |
| --- | --- | --- |
| 响应 | 点击到视觉反馈 ≤ 100ms | 先改界面状态，再等网络。按下立即 `scale(.97)` 与底色变化，请求在后台完成，失败再回滚并说明 |
| 滚动 | 长列表滚动保持 60fps（高刷屏 120fps），不丢帧 | 长列表只挂载可见的行（现有 `story-transcript-list` 的行窗口），行用 `contain`、`content-visibility: auto`；滚动区加 `overscroll-behavior: contain`；不在滚动事件里做布局读取 |
| 动画 | 只动 `transform` 和 `opacity` | 不动画 `width/height/top/left/box-shadow` 大面积；避免 `transition: all`；`will-change` 只在动画期间加 |
| 时长 | 小反馈 120–160ms，面板 200–240ms，整页 ≤ 360ms | 取 `--dsh-motion-dur-*`；进入用 ease-out，退出比进入短 |
| 手势 | 手指跟手，松手再回弹 | 抽屉、侧栏、图片查看支持拖动跟手与速度判断，回弹用 `ease-spring` |
| 不阻塞 | 主线程单个任务 ≤ 50ms | 导入、解析、渲染大文本分块，让出线程；加载时显示骨架，保持原尺寸 |
| 稳定 | 无布局跳动（CLS ≈ 0） | 图片、头像、骨架预留尺寸；列表项插入不推动正在阅读的内容；新消息到来时如果用户不在底部，不强制滚动，改为“有新内容”提示 |
| 连续 | 打开、关闭、返回都有过渡 | 弹层进出，页面切换保持位置；返回时恢复滚动位置与输入内容 |
| 弱网与离线 | 不等待才显示 | 先显示已缓存内容，后台刷新；失败时就地提示并可重试 |
| 减少动效 | 系统或应用设置要求减少动效时，所有位移、旋转、缩放动画关闭或换成淡入 | `data-dsh-motion="reduced"` |

验收（手机优先，先测手机）：在 S2 与 S4 尺寸的真机上，打开一段 500 条以上的会话，从底部快速滑到顶部再回来，目视无白屏和卡顿；用浏览器性能面板录制，主要滚动与动画过程中帧时间应稳定在 16.7ms 以内，长任务（≥ 50ms）应没有或极少。

## 11. 现状审查（2026-12，基于 `tavern.css`、`theme.css`）

下面是按以上规则对 2026-12-24 的 `origin/main` 做的静态检查，数据来自代码搜索，没有在真机上测过。`ui-architecture.md` 的棘轮基线锁住了 `!important`（`tavern.css` 394 处、`theme.css` 66 处）、硬编码色值和高 `z-index` 只减不增，但没有覆盖下面的断点、小字号、对比度和触控目标。

### 11.1 做得好的地方

- 架构规范与两道防退化基线已经建立（`ui-architecture.md`、`bin/ui-architecture-audit.mjs`），令牌随主题、卡片舞台配色重新解析。
- 弹层层级集中管理，有测试防止乱写大数字。
- 触屏与悬停分开判断：`(pointer: coarse)`、`(hover: none)` 约 30 处。
- 焦点样式覆盖较全：`:focus-visible` 约 190 处，多数 `outline: none` 都配了边框色或 `box-shadow` 光环。
- 安全区适配较多（`env(safe-area-inset-*)`、`--dsh-safe-*` 共 60 余处），`dvh/svh` 约 36 处，容器查询约 35 处。
- 动画以 `transform`、`background`、`opacity` 为主，没有 `transition: all`。减少动效规则约 70 处。
- 长聊天列表已有行窗口（`dsh-tavern-story-held`，`contain: strict`）。

### 11.2 与规则不符的地方

| 编号 | 问题 | 位置与数据 | 影响 | 建议 |
| --- | --- | --- | --- | --- |
| A1 | 断点零散 | 宽度断点共有 380、420、480、520、560、600、640、720、767、1023 等 12 个以上，`theme.css` 用 720，`tavern.css` 用 640、767、1023 | 同一屏幕宽度下两个文件的布局切换点不一致，在 S3 到 S5 之间容易出现半手机半桌面的状态 | 收敛到 phone / tablet / desktop 三档（768、1024），面板内用容器查询 |
| A2 | 写死文字色 | `tavern.css` 约 93 处、`theme.css` 约 39 处 `color: #hex`（含字面 `#fff/#000`），棘轮基线只保证不再增加 | 皮肤改色或卡片舞台换配色时这些文字不跟随，是“深底深字”的来源 | 改用 `--fork-ink*`；确需固定色时成对写深浅两套 |
| A3 | 错误提示色在浅色下对比度不足 | `.dsh-tavern-dock-error { color: #ef8f8f }`（`tavern.css` 187 行） 对白底只有 2.3:1（对深底 7.8:1）；`.dsh-tavern-picker-error` 的 `#c45f5f` 对白底 4.1:1，对深底 4.5:1 | 浅色主题下底栏错误提示几乎看不清 | 改用 `--fork-danger`，必要时分别给浅深色写死值 |
| A4 | 色板自身对比度不足 | Paper 色板：弱文字 `#A79D8C` 对底面 2.5:1；主色 `#CC785C` 作文字对底面 3.1:1；主按钮 `#FFF9F2` 在 `#CC785C` 上 3.1:1；绿 `#7BA05B` 作文字 2.8:1。旧值 `--fork-ink-3` `#81858c` 对白底 3.7:1 | 主按钮和链接文字低于 4.5:1（仅达到大字 3:1），弱文字与绿色文字不可读 | 主按钮文字改为 ≥ 14px 加粗，或把主色加深到 `#B2573B` 以上；弱文字只作占位；绿色文字用 `on-tertiary-container` 搭配 `tertiary-container` 底 |
| A5 | 小字号字面值多 | `tavern.css` 约 290 处、`theme.css` 约 25 处 `font-size: 9/10/11px` | 不随“界面大小”缩放，手机上难读 | 换成 `--fork-fs-meta`（≥12px），确需更小的角标另列豁免 |
| A6 | 触屏点击目标偏小 | `.dsh-tavern-mobile-import-mark` 22×22，`.dsh-tavern-story-row-action` 28×28，`.dsh-tavern-swipe-controls button` 高 26 | 触屏下难点中，易误触 | 在 `(pointer: coarse)` 下用内边距或伪元素扩到 44×44 |
| A7 | 仍有 `100vh` | `tavern.css` 的 `.dsh-tavern-phone-device`（约 1369 行）与另一处面板的 `max-height: calc(100vh - 32px)`（约 1802 行） | 手机浏览器地址栏收起时高度不准，底部被遮 | 换成 `dvh` |
| A8 | 固定宽度 | 如手机样机宽 `min(100%, 360px)` 加 `min-height: 520px` | 手机横屏（高度 390）时 `min-height` 超过可视高度，内容裁切 | 横屏下去掉最小高度或改为可滚动 |
| A9 | 大文件难维护 | 单个样式文件约 8000 行，`theme.css` 里仍有大量 `.ap-*` 面板专用规则 | 难以一眼确认主题与响应是否覆盖完整 | 先按本文档建立检查脚本（断点、字面色、小字号、100vh），再按面板拆分 |

### 11.3 还没有验证的

- 8 个尺寸下各个页面的实际排版（世界书、人物卡、侧栏、对话、设置）。需要真机或设备模拟逐页截图。
- 每个内置皮肤下的对比度。
- 长会话滚动与动画的实际帧率。
- 软键盘弹起时各弹层的行为。

## 12. 新增或修改界面时

1. 先看现有组件能否直接用，再考虑新增类。
2. 只用上面的令牌，新增令牌先放进 `theme.css` 的“fork UI standard tokens”段。
3. 先在手机（S2、S4）上设计并验收，再看平板和桌面。在浅色、深色和卡片舞台配色下各看一遍，再把 8 个检查尺寸（第 8.1 节）都过一遍，最低要看 S1、S4、S6、S8 和手机横屏。
4. 补上悬停、焦点、禁用、加载、错误、空状态。
5. 客户端源码在 `tavern-plugin/src/client`，改完运行 `node bin/build-tavern-client.mjs` 重新生成产物，不要直接改 `tavern-plugin/lib/client.js`。

## 13. 界面部件与组件对照

部件名取自 Nora 整理的[界面部件命名图](https://claude.ai/artifact/M1Hkd2JXg95PLrgiVwrfc4)，命名以那份为准，有出入时改这里。“组件”列用 `ui-architecture.md` §3.3 的原语名与本文样例页的类名。Nora 已确认全部命名（2026-12-24，已用真实界面核对），实机截图在 `/mnt/project-files/ui-map/real/shots/`。

| 部件（叫法） | 代码里的名字 | 用到的组件 | 手机上的形态 |
| --- | --- | --- | --- |
| 左侧栏 | `dsh-tavern-sidebar` | Button（Primary 的新开游玩）、Segmented（游玩 / 卡片）、IconButton | 左侧抽屉 |
| 模式切换：游玩 / 卡片 | `uiMode` | Segmented | 抽屉顶部 |
| 新开游玩按钮 | 「＋ 选择人物卡 · 新开游玩」 | Button Primary | 抽屉里整行按钮 |
| ②游玩历史分组 | `dsh-tavern-history-group`、`dsh-tavern-side-row`（组头右键或长按有「新开游玩」「管理存档」） | 分组标题、列表行、Menu | 抽屉里的列表，长按出菜单 |
| ①选卡弹窗 | `dsh-tavern-card-picker`（左栏「＋ 选择人物卡 · 新开游玩」弹出的封面墙） | LargeModal、SearchBox、Select、人物卡网格卡片、Menu | 全屏，封面墙 2 到 3 列 |
| 开局准备 | `opening-setup-form.js` | FieldRow、Input、Button Primary | 整页，底部固定“开始游玩” |
| 对话标题栏 | `conversation-header.js` | IconButton、Menu、Segmented | 吸顶顶栏 |
| 视图标签 | `modules/view-tabs.js` | Tabs / Segmented | 横向滑动标签 |
| 正文区 | `assistant-renderer.js` | 阅读排版（衬线 15px，行高约 1.65 到 1.9） | 满宽，边距 16px |
| 变量更新回执 | `variable-receipt.js` | Badge / 折叠行 | 单行，点开展开 |
| 回合操作条 | `turn-actions.js` | IconButton、Menu | 3 到 4 个图标加“更多” |
| 候选行动卡 | `gal-choices` / `candidates` | Button Secondary 列表 | 纵向大按钮 |
| 输入区（Composer） | `native-composer.js` | Textarea、IconButton、Button Primary、Popover | 吸底，键盘上方 |
| 右侧面板 | `betterSidebar`（酒馆自己注册 17 个标签，id 见命名图第 4 节） | Tabs、各库页面 | 右侧抽屉或全屏页 |
| 面板标签栏 | `betterSidebar tabs`，默认「本局设置·酒馆状态·开始」 | Tabs | 横向滑动 |
| 「开始」启动页标签 | 右栏启动页，标签分组见下 | 分组列表 | 整页分组入口 |

右栏「开始」页的标签分组：本局（酒馆状态、本局设置）；资料库（人物卡库、世界书库、预设、人设管理）；其他资料（Guide 库、改卡记忆、正则库、剧本库、Skill 库）；舞台装置（舞台设置、舞台素材、舞台引擎）；其他（导出与导入、文件、卡片脚本、附件预览、Git、任务管理、侧边对话 beta）。

| 部件（叫法） | 代码里的名字 | 用到的组件 | 手机上的形态 |
| --- | --- | --- | --- |
| ③人物卡库 | `dsh-tavern:cards`（右栏标签，封面格子，点进人物卡详情） | 人物卡网格卡片、SearchBox、Menu | 列表整行可点 |
| 人物卡详情 | `card-library.js` | Section、FieldRow、Input / Textarea、Button Primary（保存字段） | 整页推入，保存固定底部 |
| 世界书库 / 世界书详情 | `dsh-tavern:worldbooks` | 列表、Section、FieldRow、Switch | 同人物卡库 |
| 预设、人设管理、Guide 库、改卡记忆、正则库、剧本库、Skill 库、剧情图等 | `dsh-tavern:*` | 列表、Section、FieldRow | 同人物卡库 |
| 酒馆状态 | `dsh-tavern:status` | Section、Badge（状态标签）、Chip（打开人物卡 ↗） | 整页，分区折叠 |
| 本局设置 / 全局设置 | `dsh-tavern:conversation-settings`、设置（齿轮） | SettingsSection、开关行、Select、Slider | 单列，开关行整行可点 |
| 导出与导入 | `dsh-tavern:transfer` | Button、列表 | 整页 |
| 舞台设置 | `dsh-tavern:bubbles`（只管这张卡） | SettingsSection、四态开关（全局开/关、本卡开/关）、Button Primary、分步向导 | 首次显示「这张卡还没有舞台设置」与「启用舞台（对话气泡）」，启用后进三步「设置向导」（挑选素材、自定义角色、开场画面）；主页分区为基础设置（对话气泡、配音、舞台模式、自动素材）、模组、素材包、人物、开场设置、提示词，每项点进子页 |
| 舞台引擎 | `dsh-tavern:stage-config`（所有游戏共用） | SettingsSection、Select、Button | 三段：模型（导演模型，「跟随前台」与「模型默认」）、运行库（Live2D、Spine，下载安装与许可导入）、模组（模组管理 N 个 ›） |
| 存档管理弹窗（界面标题为「游玩历史」） | `dsh-tavern-history-manager` | LargeModal、列表、Button Danger | 底部抽屉或全屏 |
| 错误中心与通知 | `dsh-tavern-error-center` | Toast / Banner | 顶部 Toast，避开安全区 |
| 人物卡状态栏（MVU）、舞台内容 | 卡作者自定义 | 豁免，只提供容器与令牌 | 容器满宽，内部不干预 |

标注：“人物卡状态栏（MVU）”和舞台内容属于豁免域（`ui-architecture.md` §2.2），本文规则只约束它们的容器边界。

## 14. 组件的技术栈规则

lee 已确认：成品沿用现有技术栈。

1. **React，写成普通 JavaScript，直接调用 `React.createElement`，不用 JSX，不改成 TypeScript。** 酒馆自己的界面（`tavern-plugin/src/client`）就是这样写的，再由 `node bin/build-tavern-client.mjs` 打包成 `tavern-plugin/lib/client.js`。这样改动小，也方便合并上游更新。
2. 新组件放在 `tavern-plugin/src/client/ui/`（原语库，通过 `ctx.tavernUi.components` 暴露）。这些源码片段与入口共用同一个工厂作用域，不是单独的 ES 模块；需要单独测试时，用 `@include-esm` 打包成独立作用域（见 `tavern-plugin/src/client/README.md`）。
3. 样式写成 CSS，放进 `@layer dsh.primitives`（原语）或 `dsh.features`（业务功能），只用 `--dsh-ui-*` 等令牌；不新增变量前缀。
4. 不直接改生成产物 `lib/client.js`。改完运行构建、`node bin/build-tavern-client.mjs --check` 和相关测试（`node bin/test-tavern.mjs tests/<相关>.test.mjs`），并跑 `ui-architecture-guard` 基线测试。
5. `dsh-web-mobile` 插件的源码是 TypeScript，右栏底座 Better Sidebar 是外部的 React + TypeScript 插件，这两处按它们自己的写法，不在本规则范围内。
6. 现有技术栈的各语言占比还没有统计，完整技术栈会写进技术报告。

