import { useEffect, useState } from "react";

type Appearance = "dark" | "light";

export interface KnowledgeGraphColors {
  surface: string;
  panel: string;
  accent: string;
  accentSoft: string;
  foreground: string;
  muted: string;
  faint: string;
  border: string;
  /** Per-memory-kind node colors keyed by the resolved kind string. */
  kind: Record<string, string>;
  /** Color for doc nodes whose kind has no dedicated entry. */
  kindDefault: string;
}

type TokenName =
  | "--st-surface-1"
  | "--st-surface-2"
  | "--st-color-accent"
  | "--st-color-accent-soft"
  | "--st-color-fg"
  | "--st-color-muted"
  | "--st-color-faint"
  | "--st-color-success"
  | "--st-color-warning"
  | "--st-color-info"
  | "--st-color-danger"
  | "--st-border-strong";

// Maps the memory kinds that actually exist in the knowledge graph
// (frontmatter `kind` / backend `node_type`) to semantic design tokens.
// "memory" dominates the graph, so it gets the primary accent; the rarer
// semantic kinds use distinct hues so they stay legible against that mass.
const KIND_TOKENS: Record<string, TokenName> = {
  memory: "--st-color-accent",
  insight: "--st-color-info",
  code: "--st-color-info",
  convention: "--st-color-success",
  process: "--st-color-success",
  preference: "--st-color-success",
  lesson: "--st-color-success",
  domain: "--st-color-warning",
  decision: "--st-color-warning",
  pattern: "--st-color-warning",
  "task-report": "--st-color-danger",
  trajectory: "--st-color-faint",
};

// Concrete fallbacks used for SSR / test environments and whenever a token
// cannot be resolved to a paintable color. They mirror tokens.css so the graph
// stays theme-correct even without a live computed style.
const FALLBACKS: Record<Appearance, Record<TokenName, string>> = {
  dark: {
    "--st-surface-1": "rgba(255, 255, 255, 0.035)",
    "--st-surface-2": "rgba(255, 255, 255, 0.045)",
    "--st-color-accent": "#7f93d8",
    "--st-color-accent-soft": "rgba(127, 147, 216, 0.4)",
    "--st-color-fg": "rgba(255, 255, 255, 0.92)",
    "--st-color-muted": "rgba(255, 255, 255, 0.55)",
    "--st-color-faint": "rgba(255, 255, 255, 0.32)",
    "--st-color-success": "#5fae8b",
    "--st-color-warning": "#cda04e",
    "--st-color-info": "#7f93d8",
    "--st-color-danger": "#d8736d",
    "--st-border-strong": "rgba(255, 255, 255, 0.45)",
  },
  light: {
    "--st-surface-1": "rgba(0, 0, 0, 0.022)",
    "--st-surface-2": "rgba(0, 0, 0, 0.05)",
    "--st-color-accent": "#006adc",
    "--st-color-accent-soft": "rgba(0, 106, 220, 0.4)",
    "--st-color-fg": "rgba(0, 0, 0, 0.88)",
    "--st-color-muted": "rgba(0, 0, 0, 0.55)",
    "--st-color-faint": "rgba(0, 0, 0, 0.4)",
    "--st-color-success": "#4f9c79",
    "--st-color-warning": "#b8862f",
    "--st-color-info": "#006adc",
    "--st-color-danger": "#c75b54",
    "--st-border-strong": "rgba(0, 0, 0, 0.45)",
  },
};

