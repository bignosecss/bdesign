import { LOCALES, THEMES, type Locale, type Theme } from "../i18n/messages";

export const THEME_STORAGE_KEY = "bdesign-template-theme";
export const LOCALE_STORAGE_KEY = "bdesign-template-locale";
export const SIDEBAR_WIDTH_STORAGE_KEY = "bdesign-template-sidebar-width";
export const SIDEBAR_OPEN_STORAGE_KEY = "bdesign-template-sidebar-open";

export const SIDEBAR_COLLAPSED_WIDTH = 56;
export const SIDEBAR_DEFAULT_WIDTH = 272;
export const SIDEBAR_MIN_WIDTH = 176;
export const SIDEBAR_MAX_WIDTH = 360;

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value);
}

function queryValue(name: string): string | null {
  try {
    return new URLSearchParams(window.location.search).get(name);
  } catch {
    return null;
  }
}

function storedValue(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function systemLocale(): Locale {
  return (navigator.language || "").toLowerCase().startsWith("zh") ? "zh-CN" : "en";
}

export type ResolvedTheme = "light" | "dark";

function systemPrefersDark(): boolean {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

/** Turn a theme preference (including System) into the concrete color scheme. */
export function resolveTheme(theme: Theme): ResolvedTheme {
  if (theme === "system") return systemPrefersDark() ? "dark" : "light";
  return theme;
}

/** Initial locale: embed query, then saved choice, then browser language. */
export function initialLocale(): Locale {
  const fromQuery = queryValue("lang");
  if (isLocale(fromQuery)) return fromQuery;
  const stored = storedValue(LOCALE_STORAGE_KEY);
  if (isLocale(stored)) return stored;
  return systemLocale();
}

/** Initial theme preference: embed query, then saved choice, then System. */
export function initialTheme(): Theme {
  const fromQuery = queryValue("theme");
  if (isTheme(fromQuery)) return fromQuery;
  const stored = storedValue(THEME_STORAGE_KEY);
  if (isTheme(stored)) return stored;
  return "system";
}

export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  const resolved = resolveTheme(theme);
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
}

export function persistTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private mode or blocked storage keeps the in-memory theme.
  }
}

export function applyLocale(locale: Locale): void {
  document.documentElement.lang = locale;
}

export function persistLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Private mode or blocked storage keeps the in-memory locale.
  }
}

export function clampSidebarWidth(width: number): number {
  if (!Number.isFinite(width)) return SIDEBAR_DEFAULT_WIDTH;
  return Math.min(SIDEBAR_MAX_WIDTH, Math.max(SIDEBAR_MIN_WIDTH, Math.round(width)));
}

/** Initial sidebar width from storage, clamped to the usable range. */
export function initialSidebarWidth(): number {
  const stored = storedValue(SIDEBAR_WIDTH_STORAGE_KEY);
  if (stored === null) return SIDEBAR_DEFAULT_WIDTH;
  const parsed = Number(stored);
  return Number.isFinite(parsed) ? clampSidebarWidth(parsed) : SIDEBAR_DEFAULT_WIDTH;
}

export function persistSidebarWidth(width: number): void {
  try {
    window.localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(clampSidebarWidth(width)));
  } catch {
    // Private mode or blocked storage keeps the in-memory width.
  }
}

/** Initial desktop sidebar visibility; open unless the user collapsed it. */
export function initialSidebarOpen(): boolean {
  return storedValue(SIDEBAR_OPEN_STORAGE_KEY) !== "false";
}

export function persistSidebarOpen(open: boolean): void {
  try {
    window.localStorage.setItem(SIDEBAR_OPEN_STORAGE_KEY, String(open));
  } catch {
    // Private mode or blocked storage keeps the in-memory state.
  }
}

type OriginLike = { isSameOrigin(other: unknown): boolean };
type OriginConstructor = { from(input: unknown): OriginLike };

/**
 * Accept parent messages only from the same origin. Uses the Origin API when
 * available (scheme/host/port normalized) and falls back to URL origin
 * comparison, rejecting opaque "null" origins in both paths.
 */
export function isTrustedParentMessage(event: MessageEvent): boolean {
  if (!event.origin || event.origin === "null") return false;
  const OriginCtor = (globalThis as { Origin?: OriginConstructor }).Origin;
  if (OriginCtor) {
    try {
      return OriginCtor.from(event).isSameOrigin(OriginCtor.from(window.location.href));
    } catch {
      return false;
    }
  }
  try {
    return new URL(event.origin).origin === new URL(window.location.href).origin;
  } catch {
    return false;
  }
}
