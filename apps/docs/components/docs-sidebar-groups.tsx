"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { getSidebarGroups, isSidebarLinkActive, type SidebarLink } from "@/lib/docs-nav";
import { useLocale } from "@/lib/use-locale";

const stateTransition =
  "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)]";

function NavLink({
  link,
  pathname,
  onNavigate,
  touch,
}: {
  link: SidebarLink;
  pathname: string;
  onNavigate?: () => void;
  touch?: boolean;
}) {
  const active = isSidebarLinkActive(link.href, pathname);
  const exact = pathname === link.href;
  const ariaCurrent = active ? (exact ? "page" : "true") : undefined;

  return (
    <li>
      <Link
        href={link.href}
        onClick={onNavigate}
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
              ? "bg-surface-raised text-content-primary"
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
 * Each row owns its background: the current page uses a neutral raised surface,
 * and hovered rows fade their own surface fill in place (no moving indicator).
 */
export function DocsSidebarGroups({
  onNavigate,
  touch,
}: {
  onNavigate?: () => void;
  touch?: boolean;
}) {
  const locale = useLocale();
  const pathname = usePathname() ?? "/";
  const sidebarGroups = getSidebarGroups(locale);

  return (
    <div className="flex flex-col gap-5">
      {sidebarGroups.map((group) => (
        <section key={group.id}>
          <p className="px-3 pb-1.5 text-label-sm text-content-tertiary">{group.title}</p>
          <ul aria-label={group.title} className="flex flex-col gap-0.5">
            {group.items.map((link) => (
              <NavLink
                key={link.href}
                link={link}
                pathname={pathname}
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
