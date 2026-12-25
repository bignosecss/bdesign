import Link from "next/link";
import { getFooterNav, githubUrl, licenseUrl } from "@/lib/nav";
import type { Locale } from "@/lib/i18n";
import { getUi } from "@/lib/content/ui";
import { Wordmark } from "./wordmark";

const linkClasses =
  "inline-flex min-h-6 w-fit items-center rounded-sm text-body-sm text-content-secondary no-underline transition-colors hover:text-content-primary hover:underline motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/** Shared footer: localized docs and resource links, project links and the dogfood note. */
export function SiteFooter({ locale }: { locale: Locale }) {
  const ui = getUi(locale);
  const footerNav = getFooterNav(locale);
  return (
    <footer className="bg-surface-page" data-pagefind-ignore>
      <div className="flex w-full flex-col gap-8 px-5 pt-8 pb-4 sm:flex-row sm:justify-between">
        <div className="flex max-w-xs flex-col gap-3">
          <Wordmark locale={locale} />
          <p className="text-body-sm text-content-secondary">{ui.footer.tagline}</p>
        </div>
        <nav aria-label={ui.footer.navAria} className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {footerNav.map((group) => (
            <div key={group.title} className="flex flex-col gap-3">
              <p className="text-label-sm text-content-tertiary">{group.title}</p>
              <ul className="flex flex-col gap-2">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={linkClasses}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="flex flex-col gap-3">
            <p className="text-label-sm text-content-tertiary">{ui.footer.project}</p>
            <ul className="flex flex-col gap-2">
              <li>
                <a href={githubUrl} target="_blank" rel="noreferrer" className={linkClasses}>
                  {ui.footer.github}
                </a>
              </li>
              <li>
                <a href={licenseUrl} target="_blank" rel="noreferrer" className={linkClasses}>
                  {ui.footer.license}
                </a>
              </li>
            </ul>
          </div>
        </nav>
      </div>
      <div className="flex w-full flex-wrap items-center justify-between gap-2 px-5 py-4">
        <p className="text-body-sm text-content-tertiary">{ui.footer.builtWith}</p>
        <p className="text-body-sm text-content-tertiary">{ui.footer.licenseShort}</p>
      </div>
    </footer>
  );
}
