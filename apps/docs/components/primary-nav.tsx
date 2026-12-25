"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getUi } from "@/lib/content/ui";
import { cn } from "@/lib/cn";
import { localePath } from "@/lib/i18n";
import { ariaCurrentFor, getPrimaryNav, matchesPath } from "@/lib/nav";
import { useLocale } from "@/lib/use-locale";

/** Desktop primary navigation. The mobile menu renders the same items in a dialog. */
export function PrimaryNav() {
  const pathname = usePathname() ?? "/";
  const locale = useLocale();
  const ui = getUi(locale);
  const primaryNav = getPrimaryNav(locale);

  return (
    <nav aria-label={ui.header.navAria} className="ml-3 hidden lg:block">
      <ul className="flex items-center gap-0.5">
        {primaryNav.map((item) => {
          const active = matchesPath(pathname, item);
          return (
            <li key={item.id}>
              <Link
                href={localePath(locale, item.href)}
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
