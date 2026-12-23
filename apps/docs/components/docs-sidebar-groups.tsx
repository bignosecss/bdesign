"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { cn } from "@/lib/cn";
import { ANCHOR_JUMP_EVENT, HASH_CHANGE_EVENT, replaceHash } from "@/lib/docs-events";
import {
  isSidebarLinkActive,
  normalizePath,
  sidebarGroups,
  type SidebarLink,
} from "@/lib/docs-nav";

const stateTransition =
  "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)]";

const anchorHrefs = new Set(
  sidebarGroups
    .flatMap((group) => group.items.map((item) => item.href))
    .filter((href) => href.includes("#")),
);

function splitHref(href: string): { path: string; hash: string } {
  const index = href.indexOf("#");
  return index === -1
    ? { path: href, hash: "" }
    : { path: href.slice(0, index), hash: href.slice(index) };
}

/** Current URL hash, resynced after route changes and in-page hash replacements. */
function useLocationHash(pathname: string): string {
  const [hash, setHash] = useState("");

  useEffect(() => {
    const update = () => setHash(window.location.hash);
    update();
    window.addEventListener("hashchange", update);
    window.addEventListener("popstate", update);
    window.addEventListener(HASH_CHANGE_EVENT, update);
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("popstate", update);
      window.removeEventListener(HASH_CHANGE_EVENT, update);
    };
  }, [pathname]);

  return hash;
}

function NavLink({
  link,
  pathname,
  hash,
  onNavigate,
  touch,
}: {
  link: SidebarLink;
  pathname: string;
  hash: string;
  onNavigate?: () => void;
  touch?: boolean;
}) {
  const { path: linkPath, hash: linkHash } = splitHref(link.href);
  const baseActive = isSidebarLinkActive(link.href, pathname);
  // Anchor items (AI vocabulary categories) own the state only while their hash is current;
  // the page item stays active for plain visits and for other in-page section hashes.
  const active = linkHash
    ? pathname === linkPath && hash === linkHash
    : baseActive && !(hash.length > 0 && anchorHrefs.has(pathname + hash));
  const exact = pathname === link.href;
  const ariaCurrent = active ? (linkHash ? "location" : exact ? "page" : "true") : undefined;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (linkHash && pathname === linkPath) {
      event.preventDefault();
      const id = linkHash.slice(1);
      replaceHash(id);
      window.dispatchEvent(new CustomEvent(ANCHOR_JUMP_EVENT, { detail: { id } }));
      onNavigate?.();
      return;
    }
    onNavigate?.();
  };

  return (
    <li>
      <Link
        href={link.href}
        onClick={handleClick}
        aria-current={ariaCurrent}
        className={cn(
          "group flex w-full items-center no-underline focus-visible:outline-none",
          touch ? "min-h-11" : "h-7",
        )}
      >
        <span
          className={cn(
            "inline-flex items-center rounded-md px-3 font-medium",
            touch ? "min-h-11 text-body-md" : "h-7 text-body-sm",
            stateTransition,
            active
              ? "bg-accent-container text-accent-container-foreground"
              : "text-content-secondary group-hover:bg-surface-raised group-hover:text-content-primary",
            "group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-focus-ring",
          )}
        >
          {link.title}
        </span>
      </Link>
    </li>
  );
}

/**
 * Flat docs navigation shared by the desktop sidebar and mobile directory dialog.
 * Each row owns its background: the current page keeps an accent pill, and hovered rows
 * fade their own surface pill in place (no moving indicator to lag or smear).
 */
export function DocsSidebarGroups({
  onNavigate,
  touch,
}: {
  onNavigate?: () => void;
  touch?: boolean;
}) {
  const pathname = normalizePath(usePathname());
  const hash = useLocationHash(pathname);

  return (
    <div className="flex flex-col gap-5">
      {sidebarGroups.map((group) => (
        <section key={group.title}>
          <p className="px-3 pb-1.5 text-label-sm text-content-tertiary">{group.title}</p>
          <ul aria-label={group.title} className="flex flex-col gap-0.5">
            {group.items.map((link) => (
              <NavLink
                key={link.href}
                link={link}
                pathname={pathname}
                hash={hash}
                onNavigate={onNavigate}
                touch={touch}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
