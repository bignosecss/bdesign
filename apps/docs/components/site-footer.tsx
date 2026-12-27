import { githubUrl, licenseUrl } from "@/lib/nav";
import type { Locale } from "@/lib/i18n";
import { getUi } from "@/lib/content/ui";

const linkClasses =
  "inline-flex min-h-6 w-fit items-center rounded-sm text-body-sm text-content-secondary no-underline transition-colors hover:text-content-primary hover:underline motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/** Shared footer: one-line attribution, source link and licence. */
export function SiteFooter({ locale }: { locale: Locale }) {
  const ui = getUi(locale);
  return (
    <footer className="bg-surface-page" data-pagefind-ignore>
      <div className="flex w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 px-5 py-6 text-body-sm text-content-tertiary">
        <span>{ui.footer.builtWith}</span>
        <span aria-hidden="true">·</span>
        <a href={githubUrl} target="_blank" rel="noreferrer" className={linkClasses}>
          {ui.footer.source}
        </a>
        <span aria-hidden="true">·</span>
        <a href={licenseUrl} target="_blank" rel="noreferrer" className={linkClasses}>
          {ui.footer.license}
        </a>
      </div>
    </footer>
  );
}
