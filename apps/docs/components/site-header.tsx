import Link from "next/link";
import { getUi } from "@/lib/content/ui";
import { getRoute } from "@/lib/content/routes";
import { formatMessage, localePath, stripLocale, type Locale } from "@/lib/i18n";
import { ariaCurrentFor, getPrimaryNav, githubUrl, licenseUrl, matchesPath } from "@/lib/nav";
import { MobileMenu } from "./mobile-menu";
import { PrimaryNav, type HeaderNavItem } from "./primary-nav";
import { SearchDialog } from "./search-dialog";
import { ThemeToggle } from "./theme-toggle";
import { Wordmark } from "./wordmark";

const stateTransition =
  "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/** Shared site header for the marketing and docs shells. */
export function SiteHeader({
  version,
  locale,
  path,
}: {
  version: string;
  locale: Locale;
  path: string;
}) {
  const ui = getUi(locale);
  const localizedPath = localePath(locale, path);
  const logical = stripLocale(localizedPath).path;
  const items: HeaderNavItem[] = getPrimaryNav(locale).map((item) => ({
    id: item.id,
    href: localePath(locale, item.href),
    label: item.label,
    active: matchesPath(localizedPath, item),
    ariaCurrent: ariaCurrentFor(localizedPath, item),
  }));
  const target: Locale = locale === "en" ? "zh-CN" : "en";
  const targetName = ui.languageSwitcher[target];
  const switchLabel = formatMessage(ui.languageSwitcher.switchTo, { language: targetName });
  const alternateHref = localePath(target, getRoute(target, logical) ? logical : "/");

  return (
    <header className="bd-header sticky top-0 z-40" data-pagefind-ignore>
      <div className="bd-header__bar flex h-14 w-full items-center gap-1 px-5">
        <Wordmark locale={locale} />
        <Link
          href={localePath(locale, "/docs/resources/changelog")}
          aria-label={formatMessage(ui.header.versionAria, { version })}
          className={`ml-1 hidden items-center rounded-md px-1 py-2 font-mono text-caption text-content-tertiary no-underline hover:text-content-secondary sm:inline-flex ${stateTransition} ${focusRing}`}
        >
          v{version}
        </Link>
        <PrimaryNav ariaLabel={ui.header.navAria} items={items} />
        <div className="ml-auto flex items-center gap-0.5">
          <SearchDialog />
          <Link
            href={alternateHref}
            hrefLang={target === "zh-CN" ? "zh-CN" : "en"}
            aria-label={switchLabel}
            title={switchLabel}
            className={`inline-flex h-9 shrink-0 items-center rounded-full px-2.5 text-label-sm text-content-secondary no-underline transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] hover:bg-surface-raised hover:text-content-primary motion-reduce:transition-none ${focusRing}`}
          >
            {targetName}
          </Link>
          <ThemeToggle />
          <a
            href={githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={ui.header.githubAria}
            className={`hidden size-9 shrink-0 items-center justify-center rounded-full text-content-primary hover:bg-surface-raised lg:inline-flex ${stateTransition} ${focusRing}`}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
              <path
                fill="currentColor"
                d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38l-.01-1.49c-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48l-.01 2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
              />
            </svg>
          </a>
          <MobileMenu
            version={version}
            locale={locale}
            items={items}
            quickStartHref={localePath(locale, "/docs/getting-started")}
            githubUrl={githubUrl}
            licenseUrl={licenseUrl}
          />
        </div>
      </div>
    </header>
  );
}
