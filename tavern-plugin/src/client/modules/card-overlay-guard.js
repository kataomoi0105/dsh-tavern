// A card frame can reach the DSH page through window.parent and mount a popup on
// <body>. Tavern cannot attribute that node to a conversation by itself, so the popup
// used to stay on screen after the player switched to another conversation. Nodes that
// a card frame (an about:srcdoc document) appends straight to <body> are remembered
// for the conversation that was open at that moment: they are hidden when the player
// leaves it, shown again on return, and removed when its resources are released.
// The conversation is guessed from the open one, so a popup that a background frame
// raises later is filed under whichever conversation is open then.
function createCardOverlayGuard(options) {
    const host = options.window, document = host.document, retention = options.retention;
    const body = document && document.body;
    const claimed = new Map(), forgets = new Map();
    if (!body) return { dispose: function () {} };
    const methods = ["appendChild", "append", "prepend", "insertBefore"];
    const natives = new Map();
    function fromCardFrame() {
        const ErrorType = host.Error, limit = ErrorType.stackTraceLimit;
        try { ErrorType.stackTraceLimit = 60; return /about:srcdoc/.test(String(new ErrorType().stack)); }
        catch (_) { return false; }
        finally { ErrorType.stackTraceLimit = limit; }
    }
    function selectedSession() { return String(host.__dshTavernSelectedSessionId || ""); }
    function owned(node) {
        const owners = document.__dshTavernArtifactOwners;
        for (let current = node; current; current = current.parentNode) if (owners && owners.has(current)) return true;
        return false;
    }
    function claim(sessionId, node) {
        if (!sessionId || !node || node.nodeType !== 1 || owned(node)) return;
        let nodes = claimed.get(sessionId);
        if (!nodes) {
            nodes = new Map(); claimed.set(sessionId, nodes);
            forgets.set(sessionId, retention.hold(sessionId, nodes, function () {
                for (const item of nodes.keys()) item.remove();
                claimed.delete(sessionId); forgets.delete(sessionId);
            }));
        }
        if (!nodes.has(node)) nodes.set(node, null);
    }
    function hide(nodes) {
        for (const [node, saved] of Array.from(nodes)) {
            if (!node.isConnected) { nodes.delete(node); continue; }
            if (saved) continue;
            const style = node.style;
            const state = { modal: node.localName === "dialog" && node.matches(":modal"),
                display: style.getPropertyValue("display"), priority: style.getPropertyPriority("display") };
            if (state.modal) node.close();
            style.setProperty("display", "none", "important");
            node.setAttribute("data-dsh-card-popup-hidden", "");
            nodes.set(node, state);
        }
    }
    function show(nodes) {
        for (const [node, state] of Array.from(nodes)) {
            if (!node.isConnected) { nodes.delete(node); continue; }
            if (!state) continue;
            node.removeAttribute("data-dsh-card-popup-hidden");
            if (node.style.getPropertyValue("display") === "none") node.style.setProperty("display", state.display, state.priority);
            if (state.modal && !node.open) { try { node.showModal(); } catch (_) {} }
            nodes.set(node, null);
        }
    }
    for (const name of methods) {
        const native = body[name];
        if (typeof native !== "function") continue;
        natives.set(name, native);
        Object.defineProperty(body, name, { configurable: true, writable: true, value: function () {
            const before = new Set(this.childNodes);
            const result = native.apply(this, arguments);
            if (fromCardFrame()) {
                const sessionId = selectedSession();
                for (const node of Array.from(this.childNodes)) if (!before.has(node)) claim(sessionId, node);
            }
            return result;
        } });
    }
    const stopLeave = retention.onLeave(function (sessionId) { const nodes = claimed.get(sessionId); if (nodes) hide(nodes); });
    const stopSelect = retention.onSelect(function (sessionId) { const nodes = claimed.get(sessionId); if (nodes) show(nodes); });
    return { dispose: function () {
        stopLeave(); stopSelect();
        for (const [name, native] of natives) { if (body[name] !== native) delete body[name]; }
        for (const forget of forgets.values()) forget();
        claimed.clear(); forgets.clear();
    } };
}

