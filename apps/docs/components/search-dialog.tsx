"use client";

import { Dialog, IconButton } from "@bignosecss/bdesign-react";
import { useEffect, useRef, useState } from "react";

type PagefindUI = new (options: {
  element: HTMLElement;
  showSubResults: boolean;
  resetStyles: boolean;
  autofocus?: boolean;
  translations?: Record<string, string>;
}) => unknown;

type PagefindWindow = Window & { PagefindUI?: PagefindUI };

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "/bdesign";

/** Pagefind UI's built-in strings, translated for the Chinese-first site. */
const PAGEFIND_TRANSLATIONS: Record<string, string> = {
  placeholder: "搜索文档…",
  clear_search: "清除",
  load_more: "加载更多结果",
  search_label: "搜索本站文档",
  filters_label: "筛选",
  zero_results: "没有找到 [SEARCH_TERM] 的结果",
  many_results: "找到 [COUNT] 条 [SEARCH_TERM] 的结果",
  one_result: "找到 [COUNT] 条 [SEARCH_TERM] 的结果",
  total_zero_results: "没有结果",
  total_one_result: "[COUNT] 条结果",
  total_many_results: "[COUNT] 条结果",
  alt_search: "没有找到 [SEARCH_TERM] 的结果，改为显示 [DIFFERENT_TERM] 的结果",
  search_suggestion: "没有找到 [SEARCH_TERM] 的结果，可以尝试以下搜索：",
  searching: "正在搜索 [SEARCH_TERM]…",
  results_label: "搜索结果",
  keyboard_navigate: "导航",
  keyboard_select: "选择",
  keyboard_clear: "清除",
  keyboard_close: "关闭",
  keyboard_search: "搜索",
  error_search: "搜索失败",
  filter_selected_one: "已选 [COUNT] 项",
  filter_selected_many: "已选 [COUNT] 项",
  input_hint: "输入时结果会实时出现",
  loading: "正在加载",
};

let loaded: Promise<void> | undefined;
let scriptElement: HTMLScriptElement | undefined;

function resetPagefind() {
  loaded = undefined;
  scriptElement?.remove();
  scriptElement = undefined;
}

function loadPagefind(): Promise<void> {
  loaded ??= new Promise<void>((resolve, reject) => {
    const prefix = `${BASE_PATH}/pagefind/`;
    const script = document.createElement("script");
    scriptElement = script;
    script.src = `${prefix}pagefind-ui.js`;
    script.onload = () => {
      if (!(window as PagefindWindow).PagefindUI) {
        reject(new Error("Pagefind UI did not load."));
        return;
      }
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `${prefix}pagefind-ui.css`;
      document.head.appendChild(link);
      resolve();
    };
    script.onerror = () => {
      reject(new Error("Pagefind is only available in a built site."));
    };
    document.head.appendChild(script);
  }).catch((error: Error) => {
    resetPagefind();
    throw error;
  });
  return loaded;
}

/**
 * Search entry for both shells: a visible capsule on desktop and an icon button
 * below the desktop breakpoint, backed by one Pagefind dialog. The dialog opens
 * from the button or from the global Cmd/Ctrl+K shortcut.
 */
export function SearchDialog() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let frame: number | undefined;
    let attempts = 0;
    let userMoved = false;

    // The dialog opens before the Pagefind input mounts, and Base UI queues its own
    // initial focus in a requestAnimationFrame. Keep the input focused across those
    // frames, but stop as soon as the user clicks or tabs while the dialog is open.
    function focusSearchInput() {
      if (cancelled || userMoved) return;
      const input = container.current?.querySelector<HTMLInputElement>(
        ".pagefind-ui__search-input",
      );
      if (input && document.activeElement !== input) input.focus();
      attempts += 1;
      if (attempts < 12) frame = requestAnimationFrame(focusSearchInput);
    }

    function onPointerDown() {
      userMoved = true;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Tab") userMoved = true;
    }

    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);

    loadPagefind()
      .then(() => {
        const Pagefind = (window as PagefindWindow).PagefindUI;
        if (cancelled || !container.current) return;
        if (!Pagefind) {
          resetPagefind();
          setError("Pagefind UI did not load.");
          return;
        }
        container.current.replaceChildren();
        new Pagefind({
          element: container.current,
          showSubResults: true,
          resetStyles: false,
          autofocus: true,
          translations: PAGEFIND_TRANSLATIONS,
        });
        setError(null);
        focusSearchInput();
      })
      .catch((reason: Error) => {
        if (!cancelled) setError(reason.message);
      });

    return () => {
      cancelled = true;
      if (frame !== undefined) cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setError(null);
      }}
    >
      <Dialog.Trigger className="hidden h-9 items-center gap-2 rounded-full border border-border-default bg-surface-default pr-2 pl-3 text-label-sm text-content-secondary transition-colors hover:border-border-strong hover:text-content-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:inline-flex">
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-3.5">
          <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M13.2 13.2L17 17"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <span>搜索文档…</span>
        <kbd className="rounded-sm border border-border-default bg-surface-muted px-1.5 py-0.5 font-mono text-caption text-content-secondary">
          ⌘K
        </kbd>
      </Dialog.Trigger>
      <Dialog.Trigger asChild>
        <IconButton label="搜索文档" variant="ghost" size="sm" className="lg:hidden">
          <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4">
            <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M13.2 13.2L17 17"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </IconButton>
      </Dialog.Trigger>
      <Dialog.Content className="flex max-h-[calc(100dvh-2rem)] w-[min(36rem,calc(100vw-2rem))] flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <Dialog.Title>搜索文档</Dialog.Title>
            <Dialog.Description>按组件名、token 名或用法搜索。</Dialog.Description>
          </div>
          <Dialog.Close asChild>
            <IconButton label="关闭搜索" variant="ghost" size="sm">
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
                <path
                  d="M4 4l8 8M12 4l-8 8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </IconButton>
          </Dialog.Close>
        </div>
        <div ref={container} className="mt-4 min-h-0 flex-1 overflow-y-auto" />
        {error ? (
          <p role="alert" className="mt-4 text-body-sm text-content-secondary">
            搜索索引在构建后可用。运行 <code className="font-mono">pnpm docs:build</code> 后再试。
          </p>
        ) : null}
      </Dialog.Content>
    </Dialog>
  );
}
