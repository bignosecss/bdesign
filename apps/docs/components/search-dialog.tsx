"use client";

import { Button } from "@bdesign-react/Button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@bdesign-react/Dialog";
import { IconButton } from "@bdesign-react/IconButton";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { getUi } from "@/lib/content/ui";
import { formatMessage, localePath, type Locale } from "@/lib/i18n";
import {
  isSearchPage,
  pagesInCategory,
  QUICK_LINK_PATHS,
  SEARCH_CATEGORIES,
  type SearchCategory,
  type SearchPage,
  type SearchResponse,
} from "@/lib/search";
import { loadSearch, preloadSearch, type SearchBundle } from "@/lib/search-loader";
import { SEARCH_OPEN_EVENT, type SearchOpenDetail } from "@/lib/search-open";
import { useLocale } from "@/lib/use-locale";

type SearchCopy = ReturnType<typeof getUi>["search"];
type Status = "home" | "loading" | "results" | "category" | "zero" | "error";

type IconName = "component" | "foundation" | "pattern" | "resource" | "guide" | "section";

type RowOption = {
  kind: "quick" | "recent" | "page" | "section";
  index: number;
  url: string;
  title: string;
  parentTitle: string;
  category: SearchCategory;
  metaLabel: string;
  icon: IconName;
};

type ChipOption = {
  kind: "category";
  index: number;
  category: SearchCategory;
  title: string;
  count: number;
};

type DisplayOption = RowOption | ChipOption;

type DisplayGroup = {
  key: string;
  label: string;
  items: DisplayOption[];
};

type SearchView = {
  groups: DisplayGroup[];
  options: DisplayOption[];
  groupLabel: string;
  listLabel: string;
  count: string;
};

const RECENT_LIMIT = 4;
const RECENT_VISIBLE = 3;
const MAX_RESULTS = 10;
const DEBOUNCE_MS = 70;
const SLOW_LOADING_MS = 150;

