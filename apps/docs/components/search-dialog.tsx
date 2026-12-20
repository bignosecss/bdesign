"use client";

import { Dialog, IconButton } from "@bignosecss/bdesign-react";
import { useEffect, useRef, useState } from "react";

type PagefindUI = new (options: {
  element: HTMLElement;
  baseUrl: string;
  showSubResults: boolean;
  resetStyles: boolean;
}) => unknown;

type PagefindWindow = Window & { PagefindUI?: PagefindUI };

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "/bdesign";

let loaded: Promise<void> | undefined;

function loadPagefind(): Promise<void> {
  loaded ??= new Promise((resolve, reject) => {
    const prefix = `${BASE_PATH}/pagefind/`;
    const script = document.createElement("script");
    script.src = `${prefix}pagefind-ui.js`;
    script.onload = () => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `${prefix}pagefind-ui.css`;
      document.head.appendChild(link);
      resolve();
    };
    script.onerror = () => reject(new Error("Pagefind is only available in a built site."));
    document.head.appendChild(script);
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

    loadPagefind()
      .then(() => {
        const Pagefind = (window as PagefindWindow).PagefindUI;
        if (cancelled || !container.current || !Pagefind) return;
        container.current.replaceChildren();
        new Pagefind({
          element: container.current,
          baseUrl: `${BASE_PATH}/pagefind/`,
          showSubResults: true,
          resetStyles: false,
        });
        setError(null);
      })
      .catch((reason: Error) => {
        if (!cancelled) setError(reason.message);
      });

    return () => {
      cancelled = true;
    };
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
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
      <Dialog.Content className="w-[min(36rem,calc(100vw-2rem))]">
        <Dialog.Title>搜索文档</Dialog.Title>
        <Dialog.Description>按组件名、token 名或用法搜索。</Dialog.Description>
        <div ref={container} className="mt-4" />
        {error ? (
          <p className="mt-4 text-body-sm text-content-secondary">
            搜索索引在构建后可用。运行 <code className="font-mono">pnpm docs:build</code> 后再试。
          </p>
        ) : null}
      </Dialog.Content>
    </Dialog>
  );
}
