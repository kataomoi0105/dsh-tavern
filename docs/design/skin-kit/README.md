# skin-kit(交给 demo 的「after」部分)

`before` 是原版,什么都不加。`after` = 在根节点加 `data-dsk="after"` 并调用 `DshSkinKit.apply`。

## 文件
- `skin-kit.js`:真实 dsh-dream-skin 的 36 套配色(18 组明/暗)+ 纸感,共 20 个 family;`apply()` 写 CSS 变量并做可读性校正。不依赖任何库。
- `skin-kit.css`:after 的基底(圆角三档、8px 网格、触控 44/36、按下反馈、焦点环、阅读排版、阅读底板)。只读变量。
- `contrast-check.mjs`:对每套皮肤(明/暗,保护关/开)检查页面所有可见文字对比度。

## 接入
```html
<link rel="stylesheet" href="skin-kit.css"><script src="skin-kit.js"></script>
<script>
const root=document.querySelector('.app');            // demo 根节点
window.__dskSet=({fam,mode,wp='none',protect})=>{      // before/after 开关和换肤都走这里
  root.dataset.dsk=protect?'after':'';
  DshSkinKit.apply(root,{fam,mode,wp,protect});
};
</script>
```
- `fam` 取 `DshSkinKit.FAMILIES[i].id`(`.n` 是中文名,`.L/.D` 是明/暗主题)。
- 变量:`--bg --l1 --l2 --ink --ink2 --ink3 --ln --accT(强调色当文字) --accF/--onF(强调色填充/其上文字) --cvA --sbA --plA`。before 与 after 都写同一组变量,区别只是 after 的值已校正。
- 有壁纸时:主区背景用 `color-mix(in srgb,var(--bg) var(--cvA),transparent)`,侧栏/右栏用 `--sbA`;正文列外包一层 `.dsk-plate`(after 才有底板,before 不包)。壁纸是真图时,把最亮/最暗两端颜色传给 `apply(..., {ext:['#fff','#000']})`。
- 参考实现:`docs/design/style-directions.html`(同一分支)里「现在 / 加基底」两栏。

## 核对结果(148 个 皮肤×明暗×壁纸 组合)
- 现状:暖陶土(默认)浅色的强调字 3.1、按钮字 3.3;纸感的强调字 3.1、三级文字 2.5;另有 2 套皮肤的三级文字 <4.5。有壁纸时次要文字最差 1.9、强调字最差 1.2。
- after:148 个组合的次要文字、强调字、按钮字全部 ≥4.5。方法:强调字向主文字色按 5% 步长混合到够为止;按钮填充变深到白字够;有壁纸时按最亮/最暗处算出阅读底板透明度。

## 我看原版觉得不对劲、在 after 里改掉的(请 demo 的 after 采用)
1. **强调色当文字**(对白、链接、选中标签)原版直接用品牌色,默认皮肤过不了 4.5 → 用 `--accT`。
2. **壁纸下正文无保护** → `.dsk-plate`。
3. **手机上换肤要进设置 › 皮肤 的长网格** → 对话标题栏加 🎨,弹底部抽屉:明/暗、最近用过、18 色圆点、壁纸 5 选(见参考实现的 `sheetHTML`)。
4. **触控目标** 图标按钮 36、标签 36 → 手机 44。
5. **圆角混用**(6/8/10)→ 三档:控件 12、卡片 14、抽屉 18。
6. **回合操作条**三个等权重小按钮 → 「重新生成正文」做次主按钮(软填充),其余描边。
7. **候选行动卡**默认折叠成一行,最该点的东西看不见 → 折叠态直接露出前 2 个候选的芯片。
8. **左栏游玩历史**只有文字 → 分组头加人物卡头像(与选卡弹窗同一封面裁切)。
