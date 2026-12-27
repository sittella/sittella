import Foundation

// Sandboxed document assembly, mirroring features/Apps/appDocument.ts and
// appTheme.ts. The injected SDK speaks the same protocol as the web iframe SDK
// but uses a WebKit script message port instead of window.parent.postMessage.

struct AppDocumentError: LocalizedError, Equatable {
  let message: String
  var errorDescription: String? { message }
}

enum AppDocumentBuilder {
  static let csp = [
    "default-src 'none'",
    "script-src 'unsafe-inline'",
    "style-src 'unsafe-inline'",
    "img-src data: blob:",
    "font-src data:",
    "media-src data: blob:",
    "connect-src 'none'",
    "frame-src 'none'",
    "child-src 'none'",
    "worker-src 'none'",
    "object-src 'none'",
    "manifest-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].joined(separator: "; ")

  /// Name of the only WebKit message handler exposed to app documents.
  static let portName = "sittellaApp"
  /// Non-writable function the host calls with one serialized envelope.
  static let receiverName = "__sittellaAppHost"

  static func escapeHTML(_ s: String) -> String {
    var out = ""
    for ch in s.unicodeScalars {
      switch ch {
      case "&", "<", ">", "\"", "'": out += "&#\(ch.value);"
      default: out.unicodeScalars.append(ch)
      }
    }
    return out
  }

  /// `serializeForScript`: JSON safe to embed inside an inline <script>.
  static func serializeForScript(_ value: JSON) -> String {
    value.appsText
      .replacingOccurrences(of: "<", with: "\\u003c")
      .replacingOccurrences(of: ">", with: "\\u003e")
      .replacingOccurrences(of: "&", with: "\\u0026")
      .replacingOccurrences(of: "\u{2028}", with: "\\u2028")
      .replacingOccurrences(of: "\u{2029}", with: "\\u2029")
  }

  static func isChannel(_ s: String) -> Bool {
    let b = Array(s.utf8)
    return (8...128).contains(b.count)
      && b.allSatisfy {
        (48...57).contains($0) || (65...90).contains($0) || (97...122).contains($0) || $0 == 95
          || $0 == 45
      }
  }

  static func sdkScript(
    channel: String, generation: Int, appearance: String, initialState: JSON,
    capture: String? = AppCaptureRuntimeSource.bundled
  ) throws -> String {
    let config: JSON = .object([
      "channel": .string(channel), "generation": .number(Double(generation)),
      "appearance": .string(appearance), "initialState": initialState,
      "sdkVersion": .string(AppBridgeProtocol.sdkVersion),
    ])
    let runtime = capture.flatMap(AppCaptureRuntimeSource.validate) ?? "null"
    let source = "\"use strict\";(\(sdkRuntime))(\(serializeForScript(config)),\(runtime));"
    let lower = source.lowercased()
    if lower.contains("</script") || lower.contains("<!--") {
      throw AppDocumentError(message: "SDK source contains unsafe sequence")
    }
    return source
  }

  /// Removes `^\uFEFF?\s*<!doctype[^>]*>` (case-insensitive) like the web builder.
  static func stripDoctype(_ html: String) -> String {
    var rest = Substring(html)
    if rest.unicodeScalars.first == "\u{FEFF}" { rest = rest.dropFirst() }
    let trimmed = rest.drop(while: { $0.isWhitespace })
    guard trimmed.lowercased().hasPrefix("<!doctype"), let close = trimmed.firstIndex(of: ">")
    else { return html }
    return String(trimmed[trimmed.index(after: close)...])
  }

  static func build(
    html: String, channel: String, generation: Int, appearance: String, tokens: [String: String],
    initialState: JSON, title: String?, capture: String? = AppCaptureRuntimeSource.bundled
  ) throws -> String {
    guard isChannel(channel) else { throw AppDocumentError(message: "invalid channel") }
    guard generation >= 0 else { throw AppDocumentError(message: "invalid generation") }
    let appearance = appearance == "dark" ? "dark" : "light"
    let script = try sdkScript(
      channel: channel, generation: generation, appearance: appearance, initialState: initialState,
      capture: capture)
    let titleTag = title.flatMap { $0.isEmpty ? nil : "<title>\(escapeHTML(AppsText.jsPrefix($0, 200)))</title>" } ?? ""
    let tokenCSS = AppTheme.serialize(tokens)
    if tokenCSS.contains("<") || tokenCSS.contains(">") || AppTheme.baseCSS.contains("<")
      || AppTheme.baseCSS.contains(">")
    {
      throw AppDocumentError(message: "theme styles contain unsafe sequence")
    }
    return "<!doctype html><html data-sittella-appearance=\"\(appearance)\" style=\"color-scheme:\(appearance)\"><head>"
      + "<meta http-equiv=\"Content-Security-Policy\" content=\"\(csp)\">"
      + "<meta name=\"referrer\" content=\"no-referrer\">"
      + "<meta charset=\"utf-8\">"
      + "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">"
      + "<meta name=\"color-scheme\" content=\"\(appearance)\">"
      + titleTag
      + "<style id=\"\(AppTheme.baseStyleID)\">\(AppTheme.baseCSS)</style>"
      + "<style id=\"\(AppTheme.tokensStyleID)\">\(tokenCSS)</style>"
      + "<script>\(script)</script>"
      + "</head>"
      + stripDoctype(html)
  }

  /// Self-contained SDK runtime (appSdkRuntime); `capture` is the web
  /// appCaptureRuntime or null, in which case capture requests are refused.
  static let sdkRuntime = #"""
function (config, capture) {
  var T = "sittella-app";
  var handlers = window.webkit && window.webkit.messageHandlers;
  var port = handlers ? handlers.sittellaApp : null;
  var pending = new Map();
  var listeners = new Map();
  var seq = 0;
  var appearance = config.appearance;
  var state = config.initialState;
  var stateRevision = -1;
  var stateEpoch = 0;
  var readyPromise = null;
  var contextTypes = new WeakMap();
  var proto = HTMLCanvasElement.prototype;
  var originalGetContext = proto.getContext;
  Object.defineProperty(proto, "getContext", {
    configurable: false,
    writable: false,
    value: function (type) {
      var ctx = originalGetContext.apply(this, arguments);
      if (ctx && !contextTypes.has(this)) contextTypes.set(this, String(type));
      return ctx;
    }
  });
  var isObj = function (v) { return typeof v === "object" && v !== null && !Array.isArray(v); };
  var acceptState = function (value, revision, epoch) {
    if (epoch === undefined) epoch = stateEpoch;
    if (typeof revision === "number" && Number.isSafeInteger(revision) && revision >= 0) {
      if (revision <= stateRevision) return false;
      stateRevision = revision;
    } else if (epoch !== stateEpoch) return false;
    state = value;
    stateEpoch += 1;
    return true;
  };
  var applyAppearance = function () {
    var root = document.documentElement;
    root.setAttribute("data-sittella-appearance", appearance);
    root.style.colorScheme = appearance;
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute("content", appearance);
  };
  applyAppearance();
  var TOKEN_NAME = /^--st-[a-z0-9-]{1,64}$/;
  var TOKEN_VALUE = /^[A-Za-z0-9 #%(),.\-_'"\/+*]{1,240}$/;
  var TOKEN_UNSAFE = /\/\*|\*\/|(?:url|image|image-set|cross-fade|element|expression|attr|src|env)\s*\(/i;
  var applyTokens = function (next) {
    if (!isObj(next)) return;
    var el = document.getElementById("sittella-app-theme-tokens");
    var sheet = el instanceof HTMLStyleElement ? el.sheet : null;
    var rule = sheet ? sheet.cssRules[0] : null;
    if (!(rule instanceof CSSStyleRule)) return;
    var accepted = new Map();
    Object.keys(next).forEach(function (name) {
      var value = next[name];
      if (!TOKEN_NAME.test(name) || typeof value !== "string") return;
      if (!TOKEN_VALUE.test(value) || TOKEN_UNSAFE.test(value)) return;
      accepted.set(name, value);
    });
    var owned = [];
    for (var i = 0; i < rule.style.length; i += 1) owned.push(rule.style.item(i));
    owned.forEach(function (name) { if (!accepted.has(name)) rule.style.removeProperty(name); });
    accepted.forEach(function (value, name) {
      if (rule.style.getPropertyValue(name).trim() !== value) rule.style.setProperty(name, value);
    });
  };
  var post = function (msg) {
    var env = { type: T, v: 1, channel: config.channel, generation: config.generation };
    Object.keys(msg).forEach(function (key) { env[key] = msg[key]; });
    var text;
    try { text = JSON.stringify(env); } catch (err) { return false; }
    if (typeof text !== "string" || !port) return false;
    port.postMessage(text);
    return true;
  };
  var emitLocal = function (name, payload) {
    var set = listeners.get(name);
    if (!set) return;
    Array.from(set).forEach(function (fn) {
      try { fn(payload); } catch (err) { setTimeout(function () { throw err; }); }
    });
  };
  var request = function (method, params) {
    seq += 1;
    var id = "c" + String(seq);
    return new Promise(function (resolve, reject) {
      pending.set(id, { resolve: resolve, reject: reject });
      if (!post({ kind: "request", id: id, method: method, params: params })) {
        pending.delete(id);
        reject(new Error("app request could not be sent"));
      }
    });
  };
  var receive = function (text) {
    var d;
    try { d = JSON.parse(text); } catch (err) { return; }
    if (!isObj(d) || d.type !== T || d.v !== 1) return;
    if (d.channel !== config.channel || d.generation !== config.generation) return;
    if (d.kind === "response" && typeof d.id === "string") {
      var p = pending.get(d.id);
      if (!p) return;
      pending.delete(d.id);
      if (d.ok === true) p.resolve(d.result);
      else {
        var e = isObj(d.error) ? d.error : {};
        var error = new Error(typeof e.message === "string" ? e.message : "app request failed");
        error.code = e.code;
        p.reject(error);
      }
      return;
    }
    if (d.kind === "notification" && typeof d.method === "string") {
      var params = isObj(d.params) ? d.params : {};
      if (d.method === "theme") {
        if (params.appearance === "light" || params.appearance === "dark") {
          appearance = params.appearance;
          applyAppearance();
          if ("tokens" in params) applyTokens(params.tokens);
          emitLocal("theme", { appearance: appearance });
        }
      } else if (d.method === "state") {
        if (acceptState(params.state, params.revision))
          emitLocal("state", { state: state, revision: params.revision });
      } else if (d.method === "data") {
        if (typeof params.name === "string") {
          emitLocal("data", { name: params.name, payload: params.payload });
          emitLocal("data:" + params.name, params.payload);
        }
      }
      return;
    }
    if (d.kind === "request" && typeof d.id === "string" && d.id.charAt(0) === "h") {
      var id = d.id;
      if (d.method === "capture" && typeof capture === "function") {
        Promise.resolve().then(function () { return capture(d.params, { contextTypes: contextTypes }); }).then(
          function (result) {
            if (!post({ kind: "response", id: id, ok: true, result: result }))
              post({ kind: "response", id: id, ok: false, error: { code: "capture_failed", message: "capture result could not be sent" } });
          },
          function (err) {
            post({ kind: "response", id: id, ok: false, error: { code: "capture_failed", message: String(err instanceof Error ? err.message : err) } });
          });
      } else {
        post({ kind: "response", id: id, ok: false, error: { code: "unsupported", message: "unknown host request" } });
      }
    }
  };
  Object.defineProperty(window, "__sittellaAppHost", { value: receive, configurable: false, writable: false, enumerable: false });
  var ready = function () {
    if (!readyPromise) {
      var epoch = stateEpoch;
      readyPromise = request("ready", { sdkVersion: config.sdkVersion }).then(function (r) {
        if (isObj(r)) {
          if (r.appearance === "light" || r.appearance === "dark") {
            appearance = r.appearance;
            applyAppearance();
          }
          if ("tokens" in r) applyTokens(r.tokens);
          if ("state" in r) acceptState(r.state, r.revision, epoch);
        }
        return r;
      });
    }
    return readyPromise;
  };
  var api = Object.freeze({
    version: config.sdkVersion,
    ready: ready,
    get appearance() { return appearance; },
    get state() { return state; },
    getState: function () {
      return ready().then(function () {
        var epoch = stateEpoch;
        return request("state.get", {}).then(function (r) {
          var value = isObj(r) && "state" in r ? r.state : r;
          acceptState(value, isObj(r) ? r.revision : undefined, epoch);
          return state;
        });
      });
    },
    setState: function (next) {
      return ready().then(function () {
        var epoch = stateEpoch;
        return request("state.set", { state: next }).then(function (r) {
          acceptState(isObj(r) && "state" in r ? r.state : next, isObj(r) ? r.revision : undefined, epoch);
          return r;
        });
      });
    },
    emit: function (name, payload) {
      return ready().then(function () { return request("event.emit", { name: name, payload: payload }); });
    },
    stageContext: function (text, label) {
      return ready().then(function () {
        return request("context.stage", label === undefined ? { text: text } : { text: text, label: label });
      });
    },
    requestAction: function (name, payload) {
      return ready().then(function () { return request("action.request", { name: name, payload: payload }); });
    },
    on: function (name, handler) {
      var set = listeners.get(name);
      if (!set) { set = new Set(); listeners.set(name, set); }
      set.add(handler);
      return function () { set.delete(handler); };
    },
    off: function (name, handler) {
      var set = listeners.get(name);
      if (set) set.delete(handler);
    }
  });
  Object.defineProperty(window, "sittellaApp", { value: api, configurable: false, writable: false, enumerable: true });
  ready().catch(function () { return undefined; });
}
"""#
}

/// Allowlisted `--st-*` theme tokens and zero-specificity base styles (appTheme.ts).
enum AppTheme {
  static let tokensStyleID = "sittella-app-theme-tokens"
  static let baseStyleID = "sittella-app-theme-base"
  static let maxValueChars = 240

  static let tokenNames: [String] = [
    "--st-bg", "--st-color-fg", "--st-color-muted", "--st-color-faint", "--st-surface-1",
    "--st-surface-2", "--st-surface-3", "--st-surface-overlay", "--st-scrim", "--st-border",
    "--st-border-strong", "--st-color-accent", "--st-color-accent-soft", "--st-color-info",
    "--st-selected-bg", "--st-selected-border", "--st-selected-fg", "--st-color-success",
    "--st-color-warning", "--st-color-danger", "--st-color-success-soft",
    "--st-color-warning-soft", "--st-color-danger-soft", "--st-focus-ring", "--st-focus-ring-w",
    "--st-focus-ring-offset", "--st-chart-1", "--st-chart-2", "--st-chart-3", "--st-chart-4",
    "--st-chart-5", "--st-chart-6", "--st-chart-7", "--st-chart-8", "--st-chart-grid",
    "--st-chart-axis", "--st-radius-chip", "--st-radius-ctl", "--st-radius-card",
    "--st-radius-pill", "--st-space-2xs", "--st-space-xs", "--st-space-1", "--st-space-2",
    "--st-space-3", "--st-space-4", "--st-space-5", "--st-space-6", "--st-text-1", "--st-text-2",
    "--st-text-3", "--st-text-4", "--st-text-5", "--st-line-1", "--st-line-2", "--st-line-3",
    "--st-line-4", "--st-line-5", "--st-weight-regular", "--st-weight-medium",
    "--st-weight-semibold", "--st-weight-bold", "--st-font-ui", "--st-font-mono",
    "--st-control-h", "--st-control-h-sm", "--st-control-h-lg", "--st-hairline",
  ]
  static let ambientNames = ["--st-app-font-family", "--st-app-font-size", "--st-app-line-height"]
  static let allowedNames = tokenNames + ambientNames

  static func isSafeValue(_ value: String) -> Bool {
    guard !value.isEmpty, AppsText.jsLength(value) <= maxValueChars else { return false }
    let allowed = Set("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 #%(),.-_'\"/+*".unicodeScalars)
    guard value.unicodeScalars.allSatisfy({ allowed.contains($0) }) else { return false }
    if value.contains("/*") || value.contains("*/") { return false }
    let lower = value.lowercased()
    for name in ["url", "image", "image-set", "cross-fade", "element", "expression", "attr", "src", "env"] {
      var search = lower[...]
      while let range = search.range(of: name) {
        let after = search[range.upperBound...].drop(while: { $0.isWhitespace })
        if after.first == "(" { return false }
        search = search[range.upperBound...]
      }
    }
    if value.filter({ $0 == "\"" }).count % 2 != 0 { return false }
    if value.filter({ $0 == "'" }).count % 2 != 0 { return false }
    var depth = 0
    for ch in value {
      if ch == "(" { depth += 1 } else if ch == ")" { depth -= 1 }
      if depth < 0 { return false }
    }
    return depth == 0
  }

  static func sanitize(_ input: [String: String]) -> [String: String] {
    var out: [String: String] = [:]
    let allowed = Set(allowedNames)
    for (name, raw) in input where allowed.contains(name) {
      let value = raw.trimmingCharacters(in: .whitespacesAndNewlines)
      if isSafeValue(value) { out[name] = value }
    }
    return out
  }

  static func serialize(_ tokens: [String: String]) -> String {
    let safe = sanitize(tokens)
    return ":root{" + allowedNames.compactMap { name in safe[name].map { "\(name):\($0);" } }.joined() + "}"
  }

  static func json(_ tokens: [String: String]) -> JSON {
    .object(sanitize(tokens).mapValues { .string($0) })
  }

  static let baseCSS = [
    ":where(*,*::before,*::after){box-sizing:border-box}",
    ":where(html){height:100%;background:var(--st-bg,Canvas);color:var(--st-color-fg,CanvasText);"
      + "font-family:var(--st-app-font-family,var(--st-font-ui,system-ui,sans-serif));"
      + "font-size:var(--st-app-font-size,var(--st-text-2));"
      + "line-height:var(--st-app-line-height,var(--st-line-2));"
      + "-webkit-text-size-adjust:100%;text-size-adjust:100%}",
    ":where(body){margin:0;min-height:100%;padding:0;overflow-wrap:anywhere}",
    ":where(.sittella-app-content){padding:var(--st-app-content-padding,var(--st-space-3))}",
    ":where(html){--st-app-scrollbar-size:var(--st-space-2);"
      + "--st-app-scrollbar-thumb:var(--st-border-strong);--st-app-scrollbar-track:var(--st-bg);"
      + "--st-app-scrollbar-thumb-hover:var(--st-color-faint)}",
    ":where(*){scrollbar-width:thin;scrollbar-color:var(--st-app-scrollbar-thumb) var(--st-app-scrollbar-track)}",
    ":where(*):where(:hover){scrollbar-color:var(--st-app-scrollbar-thumb-hover) var(--st-app-scrollbar-track)}",
    ":where(*)::-webkit-scrollbar{width:var(--st-app-scrollbar-size);height:var(--st-app-scrollbar-size)}",
    ":where(*)::-webkit-scrollbar-track,:where(*)::-webkit-scrollbar-corner{background:var(--st-app-scrollbar-track)}",
    ":where(*)::-webkit-scrollbar-thumb{background:var(--st-app-scrollbar-thumb);border-radius:var(--st-radius-pill)}",
    ":where(*)::-webkit-scrollbar-thumb:hover{background:var(--st-app-scrollbar-thumb-hover)}",
    ":where(h1,h2,h3,h4,h5,h6){margin:0 0 var(--st-space-2);font-weight:var(--st-weight-semibold)}",
    ":where(h1){font-size:var(--st-text-5);line-height:var(--st-line-5)}",
    ":where(h2){font-size:var(--st-text-4);line-height:var(--st-line-4)}",
    ":where(h3){font-size:var(--st-text-3);line-height:var(--st-line-3)}",
    ":where(h4,h5,h6){font-size:var(--st-text-2);line-height:var(--st-line-2)}",
    ":where(p,ul,ol,dl,blockquote,figure,table,pre){margin:0 0 var(--st-space-3)}",
    ":where(small){font-size:var(--st-text-1);line-height:var(--st-line-1)}",
    ":where(a){color:var(--st-color-accent,LinkText);text-underline-offset:2px}",
    ":where(code,kbd,samp,pre){font-family:var(--st-font-mono,monospace);font-size:var(--st-text-1)}",
    ":where(pre){padding:var(--st-space-2) var(--st-space-3);background:var(--st-surface-2);"
      + "border:var(--st-hairline) solid var(--st-border);border-radius:var(--st-radius-ctl);overflow:auto}",
    ":where(hr){border:0;border-top:var(--st-hairline) solid var(--st-border);margin:var(--st-space-3) 0}",
    ":where(table){border-collapse:collapse;width:100%}",
    ":where(th,td){padding:var(--st-space-1) var(--st-space-2);text-align:start;"
      + "border-bottom:var(--st-hairline) solid var(--st-border)}",
    ":where(th){color:var(--st-color-muted);font-weight:var(--st-weight-medium)}",
    ":where(button,input,select,textarea){font:inherit;color:inherit;margin:0}",
    ":where(button,input,select,textarea):where(:not([type=checkbox],[type=radio],[type=range],[type=color])){"
      + "min-height:var(--st-control-h);border:var(--st-hairline) solid var(--st-border);"
      + "border-radius:var(--st-radius-ctl);background:var(--st-surface-1)}",
    ":where(input,select,textarea,progress,meter){max-width:100%;min-width:0}",
    ":where(input:not([type=checkbox],[type=radio],[type=range],[type=color]),select,textarea){padding:var(--st-space-1) var(--st-space-2)}",
    ":where(input[type=checkbox],input[type=radio]){padding:0;vertical-align:middle}",
    ":where(input[type=range]){padding:0;vertical-align:middle;cursor:pointer}",
    ":where(input[type=file])::file-selector-button{font:inherit;color:inherit;"
      + "padding:var(--st-space-1) var(--st-space-2);margin-inline-end:var(--st-space-2);"
      + "border:var(--st-hairline) solid var(--st-border);border-radius:var(--st-radius-chip);"
      + "background:var(--st-surface-2);cursor:pointer}",
    ":where(progress,meter){vertical-align:middle;accent-color:var(--st-color-accent)}",
    ":where(progress)::-webkit-progress-bar{background:var(--st-surface-2);border-radius:var(--st-radius-pill)}",
    ":where(progress)::-webkit-progress-value{background:var(--st-color-accent);border-radius:var(--st-radius-pill)}",
    ":where(progress)::-moz-progress-bar{background:var(--st-color-accent);border-radius:var(--st-radius-pill)}",
    ":where(summary){cursor:pointer;font-weight:var(--st-weight-medium)}",
    ":where(summary)::marker{color:var(--st-color-muted)}",
    ":where(textarea){min-height:calc(var(--st-control-h) * 2);resize:vertical}",
    ":where(button){padding:0 var(--st-space-3);background:var(--st-surface-2);cursor:pointer;"
      + "font-weight:var(--st-weight-medium)}",
    ":where(button:hover:not(:disabled)){background:var(--st-surface-3);border-color:var(--st-border-strong)}",
    ":where(button:disabled,input:disabled,select:disabled,textarea:disabled){color:var(--st-color-faint);cursor:not-allowed}",
    ":where(input,textarea)::placeholder{color:var(--st-color-faint)}",
    ":where(input[type=checkbox],input[type=radio],input[type=range],progress){accent-color:var(--st-color-accent)}",
    ":where(:focus-visible){outline:var(--st-focus-ring-w) solid var(--st-focus-ring);outline-offset:var(--st-focus-ring-offset)}",
    "::selection{background:var(--st-color-accent-soft)}",
  ].joined()
}