const pad2 = (value: number) => String(value).padStart(2, "0");
const shortPath = (url: string) => url.split("#")[0] ?? url;
const displayPath = (url: string) => {
  const path = shortPath(url)
    .replace(/^\/(?:zh\/)?docs\//, "")
    .replace(/\/$/, "");
  return path || "docs";
};
const CATEGORY_ICONS: Record<SearchCategory, IconName> = {
  Components: "component",
  Foundations: "foundation",
  Patterns: "pattern",
  Resources: "resource",
  Guides: "guide",
};
const categoryIcon = (category: SearchCategory): IconName => CATEGORY_ICONS[category];
const categoryLabel = (copy: SearchCopy, category: SearchCategory) =>
  copy.categories[category] ?? category;
const recentStorageKey = (locale: Locale) => `bds:docs-search:recent:${locale}`;

function isAllowedPageUrl(url: string, locale: Locale): boolean {
  if (!url.startsWith("/") || url.startsWith("//")) return false;
  return locale === "zh-CN" ? url.startsWith("/zh/") : url.startsWith("/docs/");
}

function readRecents(locale: Locale): SearchPage[] {
  try {
    const raw = JSON.parse(
      window.localStorage.getItem(recentStorageKey(locale)) ?? "[]",
    ) as unknown;
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(isSearchPage)
      .filter((page) => isAllowedPageUrl(page.url, locale))
      .slice(0, RECENT_LIMIT);
  } catch {
    return [];
  }
}

function writeRecents(locale: Locale, pages: SearchPage[]): void {
  try {
    window.localStorage.setItem(recentStorageKey(locale), JSON.stringify(pages));
  } catch {
    // Private windows and blocked storage simply skip the convenience.
  }
}

function buildSearchView({
  copy,
  locale,
  status,
  loadingIndex,
  response,
  pages,
  recents,
  activeCategory,
}: {
  copy: SearchCopy;
  locale: Locale;
  status: Status;
  loadingIndex: boolean;
  response: SearchResponse | null;
  pages: SearchPage[];
  recents: SearchPage[];
  activeCategory: SearchCategory | null;
}): SearchView {
  const groups: DisplayGroup[] = [];
  const options: DisplayOption[] = [];

  const makeGroup = (key: string, label: string): DisplayGroup => ({
    key,
    label,
    items: [],
  });
  const addRow = (group: DisplayGroup, row: Omit<RowOption, "index">): void => {
    const option: RowOption = { ...row, index: options.length };
    options.push(option);
    group.items.push(option);
  };

  if (status === "home") {
    const byUrl = new Map(pages.map((page) => [page.url, page]));
    const recentPages = recents
      .map((page) => byUrl.get(page.url))
      .filter((page): page is SearchPage => Boolean(page))
      .slice(0, RECENT_VISIBLE);
    if (recentPages.length > 0) {
      const group = makeGroup("recent", copy.groups.recent);
      for (const page of recentPages) {
        addRow(group, {
          kind: "recent",
          url: page.url,
          title: page.title,
          parentTitle: page.title,
          category: page.category,
          metaLabel: categoryLabel(copy, page.category),
          icon: categoryIcon(page.category),
        });
      }
      groups.push(group);
    }
    const quickPages = QUICK_LINK_PATHS.map((path) => byUrl.get(localePath(locale, path))).filter(
      (page): page is SearchPage => Boolean(page),
    );
    if (quickPages.length > 0) {
      const group = makeGroup("jump", copy.groups.jumpTo);
      for (const page of quickPages) {
        addRow(group, {
          kind: "quick",
          url: page.url,
          title: page.title,
          parentTitle: page.title,
          category: page.category,
          metaLabel: categoryLabel(copy, page.category),
          icon: categoryIcon(page.category),
        });
      }
      groups.push(group);
    }
    const categories = SEARCH_CATEGORIES.map((category) => ({
      category,
      items: pagesInCategory(pages, category),
    })).filter((entry) => entry.items.length > 0);
    if (categories.length > 0) {
      const group = makeGroup("browse", copy.groups.browse);
      for (const { category, items } of categories) {
        const option: ChipOption = {
          kind: "category",
          index: options.length,
          category,
          title: categoryLabel(copy, category),
          count: items.length,
        };
        options.push(option);
        group.items.push(option);
      }
      groups.push(group);
    }
    return {
      groups,
      options,
      groupLabel: copy.suggestLabel,
      listLabel: copy.suggestLabel,
      count: formatMessage(copy.pagesCount, { count: pages.length }),
    };
  }

  if (status === "category" && activeCategory) {
    const items = pagesInCategory(pages, activeCategory);
    const label = categoryLabel(copy, activeCategory);
    const group = makeGroup("category", label);
    for (const page of items) {
      addRow(group, {
        kind: "page",
        url: page.url,
        title: page.title,
        parentTitle: page.title,
        category: page.category,
        metaLabel: displayPath(page.url),
        icon: categoryIcon(page.category),
      });
    }
    groups.push(group);
    return {
      groups,
      options,
      groupLabel: label,
      listLabel: label,
      count: formatMessage(copy.pagesCount, { count: items.length }),
    };
  }

  if (status === "results" && response) {
    let pageCount = 0;
    response.groups.forEach((group, groupIndex) => {
      const viewGroup = makeGroup(`result-${groupIndex}`, categoryLabel(copy, group.category));
      for (const result of group.results) {
        addRow(viewGroup, {
          kind: "page",
          url: result.url,
          title: result.title,
          parentTitle: result.title,
          category: result.category,
          metaLabel: displayPath(result.url),
          icon: categoryIcon(result.category),
        });
        pageCount += 1;
        for (const section of result.sections) {
          const anchor = section.url.split("#")[1] ?? "";
          addRow(viewGroup, {
            kind: "section",
            url: section.url,
            title: section.title,
            parentTitle: result.title,
            category: result.category,
            metaLabel: `#${anchor}`,
            icon: "section",
          });
        }
      }
      groups.push(viewGroup);
    });
    return {
      groups,
      options,
      groupLabel: copy.listLabel,
      listLabel: copy.listLabel,
      count: formatMessage(pageCount === 1 ? copy.resultsCountOne : copy.resultsCountMany, {
        count: pageCount,
      }),
    };
  }

  return {
    groups: [],
    options: [],
    groupLabel: copy.listLabel,
    listLabel: copy.listLabel,
    count:
      status === "zero"
        ? copy.noResultsCount
        : status === "loading"
          ? loadingIndex
            ? copy.loadingIndex
            : copy.searching
          : "",
  };
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4">
      <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M13.2 13.2 17 17"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
      <path
        d="M4 4l8 8M12 4l-8 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

const ICON_PATHS: Record<IconName, ReactNode> = {
  component: (
    <>
      <rect
        x="2.5"
        y="2.5"
        width="11"
        height="11"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M2.5 6.5h11M6.5 6.5v7" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </>
  ),
  foundation: (
    <>
      <rect
        x="2.5"
        y="2.5"
        width="4"
        height="11"
        rx="1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="9"
        y="2.5"
        width="4.5"
        height="4.5"
        rx="1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="9"
        y="9"
        width="4.5"
        height="4.5"
        rx="1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </>
  ),
  pattern: (
    <>
      <rect
        x="2.5"
        y="2.5"
        width="7"
        height="7"
        rx="1.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="6.5"
        y="6.5"
        width="7"
        height="7"
        rx="1.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </>
  ),
  resource: (
    <>
      <path
        d="M4 2.5h5.5L12.5 5.5v8H4z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M6.2 7.1h4M6.2 9.6h4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </>
  ),
  guide: (
    <path
      d="M3 8h9.5M9 4.5 12.5 8 9 11.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  section: (
    <path
      d="M4 3v5.2a2 2 0 0 0 2 2h6M9.5 7.8 12 10.2 9.5 12.6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
};

function OptionIcon({ name }: { name: IconName }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
      {ICON_PATHS[name]}
    </svg>
  );
}

/**
 * Shared header search trigger + modal palette. `locale` can be passed explicitly from a shell
 * whose locale is resolved after hydration (the 404 export), so the first client render matches
 * the prerendered HTML.
 */
export function SearchDialog({ locale: localeProp }: { locale?: Locale } = {}) {
  const pathnameLocale = useLocale();
  const locale = localeProp ?? pathnameLocale;
  const ui = getUi(locale);
  const copy = ui.search;
  const router = useRouter();
  const pathname = usePathname();
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const titleId = `${baseId}-title`;
  const listboxId = `${baseId}-listbox`;
  const optionId = (index: number) => `${baseId}-opt-${index}`;

  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("home");
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<SearchCategory | null>(null);
  const [response, setResponse] = useState<SearchResponse | null>(null);
  const [pages, setPages] = useState<SearchPage[]>([]);
  const [recents, setRecents] = useState<SearchPage[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [pending, setPending] = useState(false);
  const [loadingIndex, setLoadingIndex] = useState(false);
  const [bodyScrollable, setBodyScrollable] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(false);
  const queryRef = useRef("");
  const activeCategoryRef = useRef<SearchCategory | null>(null);
  const pagesRef = useRef<SearchPage[]>([]);
  const bundleRef = useRef<SearchBundle | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const debounceRef = useRef<number | undefined>(undefined);
  const slowRef = useRef<number | undefined>(undefined);
  const searchSeqRef = useRef(0);
  const composingRef = useRef(false);
  const compositionEndRef = useRef(-Infinity);
  const pendingLoadsRef = useRef(0);

  async function waitForBundle(options?: { force?: boolean }): Promise<SearchBundle> {
    pendingLoadsRef.current += 1;
    try {
      return await loadSearch(locale, options);
    } finally {
      pendingLoadsRef.current -= 1;
    }
  }

  const view = useMemo(
    () =>
      buildSearchView({
        copy,
        locale,
        status,
        loadingIndex,
        response,
        pages,
        recents,
        activeCategory,
      }),
    [copy, locale, status, loadingIndex, response, pages, recents, activeCategory],
  );

  const activeOption = activeIndex >= 0 ? view.options[activeIndex] : undefined;
  const activeDescendant = activeOption ? optionId(activeOption.index) : undefined;
  const showClear = query.length > 0 || activeCategory !== null;
  const clearLabel = activeCategory ? copy.back : copy.clear;

  function clearTimers(): void {
    if (debounceRef.current !== undefined) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = undefined;
    }
    if (slowRef.current !== undefined) {
      window.clearTimeout(slowRef.current);
      slowRef.current = undefined;
    }
  }

  function visibleTrigger(): HTMLElement | null {
    const triggers = [...document.querySelectorAll<HTMLElement>("[data-search-trigger]")];
    return triggers.find((element) => element.getClientRects().length > 0) ?? null;
  }

  function syncBundle(bundle: SearchBundle): void {
    bundleRef.current = bundle;
    pagesRef.current = bundle.pages;
    setPages(bundle.pages);
  }

  function applyHome(): void {
    setStatus("home");
    setResponse(null);
    setActiveCategory(null);
    activeCategoryRef.current = null;
    setPending(false);
    setActiveIndex(0);
  }

  function openPanel(): void {
    if (openRef.current) return;
    openRef.current = true;
    searchSeqRef.current += 1;
    clearTimers();
    queryRef.current = "";
    activeCategoryRef.current = null;
    setQuery("");
    setResponse(null);
    setActiveCategory(null);
    setPending(false);
    setActiveIndex(0);
    setRecents(readRecents(locale));
    if (bundleRef.current) {
      pagesRef.current = bundleRef.current.pages;
      setPages(bundleRef.current.pages);
      setStatus("home");
      setLoadingIndex(false);
    } else {
      setStatus("loading");
      setLoadingIndex(true);
    }
    setOpen(true);
    const openSeq = searchSeqRef.current;
    void waitForBundle()
      .then((bundle) => {
        syncBundle(bundle);
        if (!openRef.current) return;
        if (!queryRef.current.trim() && activeCategoryRef.current === null) {
          applyHome();
          setLoadingIndex(false);
        }
      })
      .catch(() => {
        if (!openRef.current) return;
        // Show the error when this open is still current, or when the user
        // cleared the query while loading and no search owns the failure path.
        if (openSeq === searchSeqRef.current || (!bundleRef.current && !queryRef.current.trim())) {
          setStatus("error");
          setLoadingIndex(false);
          setPending(false);
          setActiveIndex(-1);
        }
      });
  }

  function closePanel(): void {
    if (!openRef.current) return;
    openRef.current = false;
    searchSeqRef.current += 1;
    clearTimers();
    setPending(false);
    setOpen(false);
    setQuery("");
    queryRef.current = "";
    setActiveCategory(null);
    activeCategoryRef.current = null;
    setResponse(null);
    setStatus("home");
    setActiveIndex(-1);
    setLoadingIndex(false);
  }

  function handleOpenChange(next: boolean): void {
    if (next) openPanel();
    else closePanel();
  }

  function finalFocus(): HTMLElement | boolean {
    const target = lastTriggerRef.current;
    if (target && target.isConnected && target.getClientRects().length > 0) return target;
    return visibleTrigger() ?? true;
  }

  const keyHandlerRef = useRef<(event: globalThis.KeyboardEvent) => void>(() => {});
  keyHandlerRef.current = (event) => {
    if (
      (event.metaKey || event.ctrlKey) &&
      !event.altKey &&
      !event.shiftKey &&
      !event.repeat &&
      event.key.toLowerCase() === "k"
    ) {
      event.preventDefault();
      if (openRef.current) {
        closePanel();
      } else {
        lastTriggerRef.current = visibleTrigger();
        openPanel();
      }
    }
  };
  const keyHandler = keyHandlerRef;
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => keyHandler.current(event);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [keyHandler]);

  const openRequestRef = useRef<(detail: SearchOpenDetail) => void>(() => {});
  openRequestRef.current = (detail) => {
    if (openRef.current) return;
    lastTriggerRef.current = detail.trigger ?? visibleTrigger();
    openPanel();
  };
  const openSignalRef = useRef<(event: Event) => void>(() => {});
  openSignalRef.current = (event) => {
    const detail = (event as CustomEvent<SearchOpenDetail | undefined>).detail;
    openRequestRef.current(detail ?? { trigger: null });
  };
  useEffect(() => {
    const onOpenSignal = (event: Event) => openSignalRef.current(event);
    window.addEventListener(SEARCH_OPEN_EVENT, onOpenSignal);
    return () => window.removeEventListener(SEARCH_OPEN_EVENT, onOpenSignal);
  }, []);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const target = document.getElementById(optionId(activeIndex));
    target?.scrollIntoView({ block: "nearest" });
    // optionId is derived from the stable baseId for this mounted dialog.
  }, [activeIndex, open, status, response, activeCategory, query]);

  useEffect(() => {
    if (!open) {
      setBodyScrollable(false);
      return;
    }
    const body = bodyRef.current;
    if (!body) return;
    const measure = () => setBodyScrollable(body.scrollHeight > body.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(body);
    if (listboxRef.current) observer.observe(listboxRef.current);
    return () => observer.disconnect();
  }, [open, view]);

  function invalidateSearch(): number {
    clearTimers();
    searchSeqRef.current += 1;
    return searchSeqRef.current;
  }

  async function runSearch(value: string, seq: number): Promise<void> {
    try {
      const bundle = await waitForBundle();
      if (!openRef.current) return;
      syncBundle(bundle);
      if (seq !== searchSeqRef.current) {
        // The query was cleared while the index loaded. Land on home instead
        // of leaving the loading state or an empty catalog on screen.
        if (!queryRef.current.trim() && activeCategoryRef.current === null) {
          applyHome();
          setLoadingIndex(false);
        }
        return;
      }
      const result = await bundle.engine.search(value, { limit: MAX_RESULTS });
      if (seq !== searchSeqRef.current || !openRef.current) return;
      clearTimers();
      setPending(false);
      setLoadingIndex(false);
      activeCategoryRef.current = null;
      setActiveCategory(null);
      setResponse(result);
      if (result.results.length === 0) {
        setStatus("zero");
        setActiveIndex(-1);
      } else {
        setStatus("results");
        setActiveIndex(0);
      }
    } catch {
      if (!openRef.current) return;
      if (seq === searchSeqRef.current || (!bundleRef.current && !queryRef.current.trim())) {
        clearTimers();
        setPending(false);
        setLoadingIndex(false);
        activeCategoryRef.current = null;
        setActiveCategory(null);
        setResponse(null);
        setStatus("error");
        setActiveIndex(-1);
      }
    }
  }

  function onQueryChange(value: string): void {
    queryRef.current = value;
    setQuery(value);
    const trimmed = value.trim();
    const seq = invalidateSearch();
    setActiveIndex(-1);
    setPending(false);
    if (!trimmed) {
      activeCategoryRef.current = null;
      setActiveCategory(null);
      setResponse(null);
      if (!bundleRef.current) {
        // Clearing the query must not turn an unreachable or pending index into
        // a fake "0 pages" home screen. Keep the error, stay loading only while
        // a load is actually in flight, and otherwise return to the error state
        // (a query typed after an error can be cleared before its debounce fires).
        if (status === "error" || pendingLoadsRef.current === 0) {
          setLoadingIndex(false);
          setStatus("error");
          setActiveIndex(-1);
          return;
        }
        setLoadingIndex(true);
        setStatus("loading");
        return;
      }
      setLoadingIndex(false);
      applyHome();
      return;
    }
    if (!bundleRef.current) {
      activeCategoryRef.current = null;
      setActiveCategory(null);
      setResponse(null);
      setLoadingIndex(true);
      setStatus("loading");
    } else {
      // Keep the previous view (home groups, results or category pages) visible
      // with no active option; only show the skeleton if the local search takes
      // longer than 150ms.
      setPending(true);
      slowRef.current = window.setTimeout(() => {
        if (seq === searchSeqRef.current && openRef.current) {
          activeCategoryRef.current = null;
          setActiveCategory(null);
          setResponse(null);
          setLoadingIndex(false);
          setStatus("loading");
          setPending(false);
        }
      }, SLOW_LOADING_MS);
    }
    debounceRef.current = window.setTimeout(() => {
      void runSearch(trimmed, seq);
    }, DEBOUNCE_MS);
  }

  function selectCategory(category: SearchCategory): void {
    invalidateSearch();
    queryRef.current = "";
    setQuery("");
    activeCategoryRef.current = category;
    setActiveCategory(category);
    setResponse(null);
    setPending(false);
    setStatus("category");
    setActiveIndex(0);
    inputRef.current?.focus({ preventScroll: true });
  }

  function returnHome(): void {
    invalidateSearch();
    queryRef.current = "";
    setQuery("");
    applyHome();
    inputRef.current?.focus({ preventScroll: true });
  }

  function recordRecent(url: string): void {
    const pageUrl = shortPath(url);
    const page = pagesRef.current.find((entry) => entry.url === pageUrl);
    if (!page) return;
    const current = readRecents(locale).filter((entry) => entry.url !== pageUrl);
    const next = [page, ...current].slice(0, RECENT_LIMIT);
    writeRecents(locale, next);
    setRecents(next);
  }

  function navigate(url: string): void {
    const [pathPart = "", hash = ""] = url.split("#");
    if (!isAllowedPageUrl(pathPart, locale)) return;
    recordRecent(url);
    const normalize = (value: string) => {
      const trimmed = value.replace(/\/+$/, "");
      return trimmed === "" ? "/" : trimmed;
    };
    const samePage = normalize(pathPart) === normalize(pathname ?? "/");
    closePanel();
    if (hash && samePage) {
      window.setTimeout(() => {
        window.history.pushState(null, "", `#${hash}`);
        let decoded = hash;
        try {
          decoded = decodeURIComponent(hash);
        } catch {
          // Keep the literal fragment when it is not valid percent-encoding.
        }
        const target = document.getElementById(decoded);
        target?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
          block: "start",
        });
      }, 0);
      return;
    }
    router.push(url);
  }

  function activateIndex(index: number): void {
    const option = view.options[index];
    if (!option) return;
    if (option.kind === "category") {
      selectCategory(option.category);
      return;
    }
    navigate(option.url);
  }

  function moveActive(delta: number): void {
    const total = view.options.length;
    if (total === 0) return;
    setActiveIndex((current) => {
      if (current < 0) return delta > 0 ? 0 : total - 1;
      return (current + delta + total) % total;
    });
  }

  async function handleRetry(): Promise<void> {
    const seq = invalidateSearch();
    inputRef.current?.focus({ preventScroll: true });
    setActiveIndex(-1);
    setPending(false);
    setLoadingIndex(true);
    setStatus("loading");
    try {
      const bundle = await waitForBundle({ force: true });
      syncBundle(bundle);
      if (!openRef.current) return;
      if (seq !== searchSeqRef.current) {
        if (!queryRef.current.trim() && activeCategoryRef.current === null) {
          applyHome();
          setLoadingIndex(false);
        }
        return;
      }
      const value = queryRef.current.trim();
      if (value) {
        await runSearch(value, seq);
      } else {
        applyHome();
        setLoadingIndex(false);
      }
    } catch {
      if (!openRef.current) return;
      if (seq === searchSeqRef.current || (!bundleRef.current && !queryRef.current.trim())) {
        setLoadingIndex(false);
        setPending(false);
        setStatus("error");
        setActiveIndex(-1);
      }
    }
  }

  function onInputKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    const native = event.nativeEvent;
    if (
      native.isComposing ||
      composingRef.current ||
      native.keyCode === 229 ||
      event.which === 229
    ) {
      return;
    }
    // Safari fires compositionend before the Enter that commits the candidate.
    if (
      event.key === "Enter" &&
      (event.repeat || performance.now() - compositionEndRef.current < 50)
    ) {
      event.preventDefault();
      return;
    }
    switch (event.key) {
      case "ArrowDown":
        if (view.options.length > 0) {
          event.preventDefault();
          if (activeIndex < 0) setActiveIndex(0);
          else moveActive(1);
        }
        break;
      case "ArrowUp":
        if (view.options.length > 0) {
          event.preventDefault();
          if (activeIndex < 0) setActiveIndex(view.options.length - 1);
          else moveActive(-1);
        }
        break;
      case "Enter":
        if (activeIndex >= 0 && activeIndex < view.options.length) {
          event.preventDefault();
          activateIndex(activeIndex);
        }
        break;
      case "Backspace":
        if (query.length === 0 && activeCategory) {
          event.preventDefault();
          returnHome();
        }
        break;
      default:
        break;
    }
  }

  function onOptionPointerMove(event: PointerEvent<HTMLElement>): void {
    if (event.pointerType !== "mouse") return;
    const target = (event.target as HTMLElement).closest<HTMLElement>('[role="option"]');
    if (!target) return;
    const index = Number(target.dataset.index);
    if (Number.isInteger(index) && index !== activeIndex) setActiveIndex(index);
  }

  function onOptionPointerDown(event: PointerEvent<HTMLElement>): void {
    if (event.pointerType === "mouse") event.preventDefault();
  }

  function onOptionClick(event: ReactMouseEvent<HTMLElement>): void {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[role="option"]');
    if (!target) return;
    const index = Number(target.dataset.index);
    if (!Number.isInteger(index)) return;
    setActiveIndex(index);
    activateIndex(index);
  }

  function renderOption(option: DisplayOption) {
    const selected = option.index === activeIndex;
    const id = optionId(option.index);

    if (option.kind === "category") {
      return (
        <div
          key={option.category}
          id={id}
          role="option"
          aria-selected={selected}
          data-index={option.index}
          data-search-category={option.category}
          onPointerDown={onOptionPointerDown}
          onClick={onOptionClick}
          className={[
            "flex min-h-11 cursor-default items-center gap-2 rounded-sm px-2 py-2 select-none",
            "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
            selected ? "bg-surface-raised" : "hover:bg-surface-raised/60",
          ].join(" ")}
        >
          <span
            aria-hidden="true"
            className="flex size-4 flex-none items-center justify-center text-content-secondary"
          >
            <OptionIcon name={categoryIcon(option.category)} />
          </span>
          <span className="min-w-0 flex-1 text-label-md text-content-primary wrap-anywhere">
            {option.title}
          </span>
          <span className="flex-none font-mono text-caption text-content-secondary tabular-nums">
            {pad2(option.count)}
          </span>
        </div>
      );
    }

    const isSection = option.kind === "section";
    return (
      <div
        key={`${option.url}-${option.index}`}
        id={id}
        role="option"
        aria-selected={selected}
        data-index={option.index}
        data-search-option={option.kind}
        data-url={option.url}
        onPointerMove={onOptionPointerMove}
        onPointerDown={onOptionPointerDown}
        onClick={onOptionClick}
        className={[
          "grid min-h-11 cursor-default grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-x-3 rounded-sm py-2.5 select-none max-sm:min-h-12",
          isSection ? "pr-3 pl-7" : "px-3",
          "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
          selected ? "bg-surface-raised" : "hover:bg-surface-raised/60",
        ].join(" ")}
      >
        <span
          aria-hidden="true"
          className="flex size-5 items-center justify-center text-content-secondary"
        >
          <OptionIcon name={option.icon} />
        </span>
        <span
          className={
            isSection
              ? "min-w-0 text-body-md text-content-primary wrap-anywhere"
              : "min-w-0 text-label-md text-content-primary wrap-anywhere"
          }
        >
          {option.title}
        </span>
        <span className="max-w-[9rem] truncate font-mono text-caption text-content-secondary max-sm:max-w-[6.5rem]">
          {isSection ? option.parentTitle : option.metaLabel}
        </span>
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        data-search-trigger="desktop"
        onClick={(event) => {
          lastTriggerRef.current = event.currentTarget;
        }}
        onPointerEnter={() => preloadSearch(locale)}
        onFocus={() => preloadSearch(locale)}
        className="hidden h-10 items-center gap-2 rounded-full bg-surface-raised px-3 text-body-md text-content-secondary transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] hover:bg-surface-raised-high hover:text-content-primary motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:inline-flex"
      >
        <SearchIcon />
        <span>{copy.triggerLabel}</span>
        <kbd aria-hidden="true" className="font-mono text-caption text-content-tertiary">
          ⌘K
        </kbd>
      </DialogTrigger>
      <DialogTrigger
        data-search-trigger="mobile"
        onClick={(event) => {
          lastTriggerRef.current = event.currentTarget;
        }}
        onPointerEnter={() => preloadSearch(locale)}
        onFocus={() => preloadSearch(locale)}
        render={
          <IconButton label={copy.triggerAria} variant="ghost" size="sm" className="lg:hidden" />
        }
      >
        <SearchIcon />
      </DialogTrigger>
      <DialogContent
        initialFocus={inputRef}
        finalFocus={finalFocus}
        data-search-panel=""
        data-search-status={status}
        className="flex max-h-[min(72dvh,38rem)] w-[min(32rem,calc(100vw-2rem))] flex-col gap-0 overflow-hidden rounded-lg p-0 data-[starting-style]:scale-[0.98] data-[ending-style]:scale-[0.98] motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[starting-style]:opacity-100 motion-reduce:data-[ending-style]:scale-100 motion-reduce:data-[ending-style]:opacity-100"
      >
        <DialogTitle id={titleId} className="sr-only">
          {copy.title}
        </DialogTitle>
        <DialogDescription className="sr-only">{copy.description}</DialogDescription>

        <div className="flex h-14 flex-none items-center gap-2 border-b border-border-default bg-surface-default pr-2 pl-4 max-sm:gap-1.5 max-sm:pr-1 max-sm:pl-3">
          <span
            aria-hidden="true"
            className="grid size-5 flex-none place-items-center text-content-secondary"
          >
            <SearchIcon />
          </span>
          <div className="group relative flex h-10 min-w-0 flex-1 items-center gap-2">
            <input
              ref={inputRef}
              id={`${baseId}-input`}
              type="text"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={view.options.length > 0}
              aria-controls={view.options.length > 0 ? listboxId : undefined}
              aria-activedescendant={activeDescendant}
              aria-labelledby={titleId}
              aria-busy={pending || undefined}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="search"
              placeholder={copy.placeholder}
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              onKeyDown={onInputKeyDown}
              onCompositionStart={() => {
                composingRef.current = true;
              }}
              onCompositionEnd={() => {
                composingRef.current = false;
                compositionEndRef.current = performance.now();
              }}
              className="relative z-10 h-full min-w-0 flex-1 border-0 bg-transparent p-0 font-sans text-body-lg text-content-primary outline-none placeholder:text-content-secondary"
            />
            {showClear ? (
              <Button
                variant="ghost"
                size="xs"
                aria-label={activeCategory ? copy.back : copy.clearAria}
                onClick={() => {
                  if (activeCategory) returnHome();
                  else {
                    onQueryChange("");
                    inputRef.current?.focus({ preventScroll: true });
                  }
                }}
                className="relative z-10 flex-none text-content-secondary hover:bg-surface-raised hover:text-content-primary"
              >
                {clearLabel}
              </Button>
            ) : null}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-1.5 -inset-y-0.5 rounded-md border-2 border-focus-ring opacity-0 transition-opacity duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] group-focus-within:opacity-100 motion-reduce:transition-none"
            />
          </div>
          <DialogClose
            render={
              <IconButton
                label={copy.closeAria}
                variant="ghost"
                size="sm"
                className="relative z-10 flex-none max-sm:size-11"
              />
            }
          >
            <CloseIcon />
          </DialogClose>
        </div>

        <div
          ref={bodyRef}
          role="group"
          aria-label={view.groupLabel}
          tabIndex={bodyScrollable ? 0 : -1}
          className="min-h-0 flex-1 overflow-y-auto p-2 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring max-sm:p-1.5"
        >
          {status === "loading" ? (
            <div className="px-1 pt-1 pb-2">
              <div className="flex items-center gap-2 px-3 pt-2 text-body-sm text-content-secondary">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-accent-text motion-safe:animate-pulse"
                />
                <span>{loadingIndex ? copy.loadingIndex : copy.searching}</span>
              </div>
              <div aria-hidden="true" className="flex flex-col gap-2 px-3 pt-2">
                <div className="h-3 w-1/3 rounded-sm bg-surface-muted" />
                <div className="h-2.5 w-[82%] rounded-sm bg-surface-muted" />
                <div className="h-2.5 w-[60%] rounded-sm bg-surface-muted" />
              </div>
            </div>
          ) : status === "zero" ? (
            <div className="px-5 py-8 pb-9 text-center max-sm:px-3 max-sm:py-7 max-sm:pb-8">
              <p className="text-label-lg text-content-primary wrap-anywhere">
                {formatMessage(copy.zeroTitle, { query: query.trim() })}
              </p>
              <p className="mx-auto mt-1.5 max-w-[34ch] text-body-md text-content-secondary">
                {copy.zeroText}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <Button
                  variant="tonal"
                  size="md"
                  onClick={() => navigate(localePath(locale, "/docs/components/"))}
                >
                  {copy.zeroBrowse}
                </Button>
                <Button
                  variant="outlined"
                  size="md"
                  onClick={() => navigate(localePath(locale, "/docs/getting-started/"))}
                >
                  {copy.zeroStart}
                </Button>
              </div>
            </div>
          ) : status === "error" ? (
            <div
              role="alert"
              className="px-5 py-8 pb-9 text-center max-sm:px-3 max-sm:py-7 max-sm:pb-8"
            >
              <p className="text-label-lg text-content-primary">{copy.errorTitle}</p>
              <p className="mx-auto mt-1.5 max-w-[34ch] text-body-md text-content-secondary">
                {copy.errorText}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <Button variant="filled" size="md" onClick={() => void handleRetry()}>
                  {copy.retry}
                </Button>
                <Button
                  variant="outlined"
                  size="md"
                  onClick={() => navigate(localePath(locale, "/docs/components/"))}
                >
                  {copy.zeroBrowse}
                </Button>
              </div>
            </div>
          ) : (
            <div
              ref={listboxRef}
              id={listboxId}
              role="listbox"
              aria-label={view.listLabel}
              aria-busy={pending || undefined}
              className="flex flex-col gap-1.5"
            >
              {view.groups.map((group) => (
                <div
                  key={group.key}
                  role="group"
                  aria-labelledby={`${baseId}-group-${group.key}`}
                  className="flex flex-col gap-0.5"
                >
                  <div
                    id={`${baseId}-group-${group.key}`}
                    className="px-3 pt-2 pb-1 text-label-sm text-content-secondary"
                  >
                    {group.label}
                  </div>
                  {group.items[0]?.kind === "category" ? (
                    <div
                      role="presentation"
                      className="grid grid-cols-2 gap-x-1 gap-y-0.5 px-1 pb-1 max-sm:grid-cols-1"
                    >
                      {group.items.map((option) => renderOption(option))}
                    </div>
                  ) : (
                    group.items.map((option) => renderOption(option))
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {view.count}
        </div>
      </DialogContent>
    </Dialog>
  );
}
