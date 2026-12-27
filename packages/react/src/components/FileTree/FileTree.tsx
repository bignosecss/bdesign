"use client";

import { useState, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";

export type FileChangeStatus = "added" | "modified" | "removed" | "renamed";

export type FileTreeItem = {
  /** Stable item key. */
  id: string;
  /** Repo-relative file path using forward slashes. */
  path: string;
  /** Change status shown before the file name. Defaults to no status marker. */
  status?: FileChangeStatus;
  /** Optional trailing metadata, such as "+18 −4". */
  meta?: ReactNode;
};

export type FileTreeProps = {
  /** Accessible name of the file list. Required. */
  label: string;
  /** File changes to render as a tree grouped by path segments. */
  items: FileTreeItem[];
  /** Selected file id; matching file gets aria-current. */
  selectedId?: string;
  /** Called when a file row is activated. Rows are buttons only when provided. */
  onSelect?: (id: string) => void;
  /** Localized status names for assistive text. */
  labels?: Partial<Record<FileChangeStatus, string>>;
  /** Extra classes merged onto the wrapper. */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

type TreeNode = {
  name: string;
  path: string;
  children: Map<string, TreeNode>;
  file?: FileTreeItem;
};

const DEFAULT_LABELS: Record<FileChangeStatus, string> = {
  added: "Added",
  modified: "Modified",
  removed: "Removed",
  renamed: "Renamed",
};

const STATUS_LETTER: Record<FileChangeStatus, string> = {
  added: "A",
  modified: "M",
  removed: "D",
  renamed: "R",
};

const STATUS_TONE: Record<FileChangeStatus, string> = {
  added: "text-success-base",
  modified: "text-accent-text",
  removed: "text-error-base",
  renamed: "text-warning-base",
};

function buildTree(items: FileTreeItem[]): TreeNode {
  const root: TreeNode = { name: "", path: "", children: new Map() };
  for (const item of items) {
    const segments = item.path.split("/").filter(Boolean);
    if (segments.length === 0) continue;
    let current = root;
    segments.forEach((segment, index) => {
      const path = segments.slice(0, index + 1).join("/");
      let child = current.children.get(segment);
      if (!child) {
        child = { name: segment, path, children: new Map() };
        current.children.set(segment, child);
      }
      if (index === segments.length - 1) child.file = item;
      current = child;
    });
  }
  return root;
}

function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-3 shrink-0 text-content-tertiary"
    >
      <path d="m6 4 4 4-4 4" />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-3.5 shrink-0 text-content-tertiary"
    >
      <path d="M2.5 4.5a1 1 0 0 1 1-1h3l1.25 1.5h4.75a1 1 0 0 1 1 1v5.5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1Z" />
    </svg>
  );
}

/**
 * A compact changed-files tree grouped by path segments. Folders toggle
 * in place; file rows are flat buttons only when onSelect is supplied and use
 * a letter status marker with an accessible status word instead of colored dots.
 */
export function FileTree({
  label,
  items,
  selectedId,
  onSelect,
  labels,
  className,
  ref,
}: FileTreeProps) {
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const tree = buildTree(items);
  const statusLabels = { ...DEFAULT_LABELS, ...labels };

  const toggleFolder = (path: string) => {
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const renderFile = (item: FileTreeItem) => {
    const content = (
      <>
        {item.status ? (
          <>
            <span
              aria-hidden="true"
              className={cn(
                "w-3 shrink-0 text-center font-mono text-caption",
                STATUS_TONE[item.status],
              )}
            >
              {STATUS_LETTER[item.status]}
            </span>
            <span className="sr-only">{statusLabels[item.status]}</span>
          </>
        ) : (
          <span aria-hidden="true" className="w-3 shrink-0" />
        )}
        <span className="min-w-0 flex-1 truncate">
          {item.path.split("/").filter(Boolean).pop()}
        </span>
        {item.meta ? (
          <span className="shrink-0 font-mono text-caption tabular-nums text-content-tertiary">
            {item.meta}
          </span>
        ) : null}
      </>
    );
    const rowClass = cn(
      "flex min-h-7 w-full min-w-0 items-center gap-1.5 rounded-md px-1.5 py-1 text-left text-body-sm",
      "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
      selectedId === item.id
        ? "bg-surface-muted text-content-primary"
        : "text-content-secondary hover:bg-surface-muted hover:text-content-primary",
    );

    if (!onSelect) {
      return (
        <div
          data-file-change={item.id}
          data-change-status={item.status}
          aria-current={selectedId === item.id ? "true" : undefined}
          className={rowClass}
        >
          {content}
        </div>
      );
    }
    return (
      <button
        type="button"
        data-shape="surface"
        data-file-change={item.id}
        data-change-status={item.status}
        aria-current={selectedId === item.id ? "true" : undefined}
        onClick={() => onSelect(item.id)}
        className={rowClass}
      >
        {content}
      </button>
    );
  };

  const renderNode = (node: TreeNode): ReactNode => {
    if (node.file) {
      return <li key={node.file.id}>{renderFile(node.file)}</li>;
    }
    const open = !collapsed.has(node.path);
    const children = [...node.children.values()];
    return (
      <li key={node.path}>
        <button
          type="button"
          data-shape="surface"
          aria-expanded={open}
          onClick={() => toggleFolder(node.path)}
          className="flex min-h-7 w-full min-w-0 items-center gap-1.5 rounded-md px-1.5 py-1 text-left text-body-sm text-content-secondary transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] hover:bg-surface-muted hover:text-content-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
        >
          <span
            aria-hidden="true"
            className={cn(
              "flex transition-[rotate] motion-reduce:transition-none",
              open && "rotate-90",
            )}
          >
            <ChevronIcon />
          </span>
          <FolderIcon />
          <span className="min-w-0 flex-1 truncate">{node.name}</span>
        </button>
        {open ? (
          <ul className="ml-3 flex flex-col gap-0.5 border-l border-border-default pl-1.5">
            {children.map((child) => renderNode(child))}
          </ul>
        ) : null}
      </li>
    );
  };

  if (items.length === 0) return null;

  return (
    <div ref={ref} data-file-tree="" className={cn("w-full min-w-0", className)}>
      <ul aria-label={label} className="flex flex-col gap-0.5">
        {[...tree.children.values()].map((node) => renderNode(node))}
      </ul>
    </div>
  );
}
