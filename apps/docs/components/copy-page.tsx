"use client";

import { IconButton } from "@bdesign-react/IconButton";
import { Menu, MenuTrigger, MenuContent, MenuItem } from "@bdesign-react/Menu";
import { useRef } from "react";
import { getUi } from "@/lib/content/ui";
import { formatMessage } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import { CopyButton, type CopyButtonLabels } from "../../../packages/react/src/lib/copy-button";
import { useLocale } from "@/lib/use-locale";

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
 * Split Copy Page control for every docs page. The main action is the shared
 * CopyButton in its page-level `button` tier: it fetches the page's
 * locale-specific static Markdown endpoint, copies it in place, changes its
 * visible label from the localized copy label to the copied or failed label,
 * and holds its width through stacked complete content groups; clicking again
 * after a failure retries. The joined IconButton opens a Menu with the Markdown link
 * and ChatGPT / Claude prompts that contain the page's absolute .md URL.
 */
export function CopyPageButton({ mdHref }: { mdHref: string }) {
  const locale = useLocale();
  const ui = getUi(locale);
  const cached = useRef<string | undefined>(undefined);
  const pending = useRef<Promise<string> | undefined>(undefined);
  const labels: CopyButtonLabels = {
    copy: ui.copyPage.button,
    copied: ui.copyPage.copied,
    failed: ui.copyPage.copyFailed,
  };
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

  return (
    <span
      role="group"
      aria-label={ui.copyPage.groupAria}
      className="relative inline-flex shrink-0 items-stretch rounded-full bg-surface-raised"
      data-copy-page
      data-pagefind-ignore
      data-md-ignore
    >
      <CopyButton
        text={loadMarkdown}
        labels={labels}
        size="button"
        buttonVariant="tonal"
        className="bg-surface-raised text-content-primary"
        failedClassName="text-error-base"
        failedAriaDescription={ui.copyPage.retryAria}
      />
      <span aria-hidden="true" className="w-px shrink-0 self-stretch bg-border-default" />
      <Menu>
        <MenuTrigger render={<IconButton label={ui.copyPage.moreAria} variant="ghost" size="md" />}>
          <ChevronIcon />
        </MenuTrigger>
        <MenuContent data-pagefind-ignore data-md-ignore>
          <MenuItem
            render={<a href={mdHref} target="_blank" rel="noreferrer" />}
            className="no-underline"
          >
            <FileIcon />
            <span>
              {ui.copyPage.viewMarkdown}
              <span className="sr-only">{ui.copyPage.newTabSuffix}</span>
            </span>
          </MenuItem>
          <MenuItem
            render={<a href={chatGptHref} target="_blank" rel="noreferrer" />}
            className="no-underline"
          >
            <ExternalIcon />
            <span>
              {ui.copyPage.openInChatGpt}
              <span className="sr-only">{ui.copyPage.newTabSuffix}</span>
            </span>
          </MenuItem>
          <MenuItem
            render={<a href={claudeHref} target="_blank" rel="noreferrer" />}
            className="no-underline"
          >
            <ExternalIcon />
            <span>
              {ui.copyPage.openInClaude}
              <span className="sr-only">{ui.copyPage.newTabSuffix}</span>
            </span>
          </MenuItem>
        </MenuContent>
      </Menu>
    </span>
  );
}
