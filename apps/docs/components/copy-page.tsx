"use client";

import { Button } from "@bdesign-react/Button";
import { IconButton } from "@bdesign-react/IconButton";
import { Menu } from "@bdesign-react/Menu";
import { useRef } from "react";
import { getUi } from "@/lib/content/ui";
import { cn } from "@/lib/cn";
import { formatMessage } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import { useCopyState } from "@/lib/use-copy";
import { useLocale } from "@/lib/use-locale";

function CopyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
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
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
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

function ErrorIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.75v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="8" cy="11" r="0.75" fill="currentColor" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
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

/**
 * Split Copy Page control for every docs page. The main Button fetches the
 * page's locale-specific static Markdown endpoint and copies it in place,
 * changing its visible label from the localized copy label to the copied or
 * failed label; clicking again after a failure retries. The joined IconButton
 * opens a Menu with the Markdown link and ChatGPT / Claude prompts that contain
 * the page's absolute .md URL.
 */
export function CopyPageButton({ mdHref }: { mdHref: string }) {
  const locale = useLocale();
  const ui = getUi(locale);
  const { state, announcement, report } = useCopyState(2000, 4000);
  const cached = useRef<string | undefined>(undefined);
  const pending = useRef<Promise<string> | undefined>(undefined);
  const copied = state === "copied";
  const failed = state === "failed";
  const label = copied ? ui.copyPage.copied : failed ? ui.copyPage.copyFailed : ui.copyPage.button;
  const mdUrl = `${siteUrl}${mdHref}`;
  const prompt = formatMessage(ui.copyPage.prompt, { url: mdUrl });
  const chatGptHref = `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`;
  const claudeHref = `https://claude.ai/new?q=${encodeURIComponent(prompt)}`;

  async function loadMarkdown() {
    if (cached.current !== undefined) return cached.current;
    if (pending.current === undefined) {
      pending.current = fetch(mdHref)
        .then(async (response) => {
          if (!response.ok) throw new Error(`Markdown request failed: ${response.status}`);
          const markdown = await response.text();
          cached.current = markdown;
          return markdown;
        })
        .finally(() => {
          pending.current = undefined;
        });
    }
    return pending.current;
  }

  async function handleCopy() {
    let ok = true;
    try {
      const markdown = await loadMarkdown();
      await navigator.clipboard.writeText(markdown);
    } catch {
      ok = false;
    }
    report(ok);
  }

  return (
    <span
      role="group"
      aria-label={ui.copyPage.groupAria}
      className="relative inline-flex shrink-0 items-stretch rounded-full bg-button-secondary-bg"
      data-copy-page
      data-pagefind-ignore
      data-md-ignore
    >
      <Button
        variant="tonal"
        size="md"
        onClick={handleCopy}
        className={cn("min-w-36", failed && "text-error-base")}
        aria-description={failed ? ui.copyPage.retryAria : undefined}
      >
        {copied ? <CheckIcon /> : failed ? <ErrorIcon /> : <CopyIcon />}
        <span>{label}</span>
      </Button>
      <span aria-hidden="true" className="w-px shrink-0 self-stretch bg-border-default" />
      <Menu>
        <Menu.Trigger
          render={<IconButton label={ui.copyPage.moreAria} variant="tonal" size="md" />}
        >
          <ChevronIcon />
        </Menu.Trigger>
        <Menu.Content data-pagefind-ignore data-md-ignore>
          <Menu.Item
            render={<a href={mdHref} target="_blank" rel="noreferrer" />}
            className="no-underline"
          >
            <FileIcon />
            <span>
              {ui.copyPage.viewMarkdown}
              <span className="sr-only">{ui.copyPage.newTabSuffix}</span>
            </span>
          </Menu.Item>
          <Menu.Item
            render={<a href={chatGptHref} target="_blank" rel="noreferrer" />}
            className="no-underline"
          >
            <ExternalIcon />
            <span>
              {ui.copyPage.openInChatGpt}
              <span className="sr-only">{ui.copyPage.newTabSuffix}</span>
            </span>
          </Menu.Item>
          <Menu.Item
            render={<a href={claudeHref} target="_blank" rel="noreferrer" />}
            className="no-underline"
          >
            <ExternalIcon />
            <span>
              {ui.copyPage.openInClaude}
              <span className="sr-only">{ui.copyPage.newTabSuffix}</span>
            </span>
          </Menu.Item>
        </Menu.Content>
      </Menu>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </span>
  );
}
