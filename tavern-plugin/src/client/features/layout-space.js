// 手机右侧面板：由「整屏盖住对话」改成可拖高度的底部抽屉。
// - 宿主在窄于 768px 时把右栏自动铺满全屏（data-sidebar-right-panel="fullscreen"），打开后看不到对话。
//   窄屏下由 tavern.css 把它改成靠底的抽屉，这里给它补一条顶部把手：手指拖到哪里就跟到哪里，
//   松手吸附到三档高度之一；拖到最低会收起；双击把手回到默认高度。
// - 高度按屏幕比例记在本设备 localStorage，下次打开沿用。
// - 把手是面板自己的 ::before，不往宿主的界面树里插节点。
// - 桌面宽度不受影响（宿主自己的拖宽、分栏、全屏照旧）。
const TAVERN_SHEET_STORAGE_KEY = "dsh-tavern:sheet-height";
const TAVERN_SHEET_SNAPS = Object.freeze([0.34, 0.6, 0.92]);
const TAVERN_SHEET_DEFAULT = 0.6;
const TAVERN_SHEET_CLOSE_BELOW = 0.2;
const TAVERN_SHEET_MIN = 0.12;
const TAVERN_SHEET_MAX = 0.95;

function tavernSheetClamp(value) {
	return Math.max(TAVERN_SHEET_MIN, Math.min(TAVERN_SHEET_MAX, value));
}

function tavernSheetNearestSnap(ratio) {
	return TAVERN_SHEET_SNAPS.reduce(function (best, snap) { return Math.abs(snap - ratio) < Math.abs(best - ratio) ? snap : best; }, TAVERN_SHEET_SNAPS[0]);
}

function readTavernSheetRatio() {
	try {
		const raw = Number(window.localStorage.getItem(TAVERN_SHEET_STORAGE_KEY));
		return raw > 0 ? tavernSheetNearestSnap(tavernSheetClamp(raw)) : TAVERN_SHEET_DEFAULT;
	} catch (_ignored) { return TAVERN_SHEET_DEFAULT; }
}

function writeTavernSheetRatio(ratio) {
	try { window.localStorage.setItem(TAVERN_SHEET_STORAGE_KEY, String(ratio)); } catch (_ignored) {}
}

function installTavernSheet(ctx) {
	if (typeof window === "undefined" || typeof document === "undefined" || window.__dshTavernHeadless === true) return function () {};
	const root = document.documentElement;
	let ratio = readTavernSheetRatio();
	const paint = function (value) { root.style.setProperty("--dsh-tavern-sheet-h", Math.round(value * 1000) / 10 + "dvh"); };
	paint(ratio);

	function column() {
		try { return typeof ctx.get === "function" ? ctx.get("sidebarRight") : null; } catch (_ignored) { return null; }
	}
	function closePanel() {
		const panel = column();
		if (panel && typeof panel.isExpanded === "function" && panel.isExpanded() && typeof panel.toggleExpanded === "function") panel.toggleExpanded();
	}
	function settle(value) {
		ratio = tavernSheetNearestSnap(tavernSheetClamp(value));
		writeTavernSheetRatio(ratio);
		paint(ratio);
	}

	// 把手是面板自己的 ::before（见 tavern.css），只有它接收指针事件，所以事件目标恰好是面板本身；
	// 这样不用往宿主的 React 树里插节点，也不用观察 DOM 变化。
	function handleTarget(event) {
		const target = event.target;
		if (!target || target.nodeType !== 1 || typeof target.matches !== "function") return null;
		return target.matches('[data-sidebar-right-panel="fullscreen"]') && window.matchMedia("(max-width: 767px)").matches ? target : null;
	}
	let drag = null;
	function onPointerDown(event) {
		const panel = handleTarget(event);
		if (!panel || (event.pointerType === "mouse" && event.button !== 0)) return;
		event.preventDefault();
		try { panel.setPointerCapture(event.pointerId); } catch (_ignored) {}
		drag = { id: event.pointerId, panel: panel, grab: event.clientY - panel.getBoundingClientRect().top, latest: ratio, frame: 0, moved: false, startY: event.clientY };
		root.classList.add("dsh-tavern-sheet-dragging");
	}
	function onPointerMove(event) {
		if (!drag || drag.id !== event.pointerId) return;
		if (Math.abs(event.clientY - drag.startY) > 4) drag.moved = true;
		drag.latest = tavernSheetClamp((window.innerHeight - (event.clientY - drag.grab)) / window.innerHeight);
		if (!drag.frame) drag.frame = window.requestAnimationFrame(function () { if (drag) { drag.frame = 0; paint(drag.latest); } });
	}
	function finish(event, cancelled) {
		if (!drag || drag.id !== event.pointerId) return;
		const done = drag;
		drag = null;
		if (done.frame) window.cancelAnimationFrame(done.frame);
		root.classList.remove("dsh-tavern-sheet-dragging");
		try { done.panel.releasePointerCapture(done.id); } catch (_ignored) {}
		if (cancelled || !done.moved) { paint(ratio); return; }
		if (done.latest < TAVERN_SHEET_CLOSE_BELOW) { paint(ratio); closePanel(); return; }
		settle(done.latest);
	}
	function onPointerUp(event) { finish(event, false); }
	function onPointerCancel(event) { finish(event, true); }
	function onDoubleClick(event) { if (handleTarget(event)) settle(TAVERN_SHEET_DEFAULT); }

	document.addEventListener("pointerdown", onPointerDown, true);
	document.addEventListener("pointermove", onPointerMove, true);
	document.addEventListener("pointerup", onPointerUp, true);
	document.addEventListener("pointercancel", onPointerCancel, true);
	document.addEventListener("dblclick", onDoubleClick, true);
	return function () {
		document.removeEventListener("pointerdown", onPointerDown, true);
		document.removeEventListener("pointermove", onPointerMove, true);
		document.removeEventListener("pointerup", onPointerUp, true);
		document.removeEventListener("pointercancel", onPointerCancel, true);
		document.removeEventListener("dblclick", onDoubleClick, true);
		root.classList.remove("dsh-tavern-sheet-dragging");
		root.style.removeProperty("--dsh-tavern-sheet-h");
	};
}
