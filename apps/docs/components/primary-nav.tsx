"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { ariaCurrentFor, matchesPath, primaryNav } from "@/lib/nav";

/** Desktop primary navigation. The mobile menu renders the same items in a dialog. */
export function PrimaryNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="主导航" className="hidden lg:block">
      <ul className="flex items-center gap-1">
        {primaryNav.map((item) => {
          const active = matchesPath(pathname, item);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={ariaCurrentFor(pathname, item)}
                className={cn(
                  "inline-flex h-8 items-center rounded-full px-3 text-label-md no-underline transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                  active
                    ? "bg-surface-muted text-content-primary"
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
