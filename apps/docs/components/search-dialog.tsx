"use client";

import { Dialog } from "@bdesign-react/Dialog";
import { IconButton } from "@bdesign-react/IconButton";
import { useEffect, useRef, useState } from "react";
import { getUi } from "@/lib/content/ui";
import { formatMessage } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";

type PagefindUI = new (options: {
  element: HTMLElement;
  showSubResults: boolean;
  resetStyles: boolean;
  autofocus?: boolean;
  translations?: Record<string, string>;
  pagefind_options?: Record<string, unknown>;
}) => unknown;

type PagefindWindow = Window & { PagefindUI?: PagefindUI };

let loaded: Promise<void> | undefined;
let scriptElement: HTMLScriptElement | undefined;

function resetPagefind() {
  loaded = undefined;
  scriptElement?.remove();
  scriptElement = undefined;
}

function loadPagefind(): Promise<void> {
  loaded ??= new Promise<void>((resolve, reject) => {
    const prefix = "/pagefind/";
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
 * from the button or from the global Cmd/Ctrl+K shortcut. Pagefind indexes the
 * en and zh-cn languages separately; the active <html lang> and the explicit
 * language option both select the current locale's index.
 */
export function SearchDialog() {
  const locale = useLocale();
  const ui = getUi(locale);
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
          setError(ui.search.scriptError);
          return;
        }
        container.current.replaceChildren();
        new Pagefind({
          element: container.current,
          showSubResults: true,
          resetStyles: false,
          autofocus: true,
          translations: ui.search.translations,
          pagefind_options: { language: locale === "zh-CN" ? "zh-cn" : "en" },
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
  }, [open, locale, ui.search.scriptError, ui.search.translations]);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setError(null);
      }}
    >
      <Dialog.Trigger className="hidden h-10 items-center gap-2 rounded-full bg-surface-raised px-3 text-body-md text-content-secondary transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] hover:bg-surface-raised-high hover:text-content-primary motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:inline-flex">
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4">
          <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M13.2 13.2L17 17"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <span>{ui.search.triggerLabel}</span>
        <kbd className="font-mono text-caption text-content-tertiary">⌘K</kbd>
      </Dialog.Trigger>
      <Dialog.Trigger
        render={
          <IconButton
            label={ui.search.triggerAria}
            variant="ghost"
            size="sm"
            className="lg:hidden"
          />
        }
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4">
          <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M13.2 13.2L17 17"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </Dialog.Trigger>
      <Dialog.Content className="flex max-h-[calc(100dvh-2rem)] w-[min(36rem,calc(100vw-2rem))] flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <Dialog.Title>{ui.search.title}</Dialog.Title>
            <Dialog.Description>{ui.search.description}</Dialog.Description>
          </div>
          <Dialog.Close
            render={<IconButton label={ui.search.closeAria} variant="ghost" size="sm" />}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </Dialog.Close>
        </div>
        <div ref={container} className="mt-4 min-h-0 flex-1 overflow-y-auto" />
        {error ? (
          <p role="alert" className="mt-4 text-body-sm text-content-secondary">
            {formatMessage(ui.search.error, {})}
          </p>
        ) : null}
      </Dialog.Content>
    </Dialog>
  );
}
