"use client";

import { Heading } from "@bdesign-react/Heading";
import { Tabs } from "@bdesign-react/Tabs";
import { useEffect, useId, useRef, useState } from "react";
import { getUi } from "@/lib/content/ui";
import { cn } from "@/lib/cn";
import { formatMessage } from "@/lib/i18n";
import { packageManagers, type InstallCodeFile, type PackageManager } from "@/lib/install";
import { useLocale } from "@/lib/use-locale";
import { CopyButton } from "./copy-button";

const COLLAPSED_HEIGHT = 160;
const stateTransition =
  "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

function ChevronDownIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3 shrink-0">
      <path
        d="m4 6 4 4 4-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CommandRow({
  code,
  ariaLabel,
  marker,
}: {
  code: string;
  ariaLabel: string;
  marker: "cli" | "deps";
}) {
  const ui = getUi(useLocale());
  return (
    <div
      data-command-row={marker}
      className="flex min-h-11 w-full items-center gap-2.5 rounded-lg bg-surface-raised py-2 pr-2 pl-4"
    >
      <code
        data-install-command={marker}
        data-md-lang="bash"
        className="bd-no-scrollbar min-w-0 flex-1 overflow-x-auto font-mono text-code whitespace-nowrap text-content-primary"
      >
        {code}
      </code>
      <CopyButton text={code} label={ui.installation.copy} ariaLabel={ariaLabel} />
    </div>
  );
}

/**
 * Package-manager choice shared by the CLI command and Manual step 1. These are
 * pressed toggle buttons rather than tabs: all four change one command in place
 * instead of switching panels, so `aria-pressed` carries the state.
 */
