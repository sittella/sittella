export const APP_THEME_TOKENS_STYLE_ID = "sittella-app-theme-tokens";
export const APP_THEME_BASE_STYLE_ID = "sittella-app-theme-base";

export const APP_THEME_TOKEN_NAMES: readonly string[] = [
  "--st-bg",
  "--st-color-fg",
  "--st-color-muted",
  "--st-color-faint",
  "--st-surface-1",
  "--st-surface-2",
  "--st-surface-3",
  "--st-surface-overlay",
  "--st-scrim",
  "--st-border",
  "--st-border-strong",
  "--st-color-accent",
  "--st-color-accent-soft",
  "--st-color-info",
  "--st-selected-bg",
  "--st-selected-border",
  "--st-selected-fg",
  "--st-color-success",
  "--st-color-warning",
  "--st-color-danger",
  "--st-color-success-soft",
  "--st-color-warning-soft",
  "--st-color-danger-soft",
  "--st-focus-ring",
  "--st-focus-ring-w",
  "--st-focus-ring-offset",
  "--st-chart-1",
  "--st-chart-2",
  "--st-chart-3",
  "--st-chart-4",
  "--st-chart-5",
  "--st-chart-6",
  "--st-chart-7",
  "--st-chart-8",
  "--st-chart-grid",
  "--st-chart-axis",
  "--st-radius-chip",
  "--st-radius-ctl",
  "--st-radius-card",
  "--st-radius-pill",
  "--st-space-2xs",
  "--st-space-xs",
  "--st-space-1",
  "--st-space-2",
  "--st-space-3",
  "--st-space-4",
  "--st-space-5",
  "--st-space-6",
  "--st-text-1",
  "--st-text-2",
  "--st-text-3",
  "--st-text-4",
  "--st-text-5",
  "--st-line-1",
  "--st-line-2",
  "--st-line-3",
  "--st-line-4",
  "--st-line-5",
  "--st-weight-regular",
  "--st-weight-medium",
  "--st-weight-semibold",
  "--st-weight-bold",
  "--st-font-ui",
  "--st-font-mono",
  "--st-control-h",
  "--st-control-h-sm",
  "--st-control-h-lg",
  "--st-hairline",
];

// Resolved ambient typography of the hosting pane (not tokens in the host).
export const APP_THEME_AMBIENT: Readonly<Record<string, string>> = {
  "--st-app-font-family": "font-family",
  "--st-app-font-size": "font-size",
  "--st-app-line-height": "line-height",
};

export const APP_THEME_ALLOWED_NAMES: readonly string[] = [
  ...APP_THEME_TOKEN_NAMES,
  ...Object.keys(APP_THEME_AMBIENT),
];
const ALLOWED = new Set(APP_THEME_ALLOWED_NAMES);

export type AppThemeTokens = Record<string, string>;

export const APP_THEME_MAX_VALUE_CHARS = 240;
// No `;{}<>\@!:` or newlines, so a value cannot leave its declaration.
const SAFE_VALUE_RE = /^[A-Za-z0-9 #%(),.\-_'"/+*]+$/;
const UNSAFE_FUNCTION_RE =
  /(?:url|image|image-set|cross-fade|element|expression|attr|src|env)\s*\(/i;

export function isSafeAppThemeValue(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value.length === 0 || value.length > APP_THEME_MAX_VALUE_CHARS)
    return false;
  if (!SAFE_VALUE_RE.test(value)) return false;
  if (value.includes("/*") || value.includes("*/")) return false;
  if (UNSAFE_FUNCTION_RE.test(value)) return false;
  if ((value.split('"').length - 1) % 2 !== 0) return false;
  if ((value.split("'").length - 1) % 2 !== 0) return false;
  let depth = 0;
  for (const ch of value) {
    if (ch === "(") depth += 1;
    else if (ch === ")") depth -= 1;
    if (depth < 0) return false;
  }
  return depth === 0;
}

export function sanitizeAppThemeTokens(input: unknown): AppThemeTokens {
  const out: AppThemeTokens = {};
  if (typeof input !== "object" || input === null || Array.isArray(input))
    return out;
  for (const [name, raw] of Object.entries(input)) {
    if (!ALLOWED.has(name) || typeof raw !== "string") continue;
    const value = raw.trim();
    if (isSafeAppThemeValue(value)) out[name] = value;
  }
  return out;
}

export function serializeAppThemeTokens(tokens: AppThemeTokens): string {
  const safe = sanitizeAppThemeTokens(tokens);
  const body = APP_THEME_ALLOWED_NAMES.filter((name) => name in safe)
    .map((name) => `${name}:${safe[name]};`)
    .join("");
  return `:root{${body}}`;
}

export function readAppThemeTokens(element: Element | null): AppThemeTokens {
  if (typeof window === "undefined") return {};
  const target = element ?? document.documentElement;
  const style = window.getComputedStyle(target);
  const raw: AppThemeTokens = {};
  for (const name of APP_THEME_TOKEN_NAMES) {
    const value = style.getPropertyValue(name);
    if (value) raw[name] = value;
  }
  for (const [name, property] of Object.entries(APP_THEME_AMBIENT)) {
    const value = style.getPropertyValue(property);
    if (value) raw[name] = value;
  }
  return sanitizeAppThemeTokens(raw);
}

export function sameAppThemeTokens(a: AppThemeTokens, b: AppThemeTokens) {
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length && keys.every((k) => a[k] === b[k])
  );
}

