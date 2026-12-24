// How 「说明」 (help text) is shown, one choice for the whole app.
//   "tap"  (default) a row's label with a help text is a dotted-underlined term; tap or hover it for the text in a small floating panel.
//   "open" every row's help text is written out under the row, no tapping.
// The choice is kept in localStorage and mirrored on <html data-dsh-help> so CSS can follow it. The store lives on
// globalThis so the two bundles that need it (inline-field.js at the outer level, settings-ui.js in the frame) share one value.
// <HelpModeSwitch/> is the labelled pill that flips it; put it in a panel header.
const helpMode = globalThis.__dshHelpMode || (globalThis.__dshHelpMode = (function () {
    const KEY = "dsh-tavern.help-mode", listeners = new Set();
    let mode = "tap";
    try { if (localStorage.getItem(KEY) === "open") mode = "open"; } catch (_) {}
    const apply = () => { try { document.documentElement.setAttribute("data-dsh-help", mode); } catch (_) {} };
    apply();
    return {
        get: () => mode,
        set(next) {
            next = next === "open" ? "open" : "tap";
            if (next === mode) return;
            mode = next; apply();
            try { localStorage.setItem(KEY, mode); } catch (_) {}
            listeners.forEach(fn => fn());
        },
        subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    };
})());
function useHelpMode() { return React.useSyncExternalStore(helpMode.subscribe, helpMode.get, helpMode.get); }
// A labelled switch, not an icon: 「ⓘ 说明」 is lit while every explanation is written out.
function HelpModeSwitch(props) {
    const h = React.createElement, mode = useHelpMode(), open = mode === "open";
    const label = globalThis.__dshTavernT?.("common.26670dda") ?? "说明";
    return h("button", { type: "button", className: "fork-help-switch" + (props && props.className ? " " + props.className : ""), "aria-pressed": open,
        title: open ? (globalThis.__dshTavernT?.("helpMode.c575d396") ?? "收起所有说明") : (globalThis.__dshTavernT?.("helpMode.05636a15") ?? "展开所有说明"), onClick: () => helpMode.set(open ? "tap" : "open") }, h("span", { "aria-hidden": true }, "ⓘ"), " ", label);
}
// Where one help node goes. `help` is a <HelpTip> (marked __helpTip; a wrapper component such as asset-pack's Help sets the same mark and
// passes its text as `text`). kind="warn" is a consequence the user must see, so it is always written out; in mode "open" every
// help text is. Otherwise the tip stays where the caller put it. Any other node is passed through. Returns { tip, note }:
// the caller renders `tip` in its label and `note` (a <span class="fork-inline-help">, null when not needed) under the row.
const NO_HELP_MODE = { subscribe: () => () => {}, get: () => "tap" };
function useHelpParts(help) {
    const h = React.createElement, props = help && help.props;
    const store = globalThis.__dshHelpMode || NO_HELP_MODE, mode = React.useSyncExternalStore(store.subscribe, store.get, store.get);
    const body = props ? (props.children !== undefined && props.children !== null ? props.children : props.text) : undefined;
    if (!help || !help.type || !help.type.__helpTip || body === undefined || body === null) return { tip: help || null, note: null };
    const warn = props.kind === "warn";
    if (!warn && mode !== "open") return { tip: help, note: null };
    return { tip: null, note: h("span", { className: "fork-inline-help" + (warn ? " is-warn" : ""), role: "note" }, warn ? h("span", { "aria-hidden": true }, "⚠ ") : null, body) };
}
globalThis.__dshUseHelpParts = useHelpParts;
