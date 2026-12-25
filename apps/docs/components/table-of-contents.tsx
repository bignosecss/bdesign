"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { getUi } from "@/lib/content/ui";
import { cn } from "@/lib/cn";
import type { TocItem, TocTreeNode } from "@/lib/docs-nav";
import {
  createProgrammaticScrollLock,
  type ProgrammaticScrollLock,
} from "@/lib/programmatic-scroll";
import { useLocale } from "@/lib/use-locale";

const stateTransition =
  "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)]";
const dotTransition =
  "transition-opacity duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";
const itemBase = `flex items-center rounded-sm py-1.5 text-body-sm no-underline ${stateTransition} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring`;

function Dot({ active }: { active: boolean }) {
  return (
    <span aria-hidden="true" className="inline-flex w-3 shrink-0 items-center">
      <span
        className={cn(
          "size-1 rounded-full bg-accent-text",
          dotTransition,
          active ? "opacity-100" : "opacity-0",
        )}
      />
    </span>
  );
}

function collectIds(tree: TocTreeNode[]): string[] {
  const ids: string[] = [];
  for (const node of tree) {
    if (node.id) ids.push(node.id);
    if (node.children) ids.push(...collectIds(node.children));
  }
  return ids;
}

function depthIndent(depth: number): string | undefined {
  if (depth === 0) return undefined;
  return depth === 1 ? "pl-3" : "pl-6";
}

/**
 * Right-hand "on this page" TOC. Foundations render a page tree; every other
 * route renders the page's flat section list. Scroll-spy marks the current
 * anchor; page links mark the current route.
 */
export function TableOfContents({
  pathname,
  items,
  tree,
}: {
  pathname: string;
  items: TocItem[];
  tree?: TocTreeNode[] | null;
}) {
  const locale = useLocale();
  const ui = getUi(locale);
  const anchorIds = useMemo(
    () => (tree ? collectIds(tree) : items.map((item) => item.id)),
    [tree, items],
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const lockRef = useRef<ProgrammaticScrollLock | null>(null);

  useEffect(() => {
    setActiveId(null);
  }, [pathname]);

  useEffect(() => {
    if (anchorIds.length === 0) return;
    let frame = 0;
    const computeActive = () => {
      let current: string | null = null;
      for (const id of anchorIds) {
        const element = document.getElementById(id);
        if (!element) continue;
        // Match where scrollIntoView lands: scroll-padding-top (5rem) plus the
        // element's own scroll-margin (term cards clear the sticky filter bar).
        const margin = Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
        if (element.getBoundingClientRect().top <= 88 + margin) current = id;
      }
      return current;
    };
    const update = () => {
      frame = 0;
      if (lockRef.current?.isLocked()) return;
      setActiveId(computeActive());
    };
    const recompute = () => {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      update();
    };
    const lock = createProgrammaticScrollLock({
      document,
      window,
      onUserTakeover: recompute,
    });
    lockRef.current = lock;
    const onScroll = () => {
      if (lock.isLocked() || frame) return;
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      lock.dispose();
      if (lockRef.current === lock) lockRef.current = null;
    };
  }, [anchorIds, pathname]);

  if (!tree && items.length === 0) return null;

  const goToAnchor = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.history.pushState(null, "", `#${id}`);
    setActiveId(id);
    const element = document.getElementById(id);
    const lock = lockRef.current;
    if (!element) {
      lock?.cancel();
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
    if (lock) {
      lock.start(element, { id, behavior });
    } else {
      element.scrollIntoView({ behavior, block: "start" });
    }
  };

  const anchorItem = (label: string, id: string, depth: number, key: string) => {
    const active = activeId === id;
    return (
      <a
        key={key}
        href={`#${id}`}
        aria-current={active ? "location" : undefined}
        onClick={(event) => goToAnchor(event, id)}
        className={cn(
          itemBase,
          "hover:text-content-primary",
          depthIndent(depth),
          active
            ? "text-content-primary"
            : depth > 1
              ? "text-content-tertiary"
              : "text-content-navigation",
        )}
      >
        <Dot active={active} />
        <span className="min-w-0">{label}</span>
      </a>
    );
  };

  const pageItem = (label: string, href: string, depth: number, active: boolean, key: string) => (
    <Link
      key={key}
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        itemBase,
        "hover:text-content-primary",
        depthIndent(depth),
        active ? "text-content-primary" : "text-content-navigation",
      )}
    >
      <Dot active={active} />
      <span className="min-w-0">{label}</span>
    </Link>
  );

  const renderTree = (nodes: TocTreeNode[], depth: number, path: string): ReactNode =>
    nodes.map((node, index) => {
      const key = `${path}-${node.label}-${index}`;
      const link = node.href
        ? pageItem(node.label, node.href, depth, Boolean(node.active), key)
        : node.id
          ? anchorItem(node.label, node.id, depth, key)
          : null;
      if (!link) return null;
      return (
        <li key={key}>
          {link}
          {node.children?.length ? (
            <ul className="mt-0.5 flex flex-col gap-0.5">
              {renderTree(node.children, depth + 1, key)}
            </ul>
          ) : null}
        </li>
      );
    });

  return (
    <aside aria-label={ui.toc.title} className="hidden w-48 shrink-0 xl:block" data-pagefind-ignore>
      <nav
        aria-label={ui.toc.navAria}
        className="bd-scroll sticky top-20 flex max-h-[calc(100dvh-6rem)] flex-col gap-1.5 overflow-y-auto pr-1"
      >
        <p className="text-label-sm text-content-tertiary">{ui.toc.title}</p>
        {tree ? (
          <ul className="flex flex-col gap-0.5">{renderTree(tree, 0, "toc")}</ul>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {items.map((item) => (
              <li key={item.id}>{anchorItem(item.label, item.id, 0, item.id)}</li>
            ))}
          </ul>
        )}
      </nav>
    </aside>
  );
}