function PackageManagerSwitch({
  value,
  onChange,
}: {
  value: PackageManager;
  onChange: (next: PackageManager) => void;
}) {
  const ui = getUi(useLocale());
  return (
    <div
      role="group"
      aria-label={ui.installation.packageManagerAria}
      className="inline-flex items-center gap-0.5 rounded-lg bg-surface-raised p-1"
    >
      {packageManagers.map((manager) => {
        const active = manager === value;
        return (
          <button
            key={manager}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(manager)}
            className={cn(
              "inline-flex h-6 items-center rounded-sm px-2 font-mono text-caption whitespace-nowrap",
              stateTransition,
              focusRing,
              active
                ? "bg-surface-page text-content-primary shadow-sm"
                : "text-content-secondary hover:text-content-primary",
            )}
          >
            {manager}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Manual source file: the code body keeps a bounded 160px preview while
 * collapsed with a bottom mask fade and a centered "expand all" button. Overflow
 * is measured with ResizeObserver so short files show neither; panels start
 * hidden inside the Manual tab, so measurement waits until the panel is visible.
 * The header toggle owns aria-expanded / aria-controls; the expand-all shortcut
 * only expands and carries no aria-expanded so it stays outside disclosure loops.
 */
function CodeCard({ file, kind }: { file: InstallCodeFile; kind: "file" | "style" }) {
  const ui = getUi(useLocale());
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const codeRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const cardAttrs =
    kind === "file" ? { "data-install-file": file.path } : { "data-install-style": file.path };
  const copyLabel = kind === "file" ? ui.installation.copySource : ui.installation.copyStyle;
  const toggleLabel = expanded ? ui.installation.collapse : ui.installation.expand;
  const showFade = !expanded && overflowing;
  const codeLang = file.path.endsWith(".css") ? "css" : "tsx";

  useEffect(() => {
    const node = codeRef.current;
    if (!node) return;
    const measure = () => {
      // Hidden Manual panels report no boxes; measure once the panel is shown.
      if (node.getClientRects().length === 0) return;
      const next = node.scrollHeight > COLLAPSED_HEIGHT + 1;
      setOverflowing((current) => (current === next ? current : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [expanded]);

  return (
    <div
      {...cardAttrs}
      data-code-file
      data-md-label={file.path}
      className="flex min-w-0 flex-col gap-2"
    >
      <div className="flex items-center justify-between gap-3">
        <span
          data-md-ignore
          className="min-w-0 flex-1 truncate font-mono text-label-sm text-content-secondary"
        >
          {file.path}
        </span>
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={panelId}
            aria-label={formatMessage(ui.installation.toggleAria, {
              action: toggleLabel,
              path: file.path,
            })}
            onClick={() => setExpanded((value) => !value)}
            className={cn(
              "inline-flex h-7 items-center rounded-sm px-2 text-label-sm text-content-secondary hover:bg-surface-raised hover:text-content-primary",
              stateTransition,
              focusRing,
            )}
          >
            {toggleLabel}
          </button>
          <CopyButton
            text={file.code}
            label={ui.installation.copy}
            ariaLabel={formatMessage(ui.installation.copyAria, {
              action: copyLabel,
              path: file.path,
            })}
          />
        </div>
      </div>
      <div className="relative">
        <div
          ref={codeRef}
          id={panelId}
          data-install-code
          className={cn(
            "min-w-0 overflow-hidden rounded-lg bg-surface-raised",
            !expanded && "max-h-40",
            showFade && "bd-code-fade",
          )}
        >
          <pre
            className={cn(
              "m-0 min-w-0 overflow-x-auto p-4 font-mono text-code leading-relaxed text-content-primary",
              showFade && "pb-12",
            )}
          >
            <code data-md-lang={codeLang}>{file.code}</code>
          </pre>
        </div>
        {showFade ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-[1] flex justify-center">
            <button
              type="button"
              data-expand-all
              onClick={() => setExpanded(true)}
              className={cn(
                "pointer-events-auto inline-flex h-7 items-center gap-1 rounded-full bg-surface-default px-3 text-label-sm font-semibold whitespace-nowrap text-content-primary shadow-sm hover:bg-surface-raised",
                stateTransition,
                focusRing,
              )}
            >
              <ChevronDownIcon />
              {ui.installation.expandAll}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Installation panel for a component page: CLI (default) and Manual tabs share
 * one package-manager choice. CLI is only the command row; Manual lists the
 * numbered steps with dependency command, source files and style prerequisites.
 * Both panels stay mounted so build-time Markdown includes both without
 * depending on the selected tab.
 */
export function ComponentInstallation({
  name,
  cliCommands,
  dependencyCommands,
  files,
  styles,
}: {
  name: string;
  slug: string;
  cliCommands: Record<PackageManager, string>;
  dependencyCommands: Record<PackageManager, string>;
  files: InstallCodeFile[];
  styles: InstallCodeFile[];
  usesChatStyles: boolean;
}) {
  const ui = getUi(useLocale());
  const [manager, setManager] = useState<PackageManager>("pnpm");
  const tabClasses =
    "-mb-px px-0.5 pt-1.5 pb-2.5 text-label-md data-[active]:border-accent-text data-[active]:text-content-primary";
  return (
    <div data-installation-card className="flex flex-col">
      <Tabs defaultValue="cli" variant="underlined" className="flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border-default">
          <Tabs.List aria-label={ui.installation.tabsAria} className="-mb-px gap-5 border-b-0">
            <Tabs.Tab value="cli" className={tabClasses}>
              {ui.installation.cli}
            </Tabs.Tab>
            <Tabs.Tab value="manual" className={tabClasses}>
              {ui.installation.manual}
            </Tabs.Tab>
          </Tabs.List>
          <div className="pb-2">
            <PackageManagerSwitch value={manager} onChange={setManager} />
          </div>
        </div>
        <Tabs.Panel value="cli" keepMounted>
          <div data-install-panel="cli" data-md-label="CLI">
            <CommandRow
              code={cliCommands[manager]}
              ariaLabel={formatMessage(ui.installation.copyCli, { name })}
              marker="cli"
            />
          </div>
        </Tabs.Panel>
        <Tabs.Panel value="manual" keepMounted>
          <div data-install-panel="manual" data-md-label="Manual" className="flex flex-col gap-7">
            <div className="flex flex-col gap-3">
              <Heading level={3} size="sm">
                {ui.installation.stepDependencies}
              </Heading>
              <CommandRow
                code={dependencyCommands[manager]}
                ariaLabel={formatMessage(ui.installation.copyDependencies, { name })}
                marker="deps"
              />
            </div>
            <div className="flex flex-col gap-3">
              <Heading level={3} size="sm">
                {ui.installation.stepFiles}
              </Heading>
              <div className="flex flex-col gap-6">
                {files.map((file) => (
                  <CodeCard key={file.path} file={file} kind="file" />
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <Heading level={3} size="sm">
                {ui.installation.stepStyles}
              </Heading>
              <div className="flex flex-col gap-6">
                {styles.map((style) => (
                  <CodeCard key={style.path} file={style} kind="style" />
                ))}
              </div>
            </div>
          </div>
        </Tabs.Panel>
      </Tabs>
    </div>
  );
}