// Zero-specificity defaults mirroring styles/base.css; authored CSS wins.
// The iframe is the viewport: no ambient body inset or overflow clamp. Document
// apps may opt into .sittella-app-content (on body or a wrapper); full-height apps
// own their inner padding and scroll regions. A header plus 100vh still exceeds
// the viewport: use a shrinking flex/grid track for the remaining space instead.
export const APP_THEME_BASE_CSS = [
  ":where(*,*::before,*::after){box-sizing:border-box}",
  ":where(html){height:100%;background:var(--st-bg,Canvas);color:var(--st-color-fg,CanvasText);" +
    "font-family:var(--st-app-font-family,var(--st-font-ui,system-ui,sans-serif));" +
    "font-size:var(--st-app-font-size,var(--st-text-2));" +
    "line-height:var(--st-app-line-height,var(--st-line-2));" +
    "-webkit-text-size-adjust:100%;text-size-adjust:100%}",
  ":where(body){margin:0;min-height:100%;padding:0;overflow-wrap:anywhere}",
  ":where(.sittella-app-content){padding:var(--st-app-content-padding,var(--st-space-3))}",
  ":where(html){--st-app-scrollbar-size:var(--st-space-2);" +
    "--st-app-scrollbar-thumb:var(--st-border-strong);--st-app-scrollbar-track:var(--st-bg);" +
    "--st-app-scrollbar-thumb-hover:var(--st-color-faint)}",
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
  ":where(pre){padding:var(--st-space-2) var(--st-space-3);background:var(--st-surface-2);" +
    "border:var(--st-hairline) solid var(--st-border);border-radius:var(--st-radius-ctl);overflow:auto}",
  ":where(hr){border:0;border-top:var(--st-hairline) solid var(--st-border);margin:var(--st-space-3) 0}",
  ":where(table){border-collapse:collapse;width:100%}",
  ":where(th,td){padding:var(--st-space-1) var(--st-space-2);text-align:start;" +
    "border-bottom:var(--st-hairline) solid var(--st-border)}",
  ":where(th){color:var(--st-color-muted);font-weight:var(--st-weight-medium)}",
  ":where(button,input,select,textarea){font:inherit;color:inherit;margin:0}",
  ":where(button,input,select,textarea):where(:not([type=checkbox],[type=radio],[type=range],[type=color])){" +
    "min-height:var(--st-control-h);border:var(--st-hairline) solid var(--st-border);" +
    "border-radius:var(--st-radius-ctl);background:var(--st-surface-1)}",
  ":where(input,select,textarea,progress,meter){max-width:100%;min-width:0}",
  ":where(input:not([type=checkbox],[type=radio],[type=range],[type=color]),select,textarea){padding:var(--st-space-1) var(--st-space-2)}",
  ":where(input[type=checkbox],input[type=radio]){padding:0;vertical-align:middle}",
  ":where(input[type=range]){padding:0;vertical-align:middle;cursor:pointer}",
  ":where(input[type=file])::file-selector-button{font:inherit;color:inherit;" +
    "padding:var(--st-space-1) var(--st-space-2);margin-inline-end:var(--st-space-2);" +
    "border:var(--st-hairline) solid var(--st-border);border-radius:var(--st-radius-chip);" +
    "background:var(--st-surface-2);cursor:pointer}",
  ":where(progress,meter){vertical-align:middle;accent-color:var(--st-color-accent)}",
  ":where(progress)::-webkit-progress-bar{background:var(--st-surface-2);border-radius:var(--st-radius-pill)}",
  ":where(progress)::-webkit-progress-value{background:var(--st-color-accent);border-radius:var(--st-radius-pill)}",
  ":where(progress)::-moz-progress-bar{background:var(--st-color-accent);border-radius:var(--st-radius-pill)}",
  ":where(summary){cursor:pointer;font-weight:var(--st-weight-medium)}",
  ":where(summary)::marker{color:var(--st-color-muted)}",
  ":where(textarea){min-height:calc(var(--st-control-h) * 2);resize:vertical}",
  ":where(button){padding:0 var(--st-space-3);background:var(--st-surface-2);cursor:pointer;" +
    "font-weight:var(--st-weight-medium)}",
  ":where(button:hover:not(:disabled)){background:var(--st-surface-3);border-color:var(--st-border-strong)}",
  ":where(button:disabled,input:disabled,select:disabled,textarea:disabled){color:var(--st-color-faint);cursor:not-allowed}",
  ":where(input,textarea)::placeholder{color:var(--st-color-faint)}",
  ":where(input[type=checkbox],input[type=radio],input[type=range],progress){accent-color:var(--st-color-accent)}",
  ":where(:focus-visible){outline:var(--st-focus-ring-w) solid var(--st-focus-ring);outline-offset:var(--st-focus-ring-offset)}",
  "::selection{background:var(--st-color-accent-soft)}",
].join("");
