"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getRoute } from "@/lib/content/routes";
import { getUi } from "@/lib/content/ui";
import { formatMessage, localePath, stripLocale, type Locale } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/**
 * Header language link: points at the equivalent page in the other locale,
 * falling back to that locale's home when the current path has no mirror.
 * Never redirects automatically.
 */
export function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname() ?? "/";
  const target: Locale = locale === "en" ? "zh-CN" : "en";
  const ui = getUi(locale);
  const { path } = stripLocale(pathname);
  const known = Boolean(getRoute(target, path));
  const href = localePath(target, known ? path : "/");
  const targetName = ui.languageSwitcher[target];
  const label = formatMessage(ui.languageSwitcher.switchTo, { language: targetName });
  return (
    <Link
      href={href}
      hrefLang={target === "zh-CN" ? "zh-CN" : "en"}
      aria-label={label}
      title={label}
      className={`inline-flex h-9 shrink-0 items-center rounded-full px-2.5 text-label-sm text-content-secondary no-underline transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] hover:bg-surface-raised hover:text-content-primary motion-reduce:transition-none ${focusRing}`}
    >
      {targetName}
    </Link>
  );
}
