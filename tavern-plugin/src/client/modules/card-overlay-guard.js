// A card frame can reach the DSH page through window.parent and mount a popup on
// <body>. Tavern cannot attribute that node to a conversation by itself, so the popup
// used to stay on screen after the player switched to another conversation. Nodes that
// a card frame (an about:srcdoc document) appends straight to <body> are remembered
// for the conversation that was open at that moment: they are hidden when the player
// leaves it, shown again on return, and removed when its resources are released.
// The conversation is guessed from the open one, so a popup that a background frame
// raises later is filed under whichever conversation is open then.
// Each card frame's inline scripts get their own `//# sourceURL=dsh-card-frame-N.js`, so a
// call stack (also in timers and after await) names the frame that made the call. The
// number maps to the conversation the frame belongs to. Scripts with a src, a non-classic
// type, or a sourceURL of their own are left as they are.
function tavernMarkCardFrameScripts(host, html, sessionId) {
    const frames = host.__dshTavernCardFrames || (host.__dshTavernCardFrames = { next: 0, sessions: new Map() });
    const id = ++frames.next;
    frames.sessions.set(id, sessionId);
    const marked = String(html).replace(/(<script\b([^>]*)>)([\s\S]*?)(<\/script\s*>)/gi, function (all, open, attributes, code, close) {
        if (/\bsrc\s*=/i.test(attributes) || /sourceURL=/.test(code)) return all;
        const type = /\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attributes);
        const kind = type ? String(type[1] ?? type[2] ?? type[3]).trim().toLowerCase() : "";
        if (kind && !/^(?:text|application)\/(?:javascript|ecmascript)$/.test(kind)) return all;
        if (!code.trim()) return all;
        return open + code + "\n//# sourceURL=dsh-card-frame-" + id + ".js\n" + close;
    });
    return { id: id, html: marked };
}
function tavernForgetCardFrame(host, id) {
    if (id && host.__dshTavernCardFrames) { host.__dshTavernCardFrames.sessions.delete(id); if (host.__dshTavernCardFrames.popups) host.__dshTavernCardFrames.popups.delete(id); }
}

// A card frame that has a popup on the page must stay alive while the popup is there.
function tavernCardFrameHasPopup(host, id) {
    const nodes = id && host.__dshTavernCardFrames && host.__dshTavernCardFrames.popups && host.__dshTavernCardFrames.popups.get(id);
    if (!nodes) return false;
    for (const node of Array.from(nodes)) { if (node.isConnected) return true; nodes.delete(node); }
    return false;
}

function createCardOverlayGuard(options) {
    const host = options.window, document = host.document, retention = options.retention;
    const body = document && document.body;
    const claimed = new Map(), forgets = new Map();
    if (!body) return { dispose: function () {} };
    const methods = ["appendChild", "append", "prepend", "insertBefore"];
    const natives = new Map();
    let lastFrameId = 0;
    // Returns null (not from a card frame), "" (a card frame, owner unknown) or the
    // conversation of the frame named in the stack.
    function cardFrameSession() {
        const ErrorType = host.Error, limit = ErrorType.stackTraceLimit;
        try {
            ErrorType.stackTraceLimit = 60;
            const stack = String(new ErrorType().stack);
            const named = /dsh-card-frame-(\d+)\.js/.exec(stack);
            lastFrameId = named ? Number(named[1]) : 0;
            if (named) return host.__dshTavernCardFrames?.sessions.get(Number(named[1])) || "";
            return /about:srcdoc/.test(stack) ? "" : null;
        }
        catch (_) { return null; }
        finally { ErrorType.stackTraceLimit = limit; }
    }
    function selectedSession() { return String(host.__dshTavernSelectedSessionId || ""); }
    function owned(node) {
        const owners = document.__dshTavernArtifactOwners;
        for (let current = node; current; current = current.parentNode) if (owners && owners.has(current)) return true;
        return false;
    }
    // Nodes the app itself marks (virtual ST DOM, parking, text colors...) are never a card's popup.
    function appMarked(node) {
        for (const name of node.getAttributeNames()) if (name.startsWith("data-dsh") || name.startsWith("data-tavern")) return true;
        return false;
    }
    function claim(sessionId, node) {
        if (!sessionId || !node || node.nodeType !== 1 || owned(node) || appMarked(node)) return;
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
            const owner = cardFrameSession();
            if (owner !== null) {
                const sessionId = owner || selectedSession();
                for (const node of Array.from(this.childNodes)) if (!before.has(node)) claim(sessionId, node);
                if (lastFrameId && host.__dshTavernCardFrames) {
                    const registry = host.__dshTavernCardFrames.popups || (host.__dshTavernCardFrames.popups = new Map());
                    let popups = registry.get(lastFrameId);
                    for (const node of Array.from(this.childNodes)) if (!before.has(node) && node.nodeType === 1 && !appMarked(node)) { if (!popups) registry.set(lastFrameId, popups = new Set()); popups.add(node); }
                }
                // A background conversation's frame raised it: keep it off the open one.
                if (sessionId !== selectedSession() && claimed.has(sessionId)) hide(claimed.get(sessionId));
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

