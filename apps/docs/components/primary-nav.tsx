"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { ariaCurrentFor, matchesPath, primaryNav } from "@/lib/nav";

/** Desktop primary navigation. The mobile menu renders the same items in a dialog. */
export function PrimaryNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="主导航" className="ml-3 hidden lg:block">
      <ul className="flex items-center gap-0.5">
        {primaryNav.map((item) => {
          const active = matchesPath(pathname, item);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={ariaCurrentFor(pathname, item)}
                className={cn(
                  "inline-flex h-9 items-center rounded-md px-2.5 text-label-md no-underline",
                  "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                  active
                    ? "text-accent-text"
                    : "text-content-secondary hover:bg-surface-raised hover:text-content-primary",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
