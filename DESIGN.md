# DSH Tavern 设计规范

本文记录界面的视觉与交互约定，内容来自现有实现（`tavern-plugin/lib/client-assets/tavern.css`、`theme.css`、`website/style.css`），写新界面和改旧界面时以它为准。产品层面的取舍见 [产品设计原则](docs/product-design.md)。可直接查看效果的组件清单见 [docs/design/components.html](docs/design/components.html)。

## 1. 原则

1. **冰山**：玩家只看到故事、人物和少量必要选择。内部状态、日志、注入内容默认收起，需要时才展开。
2. **默认值即答案**：每个控件都有开箱可用的默认值。能由程序推导的值不让用户填。
3. **继承宿主，不自造调色板**：颜色、圆角、字体都从宿主 `--dsw-*` 与皮肤契约 `--dsh-tavern-*` 取值，再由 `--fork-*` 语义层使用。组件里不写死色值，换皮肤、深浅色、卡片舞台配色才会一起生效。
4. **作用范围要说清**：同一个开关可能影响“这张卡”或“全局”，界面必须用文字加状态标签标出，不让用户猜。
5. **说玩家的话**：文案用玩家能理解的词，不出现内部术语和原始日志。

## 2. 令牌分层

| 层 | 前缀 | 作用 | 谁可以读 |
| --- | --- | --- | --- |
| 宿主 | `--dsw-*` | 宿主调色板（底色、文字、描边、按钮填充、状态色） | 只被皮肤层读取 |
| 皮肤契约 | `--dsh-tavern-*` | 对外公开、皮肤插件可改写的令牌（强调色、圆角、字体、动效） | 组件与皮肤 |
| 语义层 | `--fork-*` | 组件实际使用的墨色、表面、悬停、焦点、状态色 | 组件 |
| 面板内部 | `--ap-*` | 设置类面板（`.ap-ui`）内的描边、字段底、错误色 | 面板内组件 |

令牌在 `body`、`[data-ds-dark-theme]`、`[data-dsh-card-stage-scheme]` 上声明。卡片舞台可以指定 `light` 或 `dark` 配色，会重新指向宿主令牌，所以组件必须读令牌，不能读固定值。

### 2.1 颜色语义

| 令牌 | 用途 |
| --- | --- |
| `--fork-ink` / `--fork-ink-2` / `--fork-ink-3` | 主文字 / 次要文字 / 三级与禁用提示 |
| `--fork-surface` / `--fork-surface-2` / `--fork-raised` | 页面底 / 侧栏与分组底 / 输入框与抬起面 |
| `--fork-hairline` | 1px 细分隔线 |
| `--fork-hover` | 悬停底色 |
| `--fork-accent` / `--fork-accent-soft` | 强调色 / 12% 强调底（选中、软按钮） |
| `--fork-state-global`（蓝）、`--fork-state-card`（绿）、`--fork-state-off`（灰） | 作用范围状态：全局、仅本卡、关闭 |
| `--fork-warn`、`--fork-danger` | 警告、危险 |

规则：
- 状态色不能单独表达含义，必须同时有文字或图标（状态标签里有字，灯点旁有名称）。
- 危险操作用 `--fork-danger`，只在悬停或确认时放大，平时保持安静。
- 强调色只用于“当前选中”“主要动作”“链接”，一屏内不要出现多个主要动作。

### 2.2 字体与字号

- 界面字体 `--dsh-tavern-font-sans`（系统无衬线，中文走苹方、微软雅黑）。标题可用 `--dsh-tavern-font-display`（衬线，字重 400，字距 -0.2px），只用于面板大标题。
- 正文阅读字体由 `--fork-font-reading` 提供，默认 17px，行高 1.9，宽度上限 720px。
- 界面字号随“界面大小”设置缩放，基准 `--fork-ui-size` 为 13px：

| 令牌 | 计算 | 默认 | 用途 |
| --- | --- | --- | --- |
| `--fork-fs-title` | 基准 + 5 | 18px | 页面标题 |
| `--fork-fs-heading` | 基准 + 2 | 15px | 分区标题 |
| `--fork-fs-body` | 基准 | 13px | 控件与说明 |
| `--fork-fs-meta` | 基准 − 1 | 12px | 辅助信息、标签 |
| `--fork-fs-touch-input` | 固定 | 16px | 触屏输入框，避免聚焦时页面缩放 |

组件字号只用这些令牌，不写像素值。字重只用 400、500、600，主要动作和选中项 500 到 600。

### 2.3 圆角

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `--dsh-tavern-radius-sm` | 6px | 菜单项、小块 |
| `--dsh-tavern-radius-md` | 8px | 按钮、输入框、图标按钮 |
| `--dsh-tavern-radius-lg` | 12px | 卡片、弹层面板 |
| 15px / 999px | 面板内的胶囊按钮与标签 |

