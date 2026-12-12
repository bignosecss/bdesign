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
      <Dialog.Trigger asChild>
        <IconButton label="搜索文档" variant="ghost" size="sm">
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