function canUseDOM(): boolean {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

// The active theme lives on the Radix `.radix-themes` root (it carries
// `data-appearance`), not on `document.documentElement`. Reading tokens from
// `<html>` returns the hard-wired dark palette, which is why the graph was
// invisible on the light theme.
function getThemeRoot(): HTMLElement | null {
  if (!canUseDOM()) return null;
  const found = document.querySelector("[data-radix-themes], .radix-themes");
  if (found instanceof HTMLElement) return found;
  return document.documentElement;
}

function isResolvedColor(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  return (
    normalized !== "" &&
    !normalized.includes("var(") &&
    !normalized.includes("color-mix(")
  );
}

// Resolves a CSS custom property to a concrete color that cytoscape's canvas
// can paint. A hidden probe lets the browser fully resolve `var()` and
// `color-mix()` chains; falling back to a direct read and then a literal.
function resolveColor(
  root: HTMLElement | null,
  token: string,
  fallback: string,
): string {
  if (!canUseDOM() || !root) return fallback;

  const probe = document.createElement("span");
  probe.style.color = `var(${token}, ${fallback})`;
  probe.style.display = "none";
  root.appendChild(probe);
  const resolved = window.getComputedStyle(probe).color.trim();
  probe.remove();
  if (isResolvedColor(resolved)) return resolved;

  const direct = window.getComputedStyle(root).getPropertyValue(token).trim();
  if (isResolvedColor(direct)) return direct;

  return fallback;
}

function detectAppearance(root: HTMLElement | null): Appearance {
  if (!canUseDOM()) return "dark";
  const scope = root ?? document.documentElement;
  const themed = scope.closest("[data-appearance]");
  const attr = themed?.getAttribute("data-appearance");
  if (attr === "light" || attr === "dark") return attr;
  if (scope.classList.contains("light")) return "light";
  if (scope.classList.contains("dark")) return "dark";

  const body = document.body.classList;
  if (
    body.contains("vscode-light") ||
    body.contains("vscode-high-contrast-light")
  ) {
    return "light";
  }
  if (body.contains("vscode-dark") || body.contains("vscode-high-contrast")) {
    return "dark";
  }
  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: light)").matches
  ) {
    return "light";
  }
  return "dark";
}

interface ThemeState {
  colors: KnowledgeGraphColors;
  isDark: boolean;
}

function buildColors(useProbe: boolean): ThemeState {
  const root = getThemeRoot();
  const appearance = detectAppearance(root);
  const fallbacks = FALLBACKS[appearance];

  const color = (token: TokenName): string => {
    const fallback = fallbacks[token];
    return useProbe ? resolveColor(root, token, fallback) : fallback;
  };

  const kind: Record<string, string> = {};
  for (const [name, token] of Object.entries(KIND_TOKENS)) {
    kind[name] = color(token);
  }

  const muted = color("--st-color-muted");
  const colors: KnowledgeGraphColors = {
    surface: color("--st-surface-1"),
    panel: color("--st-surface-2"),
    accent: color("--st-color-accent"),
    accentSoft: color("--st-color-accent-soft"),
    foreground: color("--st-color-fg"),
    muted,
    faint: color("--st-color-faint"),
    border: color("--st-border-strong"),
    kind,
    kindDefault: muted,
  };

  return { colors, isDark: appearance === "dark" };
}

function collectThemeTargets(): HTMLElement[] {
  if (!canUseDOM()) return [];
  const targets = new Set<HTMLElement>();
  const root = getThemeRoot();
  if (root) targets.add(root);
  targets.add(document.documentElement);
  targets.add(document.body);
  return [...targets];
}

export function useKnowledgeGraphTheme(): ThemeState {
  // Start from concrete fallbacks (never raw `var()`), then resolve against the
  // live themed root once mounted so cytoscape always gets paintable colors.
  const [state, setState] = useState<ThemeState>(() => buildColors(false));

  useEffect(() => {
    if (!canUseDOM()) return;

    const apply = () => setState(buildColors(true));
    apply();

    const observers: MutationObserver[] = [];
    if (typeof MutationObserver !== "undefined") {
      for (const target of collectThemeTargets()) {
        const observer = new MutationObserver(apply);
        observer.observe(target, {
          attributes: true,
          attributeFilter: ["data-appearance", "class"],
        });
        observers.push(observer);
      }
    }

    let mediaQuery: MediaQueryList | null = null;
    if (typeof window.matchMedia === "function") {
      mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      mediaQuery.addEventListener("change", apply);
    }

    return () => {
      observers.forEach((observer) => observer.disconnect());
      mediaQuery?.removeEventListener("change", apply);
    };
  }, []);

  return state;
}
