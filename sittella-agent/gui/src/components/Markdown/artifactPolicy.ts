import { wrapArtifactHtml } from "./renderUtils";

export const REVIEW_PAGE_MAX_HEIGHT = 60_000;

export const REVIEW_ARTIFACT_CSP =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src 'none'; media-src data:; connect-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'; navigate-to 'none'";

export const REVIEW_THEME_TOKENS = [
  "--st-color-fg",
  "--st-color-muted",
  "--st-color-accent",
  "--st-color-accent-soft",
  "--st-color-danger",
  "--st-color-danger-soft",
  "--st-color-success",
  "--st-color-success-soft",
  "--st-color-warning",
  "--st-surface-1",
  "--st-surface-2",
  "--st-border",
  "--st-font-ui",
  "--st-font-mono",
  "--st-text-2",
  "--st-line-2",
  "--st-weight-medium",
  "--st-control-h",
  "--st-radius-ctl",
  "--st-space-2",
  "--st-space-3",
] as const;

export type ReviewThemeToken = (typeof REVIEW_THEME_TOKENS)[number];
export type ReviewArtifactTheme = {
  appearance: "dark" | "light";
  tokens: Partial<Record<ReviewThemeToken, string>>;
  reducedMotion: boolean;
};

export function reviewThemePayload(theme: ReviewArtifactTheme) {
  return {
    appearance: theme.appearance,
    reducedMotion: theme.reducedMotion,
    tokens: Object.fromEntries(
      REVIEW_THEME_TOKENS.flatMap((name) => {
        const value = theme.tokens[name];
        return typeof value === "string" && !/url\s*\(/i.test(value)
          ? [[name, value]]
          : [];
      }),
    ),
  };
}

export function reviewArtifactHtml(
  code: string,
  channel = "",
  allowRevealAnchor = false,
  page = false,
): string {
  const doc = new DOMParser().parseFromString(
    wrapArtifactHtml(code),
    "text/html",
  );
  doc.querySelectorAll("base, meta").forEach((node) => {
    if (
      node.tagName.toLowerCase() === "base" ||
      node.getAttribute("http-equiv")?.trim().toLowerCase() === "refresh"
    )
      node.remove();
  });
  doc.querySelectorAll("a, area").forEach((node) => {
    const href = node.getAttribute("href");
    if (href && !href.startsWith("#")) node.removeAttribute("href");
    node.removeAttribute("target");
    node.removeAttribute("download");
  });
  doc
    .querySelectorAll(
      "script[data-sittella-artifact], script[data-sittella-artifact-bootstrap]",
    )
    .forEach((node) => {
      node.textContent = (node.textContent ?? "").replace(
        /type: 'sittella-artifact-/g,
        `channel: ${JSON.stringify(channel)}, type: 'sittella-artifact-`,
      );
    });
  const style = doc.createElement("style");
  style.textContent = `
:where(html) { color-scheme: light dark; }
html { font-family: var(--st-font-ui); font-size: var(--st-text-2); line-height: var(--st-line-2); color: var(--st-color-fg); }
html body { margin: 0; background: transparent; color: var(--st-color-fg); font-family: var(--st-font-ui); font-size: var(--st-text-2); line-height: var(--st-line-2); }
:where(button, input, select, textarea) { box-sizing: border-box; font: inherit; color: inherit; background: var(--st-surface-1); border: 1px solid var(--st-border); border-radius: var(--st-radius-ctl); }
:where(input:not([type=checkbox]):not([type=radio]), select) { height: var(--st-control-h); padding: 0 var(--st-space-2); }
:where(button) { min-height: var(--st-control-h); padding: var(--st-space-1) var(--st-space-2); font-weight: var(--st-weight-medium); cursor: pointer; }
:where(a) { color: var(--st-color-accent); }
:where(code, pre) { font-family: var(--st-font-mono); }
html[data-sittella-reduced-motion=true] *, html[data-sittella-reduced-motion=true] *::before, html[data-sittella-reduced-motion=true] *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
sittella-slot { display: block; margin: var(--st-space-3) 0; }
.st-insert { border: 1px solid var(--st-border); border-radius: var(--st-radius-ctl); overflow: hidden; background: var(--st-surface-1); }
.st-insert-head { display: flex; align-items: center; justify-content: space-between; gap: var(--st-space-2); padding: var(--st-space-2) var(--st-space-3); border-bottom: 1px solid var(--st-border); background: var(--st-surface-2); color: var(--st-color-muted); font-family: var(--st-font-mono); font-size: 0.85em; }
.st-insert-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.st-insert-actions { display: flex; flex: none; gap: var(--st-space-2); }
.st-insert-actions button { min-height: 0; padding: 0 var(--st-space-2); font-size: 0.95em; }
.st-insert-body { overflow-x: auto; overflow-y: hidden; font-family: var(--st-font-mono); font-size: 0.85em; line-height: 1.55; }
.st-line { display: flex; min-width: max-content; white-space: pre; }
.st-line-n { flex: none; min-width: 4ch; padding: 0 var(--st-space-2); text-align: right; color: var(--st-color-muted); user-select: none; }
.st-line-t { flex: auto; padding-right: var(--st-space-3); }
.st-line[data-kind=add] { background: var(--st-color-success-soft); }
.st-line[data-kind=del] { background: var(--st-color-danger-soft); }
.st-line[data-kind=gap] { background: var(--st-surface-2); color: var(--st-color-muted); }
.st-line[data-hl=true] { background: var(--st-color-accent-soft); box-shadow: inset 3px 0 0 var(--st-color-accent); }
.st-tok-k { color: var(--st-color-accent); }
.st-tok-s { color: var(--st-color-success); }
.st-tok-n { color: var(--st-color-warning); }
.st-tok-c { color: var(--st-color-muted); font-style: italic; }
`;
  if (page)
    style.textContent += `html { overflow-y: hidden !important; }
@media (min-height: ${REVIEW_PAGE_MAX_HEIGHT}px) { html { overflow-y: auto !important; } }
`;
  doc.head.append(style);
  const bridge = doc.createElement("script");
  bridge.textContent = `(function() {
    var channel = ${JSON.stringify(channel)};
    var names = ${JSON.stringify(REVIEW_THEME_TOKENS)};
    window.addEventListener('message', function(event) {
      var d = event.data;
      if (event.source !== parent || !d || d.channel !== channel || d.type !== 'sittella-review-theme') return;
      var t = d.theme;
      if (!t || (t.appearance !== 'light' && t.appearance !== 'dark')) return;
      document.documentElement.dataset.sittellaTheme = t.appearance;
      document.documentElement.dataset.sittellaReducedMotion = String(t.reducedMotion === true);
      names.forEach(function(name) {
        var value = t.tokens && t.tokens[name];
        if (typeof value === 'string' && !/url\\s*\\(/i.test(value)) document.documentElement.style.setProperty(name, value);
      });
    });
    document.addEventListener('click', function(event) {
      var link = event.target.closest && event.target.closest('a, area');
      if (link && !(link.getAttribute('href') || '').startsWith('#')) event.preventDefault();
    }, true);
    ${
      page
        ? `
    var previews = [];
    var rendered = new WeakMap();
    function action(kind, id) {
      if (typeof id === 'string' && id.length <= 256) parent.postMessage({type: 'sittella-review-block-action', channel: channel, action: kind, id: id}, '*');
    }
    function wanted(spec) {
      var set = {};
      String(spec || '').split(',').forEach(function(part) {
        var m = /^\\s*L?(\\d+)(?:\\s*[-:]\\s*L?(\\d+))?\\s*$/i.exec(part);
        if (!m) return;
        var a = Number(m[1]), b = Number(m[2] || m[1]);
        for (var n = a; n <= b && n - a < 2000; n++) set[n] = true;
      });
      return set;
    }
    function paint(slot) {
      var set = wanted(slot.getAttribute('data-highlight'));
      slot.querySelectorAll('.st-line').forEach(function(line) {
        var on = line.getAttribute('data-kind') !== 'del' && set[Number(line.getAttribute('data-n'))] === true;
        line.setAttribute('data-hl', String(on));
      });
    }
    function find(id) {
      var found = [];
      document.querySelectorAll('sittella-slot').forEach(function(slot) { if (slot.getAttribute('data-block') === id) found.push(slot); });
      return found;
    }
    window.sittellaReview = Object.freeze({
      revealBlock: function(id) { action('reveal', id); },
      reveal: function(id) { action('reveal', id); },
      commentBlock: function(id) { action('comment', id); },
      highlight: function(id, lines) {
        find(String(id)).forEach(function(slot) {
          slot.setAttribute('data-highlight', String(lines == null ? '' : lines).slice(0, 512));
          paint(slot);
        });
      }
    });
    function slots() {
      var seen = new Set();
      document.querySelectorAll('sittella-slot').forEach(function(slot) {
        var id = slot.getAttribute('data-block');
        var matches = previews.filter(function(p) { return p.id === id; });
        var p = matches.length === 1 && !seen.has(id) ? matches[0] : null;
        seen.add(id);
        var signature = JSON.stringify(p);
        if (rendered.get(slot) === signature) return;
        rendered.set(slot, signature);
        slot.replaceChildren();
        var box = document.createElement('div');
        box.className = 'st-insert';
        var head = document.createElement('div');
        head.className = 'st-insert-head';
        var title = document.createElement('span');
        title.className = 'st-insert-title';
        title.textContent = slot.getAttribute('data-title') || (p ? p.title : 'Block unavailable (unknown or duplicate slot)');
        head.append(title);
        var body = document.createElement('div');
        body.className = 'st-insert-body';
        if (p && Array.isArray(p.lines)) {
          p.lines.forEach(function(item) {
            var line = document.createElement('div');
            line.className = 'st-line';
            line.setAttribute('data-kind', item.kind);
            if (item.n != null) line.setAttribute('data-n', String(item.n));
            var n = document.createElement('span');
            n.className = 'st-line-n';
            n.textContent = item.n == null ? '' : String(item.n);
            var t = document.createElement('span');
            t.className = 'st-line-t';
            t.textContent = item.kind === 'add' ? '+ ' : item.kind === 'del' ? '- ' : item.kind === 'gap' ? '' : '  ';
            if (Array.isArray(item.tokens)) {
              item.tokens.forEach(function(token) {
                if (!Array.isArray(token) || typeof token[1] !== 'string') return;
                var span = document.createElement('span');
                if (/^[kscn]$/.test(token[0])) span.className = 'st-tok-' + token[0];
                span.textContent = token[1];
                t.append(span);
              });
            } else {
              t.append(String(item.text));
            }
            line.append(n, t);
            body.append(line);
          });
        } else {
          var pre = document.createElement('pre');
          pre.style.cssText = 'margin:0;padding:var(--st-space-2) var(--st-space-3);white-space:pre-wrap';
          pre.textContent = p ? p.text : 'No registered preview is available.';
          body.append(pre);
        }
        if (p && p.available) {
          var actions = document.createElement('span');
          actions.className = 'st-insert-actions';
          ['reveal', 'comment'].forEach(function(kind) {
            var button = document.createElement('button');
            button.type = 'button';
            button.textContent = kind === 'reveal' ? 'Open' : 'Comment';
            button.onclick = function() { action(kind, id); };
            actions.append(button);
          });
          head.append(actions);
        }
        box.append(head, body);
        slot.append(box);
        paint(slot);
      });
    }
    window.addEventListener('message', function(event) {
      var d = event.data;
      if (event.source !== parent || !d || d.channel !== channel || d.type !== 'sittella-review-page-data' || !Array.isArray(d.previews)) return;
      previews = d.previews;
      slots();
    });
    document.addEventListener('DOMContentLoaded', function() {
      new MutationObserver(slots).observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:['data-block']});
      slots();
    });
    `
        : ""
    }
    ${
      allowRevealAnchor && !page
        ? `window.sittellaReview = Object.freeze({revealAnchor: function(index) {
      if (Number.isSafeInteger(index) && index >= 0) parent.postMessage({type: 'sittella-review-reveal-anchor', channel: channel, index: index}, '*');
    }});`
        : ""
    }
  })();`;
  doc.head.prepend(bridge);
  const policy = doc.createElement("meta");
  policy.httpEquiv = "Content-Security-Policy";
  policy.content = REVIEW_ARTIFACT_CSP;
  doc.head.prepend(policy);
  const html = "<!doctype html>" + doc.documentElement.outerHTML;
  if (!page) return html;
  // Only trusted relay code inhabits the outer opaque document. Its frame-src
  // policy also governs self-navigation of the authored child frame.
  const inner = JSON.stringify(html).replace(/</g, "\\u003c");
  const relayChannel = JSON.stringify(channel).replace(/</g, "\\u003c");
  return `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${REVIEW_ARTIFACT_CSP}"><style>html,body{margin:0;overflow:hidden;background:transparent}iframe{display:block;width:100%;border:0}</style></head><body><iframe sandbox="allow-scripts" referrerpolicy="no-referrer" title="Authored review page"></iframe><script>(function(){
    var channel=${relayChannel};
    var frame=document.querySelector('iframe');
    var pending={};
    frame.addEventListener('load',function(){ Object.keys(pending).forEach(function(type){frame.contentWindow.postMessage(pending[type],'*');}); });
    window.addEventListener('message',function(event){
      var d=event.data;
      if(!d || d.channel!==channel) return;
      if(event.source===parent){ if(d.type!=='sittella-review-theme' && d.type!=='sittella-review-page-data') return; pending[d.type]=d; frame.contentWindow.postMessage(d,'*'); return; }
      if(event.source!==frame.contentWindow) return;
      if(d.type==='sittella-artifact-resize' && typeof d.height==='number' && Number.isFinite(d.height)) frame.style.height=Math.max(1,Math.min(${REVIEW_PAGE_MAX_HEIGHT},d.height))+'px';
      if(['sittella-artifact-resize','sittella-artifact-error','sittella-review-block-action'].indexOf(d.type)!==-1) parent.postMessage(d,'*');
    });
    frame.srcdoc=${inner};
  })();</script></body></html>`;
}
