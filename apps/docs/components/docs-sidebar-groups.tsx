"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { normalizePath, sidebarGroups, type SidebarLink } from "@/lib/docs-nav";

function NavLink({
  link,
  pathname,
  onNavigate,
}: {
  link: SidebarLink;
  pathname: string;
  onNavigate?: () => void;
}) {
  const active = pathname === link.href;
  return (
    <li>
      <Link
        href={link.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          "block rounded-md px-3 py-1.5 text-body-sm no-underline transition-colors",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
          active
            ? "bg-accent-container font-medium text-accent-container-foreground"
            : "text-content-secondary hover:bg-surface-raised hover:text-content-primary",
        )}
      >
        {link.title}
      </Link>
    </li>
  );
}

/** Grouped docs navigation shared by the desktop sidebar and mobile directory dialog. */
export function DocsSidebarGroups({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = normalizePath(usePathname());

  return (
    <>
      {sidebarGroups.map((group) => (
        <section key={group.title}>
          <p className="px-3 pb-1 text-label-sm text-content-tertiary">{group.title}</p>
          {group.overview ? (
            <ul className="flex flex-col gap-0.5">
              <NavLink link={group.overview} pathname={pathname} onNavigate={onNavigate} />
            </ul>
          ) : null}
          {group.items ? (
            <ul className="mt-0.5 flex flex-col gap-0.5">
              {group.items.map((link) => (
                <NavLink key={link.href} link={link} pathname={pathname} onNavigate={onNavigate} />
              ))}
            </ul>
          ) : null}
          {group.categories ? (
            <div className="mt-1 flex flex-col gap-1">
              {group.categories.map((category) => (
                <div key={category.title}>
                  <p className="px-3 pt-2 pb-1 text-label-sm text-content-tertiary">
                    {category.title}
                  </p>
                  <ul className="flex flex-col gap-0.5">
                    {category.items.map((link) => (
                      <NavLink
                        key={link.href}
                        link={link}
                        pathname={pathname}
                        onNavigate={onNavigate}
                      />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : null}
        </section>
      ))}
    </>
  );
}