### 2.4 间距与尺寸

- 间距以 4px 为单位：4、8、12、16、24。相关元素间距 8，分组之间 16 到 24。
- 点击目标：桌面控件最小高度 30px，菜单行 32px，触屏下图标按钮至少 36px，帮助图标的可点区域在触屏下扩到 32px 以上。
- 面板内行与行之间用 `1px dashed var(--ap-border)` 分隔，不加阴影。
- 刘海与窗口顶部：铺满窗口的层要避开 `--fork-safe-top`，底部使用 `--dsh-safe-bottom`。

### 2.5 动效

| 令牌 | 值 |
| --- | --- |
| `--dsh-motion-dur-instant` / `fast` / `normal` / `slow` | 120 / 160 / 240 / 360 ms |
| `--dsh-motion-ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)`，默认 |
| `--dsh-motion-ease-in`、`ease-inout`、`ease-spring` | 退出、位移、弹性反馈 |

- 悬停与颜色变化 140 到 160ms，面板进出 140 到 240ms。按下反馈 `scale(.97)`。
- 必须尊重减少动效：`:root[data-dsh-motion="reduced"]` 下去掉位移与旋转，加载动画放慢（周期 2.4s）。新动画要补上这一条。

### 2.6 层级

弹层高度只能取 `theme.css` 中的 `--fk-z-*` 层级，不要在别处写 1000 以上的数字（测试会检查）。

| 层 | 令牌 | 值 |
| --- | --- | --- |
| 宿主面板 / 菜单 / 模态 / 对话框 / 气泡 / 提示 | `--fk-z-host-*` | 1000 / 2100 / 2140 / 2150 / 2200 / 2210 |
| 面板对话框 | `--fk-z-dialog` | 10000 |
| 确认框（始终盖在来源对话框上） | `--fk-z-confirm` | 10002 |
| 菜单与选择 | `--fk-z-menu` | 10010 |
| 提示 | `--fk-z-tip` | 10011 |
| 大图查看 | `--fk-z-viewer` | 10050 |

同一层内后打开的在上。弹层都挂到 `<body>`，避免被侧栏裁切。

## 3. 状态

每个可交互控件都要覆盖这些状态：

| 状态 | 规则 |
| --- | --- |
| 默认 | 描边 0.5px `--ap-border-strong`，透明底 |
| 悬停 | 底色 `--fork-hover`；主要按钮换 `--dsw-alias-button-primary-hover` |
| 按下 | `scale(.97)`，160ms |
| 焦点 | 键盘焦点用 `--fork-focus`（2px 实线，强调色，偏移 1px）。不要用 `outline: none` 去掉而不补替代 |
| 禁用 | 灰度（`--fk-current-dim`）加 `cursor: not-allowed`，不再靠改透明度 |
| 加载 | 用 `fork-spinner` 或 `PanelLoading` 骨架（`--fork-skeleton`），保持原尺寸，防止布局跳动 |
| 错误 | 左侧 2px `--ap-error` 竖线加文字；需要强调时用同色描边胶囊 |
| 空 | 一行说明加一个下一步动作，用 `--ap-ink-3` |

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

- 文字对比度不低于 4.5:1，三级文字只用于补充。
- 所有图标按钮、仅图标的标签都带可读名称。
- 键盘能完成所有操作，弹层里 Tab 不能跑出弹层，Esc 先关最上层。
- 手机竖屏下表单控件字号不小于 16px，触控目标不小于 36px。
- 状态不只靠颜色表达。

## 6. 官网

官网（`website/style.css`）使用独立的暖色纸感风格，不与应用界面共享令牌：底 `#faf9f5`、面板 `#fffdf8`、文字 `#141413`、次要 `#6c6a64`、强调 `#cc785c`、分隔 `#e6dfd8`。标题字距 -3px，主要按钮强调色底白字，悬停加深为 `#a9583e` 并上移 2px，焦点环 2px 强调色。

## 7. 新增或修改界面时

1. 先看现有组件能否直接用，再考虑新增类。
2. 只用上面的令牌，新增令牌先放进 `theme.css` 的“fork UI standard tokens”段。
3. 在浅色、深色和卡片舞台配色下各看一遍，再在手机宽度（≤720px）下看一遍。
4. 补上悬停、焦点、禁用、加载、错误、空状态。
5. 客户端源码在 `tavern-plugin/src/client`，改完运行 `node bin/build-tavern-client.mjs` 重新生成产物，不要直接改 `tavern-plugin/lib/client.js`。
