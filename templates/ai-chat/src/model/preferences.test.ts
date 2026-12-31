import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clampSidebarWidth,
  initialLocale,
  initialSidebarOpen,
  initialSidebarWidth,
  initialTheme,
  isTrustedParentMessage,
  resolveTheme,
  LOCALE_STORAGE_KEY,
  persistSidebarOpen,
  persistTheme,
  persistSidebarWidth,
  SIDEBAR_DEFAULT_WIDTH,
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_MIN_WIDTH,
  SIDEBAR_OPEN_STORAGE_KEY,
  SIDEBAR_WIDTH_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from "./preferences";

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, "", "/");
  vi.spyOn(window.navigator, "language", "get").mockReturnValue("en-US");
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("template preferences", () => {
  it("prefers embed query, then storage, then system defaults", () => {
    window.history.replaceState(null, "", "/?lang=zh-CN&theme=dark");
    expect(initialLocale()).toBe("zh-CN");
    expect(initialTheme()).toBe("dark");

    window.history.replaceState(null, "", "/");
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "zh-CN");
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    expect(initialLocale()).toBe("zh-CN");
    expect(initialTheme()).toBe("dark");
  });

  it("defaults the theme preference to system and resolves the OS color scheme", () => {
    expect(initialTheme()).toBe("system");
    window.history.replaceState(null, "", "/?theme=system");
    expect(initialTheme()).toBe("system");

    const original = window.matchMedia;
    const matchMedia = vi.fn((query: string) => ({
      matches: query === "(prefers-color-scheme: dark)",
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    Object.defineProperty(window, "matchMedia", { configurable: true, value: matchMedia });
    try {
      expect(resolveTheme("system")).toBe("dark");
      expect(resolveTheme("light")).toBe("light");
      expect(resolveTheme("dark")).toBe("dark");
      matchMedia.mockReturnValue({
        matches: false,
        media: "",
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      });
      expect(resolveTheme("system")).toBe("light");
    } finally {
      Object.defineProperty(window, "matchMedia", { configurable: true, value: original });
    }

    persistTheme("system");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("system");
    expect(initialTheme()).toBe("system");
  });

  it("clamps and persists the desktop sidebar width and open state", () => {
    expect(initialSidebarWidth()).toBe(SIDEBAR_DEFAULT_WIDTH);
    expect(initialSidebarOpen()).toBe(true);
    expect(clampSidebarWidth(100)).toBe(SIDEBAR_MIN_WIDTH);
    expect(clampSidebarWidth(900)).toBe(SIDEBAR_MAX_WIDTH);
    expect(clampSidebarWidth(Number.NaN)).toBe(SIDEBAR_DEFAULT_WIDTH);

    persistSidebarWidth(340.4);
    expect(window.localStorage.getItem(SIDEBAR_WIDTH_STORAGE_KEY)).toBe("340");
    expect(initialSidebarWidth()).toBe(340);
    window.localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, "9999");
    expect(initialSidebarWidth()).toBe(SIDEBAR_MAX_WIDTH);
    window.localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, "broken");
    expect(initialSidebarWidth()).toBe(SIDEBAR_DEFAULT_WIDTH);

    persistSidebarOpen(false);
    expect(window.localStorage.getItem(SIDEBAR_OPEN_STORAGE_KEY)).toBe("false");
    expect(initialSidebarOpen()).toBe(false);
  });

  it("accepts parent messages only from the same origin and rejects opaque origins", () => {
    const sameOrigin = new MessageEvent("message", { origin: window.location.origin, data: {} });
    const otherOrigin = new MessageEvent("message", { origin: "https://evil.example", data: {} });
    const opaque = new MessageEvent("message", { origin: "null", data: {} });
    expect(isTrustedParentMessage(sameOrigin)).toBe(true);
    expect(isTrustedParentMessage(otherOrigin)).toBe(false);
    expect(isTrustedParentMessage(opaque)).toBe(false);
  });
});
