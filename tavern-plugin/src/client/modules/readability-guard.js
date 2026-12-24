// 皮肤可读性保护：无论 dsh-dream-skin 选了哪套配色、强调色或壁纸，界面文字都要读得清。
// 皮肤只管颜色，不检查对比度；这里在皮肤生效之后，把会被当成文字或按钮底色用的令牌校正到够用，
// 校正值写在 <body> 的内联样式里，换皮肤、换明暗、改强调色时自动重算。
// 校正只向文字色方向移动：浅色皮肤变深一点，深色皮肤变亮一点，色相保持不变。
// 关闭方法（排查用）：localStorage["dsh-tavern:readability-guard"] = "0"。
const TAVERN_READABILITY_BODY_MIN = 4.5;
const TAVERN_READABILITY_QUIET_MIN = 5.6;
const TAVERN_READABILITY_STORAGE_KEY = "dsh-tavern:readability-guard";
// 强调色既当文字（链接、对白、选中标签）又当按钮底色用，这些令牌都从它派生。
const TAVERN_READABILITY_ACCENT_VARS = [
    "--dsw-alias-brand-primary", "--dsw-alias-button-info-fill", "--dsw-focus-ring-color",
    "--dsh-tavern-accent", "--dsh-tavern-accent-active", "--dsh-ui-accent", "--dsh-theme-accent",
    "--fork-accent", "--fork-accent-fill", "--fork-state-global", "--fork-lamp-blue"
];
const TAVERN_READABILITY_QUIET_VARS = { primary: "--dsw-alias-label-primary", secondary: "--dsw-alias-label-secondary", tertiary: "--dsw-alias-label-tertiary" };
const TAVERN_READABILITY_OWNED = [...TAVERN_READABILITY_ACCENT_VARS, ...Object.values(TAVERN_READABILITY_QUIET_VARS),
    "--dsh-tavern-on-accent", "--dsh-tavern-readable-danger", "--dsh-tavern-readable-warn", "--dsh-tavern-readable-ok"];

