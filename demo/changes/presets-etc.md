# 预设库 / 系统提示词 / Skill 库 / 人设管理 / 剧本库

文件：`tabs/presets.js`（presets、system-prompts）、`tabs/resources-misc.js`（skills、player-personas、resources）。测试页 `_test-presets.html?tab=<id>&after=0|1&scheme=light|dark`。
before 直接照 `features/preset-hub.js / preset-library.js / system-prompts.js / card-personas.js / skills.js / player-personas.js / resources-library.js` 还原：真实类名、中文标签、字段名（title、phaseCounts、entryKey、regexKey、defaultId、cardDefaults、styleReference…）。系统提示词的 9 项名称与说明取自 `lib/prompt-catalog.js`。

## presets（预设）
- after: 「酒馆预设 / 系统提示词 / 工作台性格」三张当前值卡片，点哪张下面直接显示哪张内容，不再「详情 › → ← 返回」来回钻 — 少一层页面，当前用的是什么一眼可见。
- after: 预设条目的「前/中/后」说明段落改成 ? 提示；去掉 SYSTEM/USER 小标签和拖动手柄，改成「分段」下拉 + ↑↓ 按钮，开关常驻 — 手机上拖拽不可用，且大段说明要读才懂。
- after: 预设行改为纵向（标题/计数在上，操作按钮在下）、按钮 ≥44px、输入框 16px、当前使用的预设描边高亮 — 手机触控。
- after: 去掉「使用建议」折叠大段文字，保留 before 里的全部功能。
## system-prompts（系统提示词）
- after: 每项的长说明收进「?」，只留标题 + 「已修改」徽标；方案栏的按钮整行换行；警告缩成一行 — 9 项列表不再是一堵字墙。
## skills（Skill 库）
- after: 三个可折叠分组 + 拖拽改用途 → 顶部「卡片 Agent / 前台 / 后台」分段（带数量），每个 Skill 下直接显示三个用途胶囊，点一下加/去 — 「调整用途」藏在折叠里、拖拽手机上做不了，不看说明找不到。去掉顶部说明句。
## player-personas（人设管理）
- after: 列表行加首字头像、描述一行预览、「★ 全局默认」；去掉「全局」设置里的解释句，改成 ? 小标；按钮 44px。
## resources（剧本库）
- after: 每行加类型标签（小说/剧本/大纲）；工具栏手机上搜索独占一行，筛选/排序/正序/导入同一行，导入改成带字的主按钮（before 只有一个下载图标，看不出是导入）；「?」说明从标题移走，详情页各区块的解释句改 ? 提示；「查看完整内容」改主按钮。

## 未实现/假的
- 所有数据为本地假数据，刷新即还原；导入（预设/预设包/Skill/剧本）、导出下载均为 `ctx.stub`。
- 酒馆预设拖拽排序没做（before 里只有手柄图标，用「移动到/上移/下移」代替，这三个是真实存在的按钮）；Skill 拖拽用途（before）用原生 drag 做了基础版。
- 重命名/新建名称用浏览器 `prompt()` 代替应用内文本弹窗。
- 剧本阅读器正文是节选重复示例文本；目录（章节目录/跳转）、书签、扩展阅读器未做；story-transcript（故事历史）不属于这些页面，未做。
- 「在对话中引用」「在人物卡库打开」为 stub/无跳转；Skill 的 Markdown 只做 # / ## 简易渲染。
- 导出面板里的开关用 before 的 prompt-state 开关样式近似（原为共享 Switch 组件）。
