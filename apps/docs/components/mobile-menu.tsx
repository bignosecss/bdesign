"use client";

import { Badge, Button, Dialog, IconButton } from "@pterosaurscannotfly/bdesign-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { getUi } from "@/lib/content/ui";
import { cn } from "@/lib/cn";
import { formatMessage, localePath } from "@/lib/i18n";
import {
  ariaCurrentFor,
  githubUrl,
  licenseUrl,
  matchesPath,
  quickStartHref,
  getPrimaryNav,
} from "@/lib/nav";
import { useLocale } from "@/lib/use-locale";

/** Compact navigation below the desktop breakpoint, rendered in a bdesign Dialog drawer. */
export function MobileMenu({ version }: { version: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() ?? "/";
  const locale = useLocale();
  const ui = getUi(locale);
  const primaryNav = getPrimaryNav(locale);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        render={
          <IconButton label={ui.mobileMenu.open} variant="ghost" size="sm" className="lg:hidden" />
        }
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4">
          <path
            d="M3 5.5h14M3 10h14M3 14.5h14"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </Dialog.Trigger>
      <Dialog.Content
        data-pagefind-ignore
        className="left-0 top-0 h-dvh w-[min(20rem,85vw)] translate-x-0 translate-y-0 overflow-y-auto rounded-none rounded-r-lg p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <Dialog.Title>{ui.mobileMenu.title}</Dialog.Title>
          <Dialog.Close
            render={<IconButton label={ui.mobileMenu.close} variant="ghost" size="sm" />}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </Dialog.Close>
        </div>

        <nav aria-label={ui.mobileMenu.navAria} className="mt-5">
          <ul className="flex flex-col gap-1">
            {primaryNav.map((item) => {
              const active = matchesPath(pathname, item);
              return (
                <li key={item.id}>
                  <Link
                    href={localePath(locale, item.href)}
                    aria-current={ariaCurrentFor(pathname, item)}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex h-11 items-center rounded-md px-3 text-label-md no-underline transition-colors",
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

        <div className="mt-6 flex flex-col gap-3 pt-2">
          <Button
            render={
              <Link href={localePath(locale, quickStartHref)} onClick={() => setOpen(false)} />
            }
            variant="filled"
          >
            {ui.mobileMenu.quickStart}
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              className="text-label-sm text-accent-text underline underline-offset-2"
            >
              {ui.mobileMenu.github}
            </a>
            <span aria-hidden="true" className="text-content-tertiary">
              ·
            </span>
            <a
              href={licenseUrl}
              target="_blank"
              rel="noreferrer"
              className="text-label-sm text-accent-text underline underline-offset-2"
            >
              {ui.mobileMenu.license}
            </a>
          </div>
          <Link
            href={localePath(locale, "/docs/resources/changelog")}
            aria-label={formatMessage(ui.mobileMenu.versionAria, { version })}
            onClick={() => setOpen(false)}
            className="inline-flex min-h-6 w-fit items-center no-underline"
          >
            <Badge tone="neutral" className="font-mono">
              v{version}
            </Badge>
          </Link>
        </div>
      </Dialog.Content>
    </Dialog>
  );
}
