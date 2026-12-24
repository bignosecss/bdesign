"use client";

import { Button, Heading, Tabs, Text } from "@pterosaurscannotfly/bdesign-react";
import Link from "next/link";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { packageManagers, type InstallCodeFile, type PackageManager } from "@/lib/install";
import { CopyButton } from "./copy-button";

function CommandRow({
  code,
  ariaLabel,
  marker,
}: {
  code: string;
  ariaLabel: string;
  marker: "cli" | "deps";
}) {
  return (
    <div
      data-command-row={marker}
      className="flex w-full flex-wrap items-center justify-between gap-2 rounded-md border border-border-default bg-surface-muted px-3 py-1.5"
    >
      <code
        data-install-command={marker}
        className="min-w-0 overflow-x-auto font-mono text-body-sm whitespace-nowrap text-content-primary"
      >
        {code}
      </code>
      <CopyButton text={code} label="复制" ariaLabel={ariaLabel} />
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
  return (
    <div
      role="group"
      aria-label="包管理器"
      className="inline-flex items-center gap-1 rounded-full bg-surface-muted p-1"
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
              "rounded-full px-2.5 py-1 font-mono text-caption transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none",
              active
                ? "bg-surface-default text-content-primary shadow-sm"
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
 * Files stay in the DOM while collapsed behind a bounded preview so find-in-page
 * and screen readers still reach the code; the toggle exposes aria-expanded and
 * points aria-controls at the code region. Collapsing or expanding has no
 * animation, so reduced motion needs no override.
 */
function CodeCard({ file, kind }: { file: InstallCodeFile; kind: "file" | "style" }) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  const cardAttrs =
    kind === "file" ? { "data-install-file": file.path } : { "data-install-style": file.path };
  const copyLabel = kind === "file" ? "复制源码" : "复制样式";
  const toggleLabel = expanded ? "收起" : "展开";
  return (
    <div
      {...cardAttrs}
      className="min-w-0 overflow-hidden rounded-lg border border-border-default bg-surface-default"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-default bg-surface-muted px-3 py-1.5">
        <span className="min-w-0 flex-1 basis-40 truncate font-mono text-label-sm text-content-secondary">
          {file.path}
        </span>
        <div className="ml-auto flex shrink-0 flex-wrap items-center gap-1">
          <Button
            type="button"
            variant="text"
            size="sm"
            aria-expanded={expanded}
            aria-controls={panelId}
            aria-label={`${toggleLabel}：${file.path}`}
            onClick={() => setExpanded((value) => !value)}
          >
            {toggleLabel}
          </Button>
          <CopyButton text={file.code} label="复制" ariaLabel={`${copyLabel}：${file.path}`} />
        </div>
      </div>
      <div
        id={panelId}
        data-install-code
        className={cn("min-w-0 overflow-hidden", !expanded && "max-h-40")}
      >
        <pre className="m-0 min-w-0 overflow-x-auto p-3 font-mono text-body-sm leading-relaxed text-content-primary">
          <code>{file.code}</code>
        </pre>
      </div>
    </div>
  );
}

/**
 * Installation panel for a component page: CLI (default) and Manual tabs share
 * one package-manager choice; Manual lists the transitive dependency install
 * command, every source file with bounded preview and copy, and the style
 * prerequisites derived from the registry item data.
 */
export function ComponentInstallation({
  name,
  slug,
  cliCommands,
  dependencyCommands,
  files,
  styles,
  usesChatStyles,
}: {
  name: string;
  slug: string;
  cliCommands: Record<PackageManager, string>;
  dependencyCommands: Record<PackageManager, string>;
  files: InstallCodeFile[];
  styles: InstallCodeFile[];
  usesChatStyles: boolean;
}) {
  const [manager, setManager] = useState<PackageManager>("pnpm");
  return (
    <div
      data-installation-card
      className="overflow-hidden rounded-lg border border-border-default bg-surface-default"
    >
      <Tabs defaultValue="cli" variant="filled" className="flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-default px-3 py-2">
          <Tabs.List aria-label="安装方式">
            <Tabs.Tab value="cli">CLI</Tabs.Tab>
            <Tabs.Tab value="manual">Manual</Tabs.Tab>
          </Tabs.List>
          <PackageManagerSwitch value={manager} onChange={setManager} />
        </div>
        <Tabs.Panel value="cli" className="p-3">
          <div data-install-panel="cli" className="flex flex-col gap-3">
            <Text as="p" size="body-sm" tone="secondary" className="max-w-2xl">
              CLI 把源码写入{" "}
              <code className="font-mono text-content-primary">@/components/ui/{slug}.tsx</code>
              ，并自动安装依赖、注入样式。首次使用需在 components.json 中配置 @bdesign 命名空间，见{" "}
              <Link
                href="/docs/getting-started/#cli-install"
                className="rounded-sm text-accent-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                快速开始 · 通过 shadcn CLI 安装
              </Link>
              。
            </Text>
            <CommandRow
              code={cliCommands[manager]}
              ariaLabel={`复制 CLI 安装命令：${name}`}
              marker="cli"
            />
          </div>
        </Tabs.Panel>
        <Tabs.Panel value="manual" className="p-3">
          <div data-install-panel="manual" className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <Heading level={3} size="sm">
                1. 安装依赖
              </Heading>
              <Text as="p" size="body-sm" tone="secondary" className="max-w-2xl">
                Manual 不自动安装依赖；先安装传递闭包用到的全部 npm 包（含
                @pterosaurscannotfly/bdesign）。
              </Text>
              <CommandRow
                code={dependencyCommands[manager]}
                ariaLabel={`复制依赖安装命令：${name}`}
                marker="deps"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Heading level={3} size="sm">
                2. 复制源码文件
              </Heading>
              <Text as="p" size="body-sm" tone="secondary" className="max-w-2xl">
                共 {files.length} 个文件，按依赖顺序排列，组件入口在最后；路径遵循 components.json
                的别名（默认省略 @/ 前缀，显示为 components/ui/… 与 lib/…）。
              </Text>
              <ul className="flex flex-col gap-2">
                {files.map((file) => (
                  <li key={file.path} className="min-w-0">
                    <CodeCard file={file} kind="file" />
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-2">
              <Heading level={3} size="sm">
                3. 样式前置
              </Heading>
              <Text as="p" size="body-sm" tone="secondary" className="max-w-2xl">
                在 @import &quot;tailwindcss&quot; 之后导入 token 样式并加入 md-state 基础规则。
                {usesChatStyles
                  ? '该组件还用到 Chat 共享样式（@theme、关键帧、.bds-chat-* 与 reduced-motion / forced-colors 规则）：把 chat.css 与 app.css 放在同一目录，下方 app.css 已用 @import "./chat.css"; 引入它。'
                  : ""}
                项目没有 Tailwind 时可改用编译版 npm 包。
              </Text>
              <ul className="flex flex-col gap-2">
                {styles.map((style) => (
                  <li key={style.path} className="min-w-0">
                    <CodeCard file={style} kind="style" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Tabs.Panel>
      </Tabs>
    </div>
  );
}
