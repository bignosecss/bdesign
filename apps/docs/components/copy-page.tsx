"use client";

import { Menu } from "@pterosaurscannotfly/bdesign-react";
import { useRef } from "react";
import { getUi } from "@/lib/content/ui";
import { cn } from "@/lib/cn";
import { formatMessage } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import { useCopyState } from "@/lib/use-copy";
import { useLocale } from "@/lib/use-locale";

const stateTransition =
  "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

function CopyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0">
      <rect
        x="5.5"
        y="5.5"
        width="7"
        height="8"
        rx="1.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v6A1.5 1.5 0 0 0 4 10.5h.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0">
      <path
        d="M3.5 8.5l3 3 6-6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0">
      <path
        d="m4 6 4 4 4-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0 text-content-tertiary">
      <path
        d="M9.5 1.5h-6v13h9V4.5z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 1.5v3h3M5 8h6M5 10.8h4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0 text-content-tertiary">
      <path
        d="M13.5 9.5v3a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 1.5h5v5M14.5 1.5 7 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const menuItemClasses =
  "flex min-h-9 w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-body-md whitespace-nowrap text-content-primary no-underline";

/**
 * Split Copy Page control for every docs page: the main button fetches the
 * page's locale-specific static Markdown endpoint and copies it in place, and
 * the chevron opens a menu with the Markdown link and ChatGPT / Claude prompts
 * that contain the page's absolute .md URL.
 */
export function CopyPageButton({ mdHref }: { mdHref: string }) {
  const locale = useLocale();
  const ui = getUi(locale);
  const { state, announcement, report } = useCopyState();
  const cached = useRef<string | undefined>(undefined);
  const copied = state === "copied";
  const mdUrl = `${siteUrl}${mdHref}`;
  const prompt = formatMessage(ui.copyPage.prompt, { url: mdUrl });
  const chatGptHref = `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`;
  const claudeHref = `https://claude.ai/new?q=${encodeURIComponent(prompt)}`;
  const ariaLabel = copied
    ? ui.copyPage.copiedAria
    : state === "failed"
      ? ui.copyPage.failedAria
      : ui.copyPage.buttonAria;

  async function handleCopy() {
    let ok = true;
    try {
      let markdown = cached.current;
      if (markdown === undefined) {
        const response = await fetch(mdHref);
        if (!response.ok) throw new Error(`Markdown request failed: ${response.status}`);
        markdown = await response.text();
        cached.current = markdown;
      }
      await navigator.clipboard.writeText(markdown);
    } catch {
      ok = false;
    }
    report(ok);
  }

  return (
    <span
      className="relative inline-flex shrink-0 items-stretch"
      data-copy-page
      data-pagefind-ignore
      data-md-ignore
    >
      <button
        type="button"
        onClick={handleCopy}
        aria-label={ariaLabel}
        className={cn(
          "inline-flex h-9 min-w-28 items-center justify-center gap-1.5 rounded-l-md bg-surface-raised px-3 text-label-md whitespace-nowrap",
          stateTransition,
          focusRing,
          copied
            ? "text-accent-text"
            : state === "failed"
              ? "text-error-base"
              : "text-content-primary hover:bg-surface-raised-high",
        )}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
        <span>{copied ? ui.copyPage.copied : ui.copyPage.button}</span>
      </button>
      <Menu>
        <Menu.Trigger
          render={
            <button
              type="button"
              aria-label={ui.copyPage.moreAria}
              className={cn(
                "inline-flex h-9 w-8 items-center justify-center rounded-r-md border-l border-border-default bg-surface-raised text-content-secondary hover:bg-surface-raised-high hover:text-content-primary",
                stateTransition,
                focusRing,
              )}
            />
          }
        >
          <ChevronIcon />
        </Menu.Trigger>
        <Menu.Content className="min-w-52" data-pagefind-ignore data-md-ignore>
          <Menu.Item
            render={<a href={mdHref} target="_blank" rel="noreferrer" />}
            className={menuItemClasses}
          >
            <FileIcon />
            {ui.copyPage.viewMarkdown}
          </Menu.Item>
          <Menu.Item
            render={<a href={chatGptHref} target="_blank" rel="noreferrer" />}
            className={menuItemClasses}
          >
            <ExternalIcon />
            {ui.copyPage.openInChatGpt}
          </Menu.Item>
          <Menu.Item
            render={<a href={claudeHref} target="_blank" rel="noreferrer" />}
            className={menuItemClasses}
          >
            <ExternalIcon />
            {ui.copyPage.openInClaude}
          </Menu.Item>
        </Menu.Content>
      </Menu>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </span>
  );
}
