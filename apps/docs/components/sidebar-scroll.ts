"use client";

import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";
import { localeFromPathname } from "@/lib/i18n";

// Matches the data attribute on the desktop nav in sidebar.tsx; mobile dialog
// navs omit it, so they never resolve a scroll container here.
const SIDEBAR_SCROLL_ATTRIBUTE = "data-docs-sidebar-scroll";

const STORAGE_PREFIX = "bds:docs-sidebar-scroll:";
const ACTIVE_LINK_SELECTOR = 'a[aria-current="page"], a[aria-current="true"]';
const REVEAL_MARGIN = 8;

// Every docs route renders its own DocsShell, so the sidebar remounts on
// navigation. Module memory bridges the gap when sessionStorage is blocked or
// the throttled write has not landed yet.
const rememberedTopByLocale = new Map<string, number>();

function storageKey(locale: string): string {
  return `${STORAGE_PREFIX}${locale}`;
}

function parseTop(value: unknown): number | undefined {
  if (typeof value !== "string" || value.trim() === "") return undefined;
  const top = Number(value);
  return Number.isFinite(top) && top >= 0 ? top : undefined;
}

function readStoredTop(locale: string): number {
  const remembered = rememberedTopByLocale.get(locale);
  if (remembered !== undefined) return remembered;
  try {
    return parseTop(window.sessionStorage.getItem(storageKey(locale))) ?? 0;
  } catch {
    return 0;
  }
}

function writeStoredTop(locale: string, top: number): void {
  rememberedTopByLocale.set(locale, top);
  try {
    window.sessionStorage.setItem(storageKey(locale), String(top));
  } catch {
    // Storage can be unavailable (private mode, blocked cookies); the module
    // cache still preserves the position for the rest of this page session.
  }
}

function findNav(root: HTMLElement | null): HTMLElement | null {
  return root?.closest<HTMLElement>(`[${SIDEBAR_SCROLL_ATTRIBUTE}]`) ?? null;
}

/** Scrolls the nav by the smallest amount that brings the active link 8px inside its bounds. */
function revealActiveLink(nav: HTMLElement): void {
  const active = nav.querySelector<HTMLElement>(ACTIVE_LINK_SELECTOR);
  if (!active) return;
  const navRect = nav.getBoundingClientRect();
  const activeRect = active.getBoundingClientRect();
  const topLimit = navRect.top + REVEAL_MARGIN;
  const bottomLimit = navRect.bottom - REVEAL_MARGIN;
  if (activeRect.top < topLimit) {
    nav.scrollTop = Math.max(0, nav.scrollTop - (topLimit - activeRect.top));
  } else if (activeRect.bottom > bottomLimit) {
    nav.scrollTop += activeRect.bottom - bottomLimit;
  }
}

/**
 * Restores the desktop sidebar's saved scroll position before paint on mount
 * and on every pathname change, then reveals the active link with the smallest
 * scroll needed to bring it inside the nav viewport. Visible navs save their
 * scrollTop to sessionStorage per locale; the mobile directory passes
 * `enabled: false` and stays untouched.
 */
export function useSidebarScrollMemory({
  enabled,
  pathname,
}: {
  enabled: boolean;
  pathname: string;
}): { containerRef: RefObject<HTMLDivElement | null>; flush: () => void } {
  const containerRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef(0);
  const locale = localeFromPathname(pathname);

  useLayoutEffect(() => {
    if (!enabled) return;
    const nav = findNav(containerRef.current);
    if (!nav) return;
    navRef.current = nav;

    // Hidden desktop navs (below lg) measure 0 and must not overwrite the
    // saved position with 0 while the mobile directory is in use.
    if (nav.clientHeight > 0) {
      const maxTop = Math.max(0, nav.scrollHeight - nav.clientHeight);
      nav.scrollTop = Math.min(readStoredTop(locale), maxTop);
      revealActiveLink(nav);
      writeStoredTop(locale, nav.scrollTop);
    }

    const onScroll = () => {
      rememberedTopByLocale.set(locale, nav.scrollTop);
      if (frameRef.current) return;
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = 0;
        writeStoredTop(locale, nav.scrollTop);
      });
    };

    nav.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      nav.removeEventListener("scroll", onScroll);
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      }
      if (navRef.current === nav) navRef.current = null;
    };
  }, [enabled, locale, pathname]);

  const flush = useCallback(() => {
    if (!enabled) return;
    const nav = navRef.current ?? findNav(containerRef.current);
    if (!nav || nav.clientHeight === 0) return;
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
    writeStoredTop(locale, nav.scrollTop);
  }, [enabled, locale]);

  return { containerRef, flush };
}