function tavernReadabilityLinear(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
function tavernReadabilityLuminance(c) { return 0.2126 * tavernReadabilityLinear(c[0]) + 0.7152 * tavernReadabilityLinear(c[1]) + 0.0722 * tavernReadabilityLinear(c[2]); }
function tavernReadabilityContrast(a, b) {
    const x = tavernReadabilityLuminance(a), y = tavernReadabilityLuminance(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
function tavernReadabilityMix(a, b, t) { return a.map(function (v, i) { return Math.round(v * (1 - t) + b[i] * t); }); }
// 从 fg 起向 target 一步步混合，到 ok(颜色) 成立为止；一直不成立就返回 target。
function tavernReadabilityToward(fg, target, ok) {
    if (ok(fg)) return fg;
    for (let p = 0.04; p <= 1.001; p += 0.04) {
        const m = tavernReadabilityMix(fg, target, p);
        if (ok(m)) return m;
    }
    return target;
}
// 纯函数：输入皮肤的原始颜色（RGB 数组），返回校正后的颜色。
function tavernReadabilityTune(input) {
    const grounds = [input.bg, input.layer1, input.layer2, tavernReadabilityMix(input.layer2, input.ink, 0.24)];
    const dark = tavernReadabilityLuminance(input.bg) < 0.3;
    const target = dark ? [255, 255, 255] : [0, 0, 0];
    const on = input.on || (dark ? [26, 26, 26] : [255, 255, 255]);
    const onGround = function (m, min, tint) {
        return grounds.every(function (g) { return tavernReadabilityContrast(m, g) >= min && (!tint || tavernReadabilityContrast(m, tavernReadabilityMix(g, m, tint)) >= min); });
    };
    const accent = tavernReadabilityToward(input.brand, target, function (m) { return onGround(m, TAVERN_READABILITY_BODY_MIN, 0.2) && tavernReadabilityContrast(on, m) >= TAVERN_READABILITY_BODY_MIN; });
    const onAccent = tavernReadabilityContrast(on, accent) >= tavernReadabilityContrast([255, 255, 255], accent) ? on : [255, 255, 255];
    return {
        accent: accent,
        onAccent: onAccent,
        primary: tavernReadabilityToward(input.ink, target, function (m) { return onGround(m, TAVERN_READABILITY_BODY_MIN); }),
        secondary: tavernReadabilityToward(input.secondary, input.ink, function (m) { return onGround(m, TAVERN_READABILITY_QUIET_MIN); }),
        tertiary: tavernReadabilityToward(input.tertiary, input.ink, function (m) { return onGround(m, TAVERN_READABILITY_QUIET_MIN); }),
        danger: tavernReadabilityToward([217, 48, 37], target, function (m) { return onGround(m, TAVERN_READABILITY_BODY_MIN, 0.2); }),
        warn: tavernReadabilityToward([183, 121, 31], target, function (m) { return onGround(m, TAVERN_READABILITY_BODY_MIN); }),
        ok: tavernReadabilityToward([22, 118, 107], target, function (m) { return onGround(m, TAVERN_READABILITY_BODY_MIN); })
    };
}

function installTavernReadabilityGuard(host) {
    const win = host.window || window, doc = host.document || win.document;
    try { if (win.localStorage.getItem(TAVERN_READABILITY_STORAGE_KEY) === "0") return function () {}; } catch (_) {}
    const canvas = doc.createElement("canvas"); canvas.width = canvas.height = 1;
    const paint = canvas.getContext("2d", { willReadFrequently: true });
    if (!paint) return function () {};
    function rgb(value) {
        paint.clearRect(0, 0, 1, 1); paint.fillStyle = "#000"; paint.fillStyle = value; paint.fillRect(0, 0, 1, 1);
        const d = paint.getImageData(0, 0, 1, 1).data;
        return [d[0], d[1], d[2]];
    }
    const css = function (c) { return "rgb(" + c.join(",") + ")"; };
    let observer = null, frame = 0, disposed = false;
    function apply() {
        frame = 0;
        const body = doc.body;
        if (disposed || !body) return;
        TAVERN_READABILITY_OWNED.forEach(function (k) { body.style.removeProperty(k); });
        const cs = win.getComputedStyle(body);
        const read = function (k, fallback) { const v = cs.getPropertyValue(k).trim(); return v || fallback; };
        const bg = read("--dsw-alias-bg-base", "");
        if (bg) {
            const tuned = tavernReadabilityTune({
                bg: rgb(bg), layer1: rgb(read("--dsw-alias-bg-layer-1", bg)), layer2: rgb(read("--dsw-alias-bg-layer-2", bg)),
                ink: rgb(read("--dsw-alias-label-primary", "#000")), secondary: rgb(read("--dsw-alias-label-secondary", "#666")),
                tertiary: rgb(read("--dsw-alias-label-tertiary", read("--dsw-alias-label-secondary", "#888"))),
                brand: rgb(read("--dsw-alias-brand-primary", "#cc785c")),
                on: rgb(read("--dsh-tavern-on-accent", read("--dsw-alias-brand-text", "#fff")))
            });
            TAVERN_READABILITY_ACCENT_VARS.forEach(function (k) { body.style.setProperty(k, css(tuned.accent)); });
            body.style.setProperty("--dsh-tavern-on-accent", css(tuned.onAccent));
            body.style.setProperty(TAVERN_READABILITY_QUIET_VARS.primary, css(tuned.primary));
            body.style.setProperty(TAVERN_READABILITY_QUIET_VARS.secondary, css(tuned.secondary));
            body.style.setProperty(TAVERN_READABILITY_QUIET_VARS.tertiary, css(tuned.tertiary));
            body.style.setProperty("--dsh-tavern-readable-danger", css(tuned.danger));
            body.style.setProperty("--dsh-tavern-readable-warn", css(tuned.warn));
            body.style.setProperty("--dsh-tavern-readable-ok", css(tuned.ok));
        }
        if (observer) observer.takeRecords();
    }
    function schedule() {
        if (frame || disposed) return;
        frame = win.requestAnimationFrame ? win.requestAnimationFrame(apply) : win.setTimeout(apply, 16);
    }
    observer = new win.MutationObserver(schedule);
    observer.observe(doc.documentElement, { attributes: true, attributeFilter: ["style", "class", "data-dsh-color-scheme", "data-ds-dark-theme"] });
    observer.observe(doc.head, { childList: true });
    if (doc.body) observer.observe(doc.body, { attributes: true, attributeFilter: ["style", "class", "data-ds-dark-theme", "data-dsh-bloom-backdrop"] });
    apply();
    return function dispose() {
        disposed = true;
        if (observer) observer.disconnect();
        if (frame) { if (win.cancelAnimationFrame) win.cancelAnimationFrame(frame); else win.clearTimeout(frame); }
        if (doc.body) TAVERN_READABILITY_OWNED.forEach(function (k) { doc.body.style.removeProperty(k); });
    };
}
