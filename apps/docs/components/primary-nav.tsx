import Link from "next/link";
import { cn } from "@/lib/cn";

export type HeaderNavItem = {
  id: string;
  href: string;
  label: string;
  active: boolean;
  ariaCurrent?: "page" | "true";
};

/** Desktop primary navigation. The mobile menu renders the same items in a dialog. */
export function PrimaryNav({ ariaLabel, items }: { ariaLabel: string; items: HeaderNavItem[] }) {
  return (
    <nav aria-label={ariaLabel} className="ml-3 hidden lg:block">
      <ul className="flex items-center gap-0.5">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              aria-current={item.ariaCurrent}
              className={cn(
                "inline-flex h-9 items-center rounded-md px-2.5 text-label-md no-underline",
                "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                item.active
                  ? "text-accent-text"
                  : "text-content-secondary hover:bg-surface-raised hover:text-content-primary",
              )}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
