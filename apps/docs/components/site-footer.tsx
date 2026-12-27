import { githubProfileUrl, githubUrl } from "@/lib/nav";
import type { Locale } from "@/lib/i18n";
import { getUi } from "@/lib/content/ui";

const linkClasses =
  "rounded-sm text-label-md underline underline-offset-4 transition-colors hover:text-content-primary motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/** Shared footer: a single attribution sentence with author and source links. */
export function SiteFooter({ locale }: { locale: Locale }) {
  const ui = getUi(locale);
  return (
    <footer className="bg-surface-page" data-pagefind-ignore>
      <div className="flex min-h-16 w-full items-center justify-center px-5 py-4 text-body-md text-content-tertiary">
        <p className="w-full text-center text-pretty">
          {ui.footer.beforeAuthor}
          <a href={githubProfileUrl} target="_blank" rel="noreferrer" className={linkClasses}>
            {ui.footer.author}
          </a>
          {ui.footer.between}
          <a href={githubUrl} target="_blank" rel="noreferrer" className={linkClasses}>
            {ui.footer.source}
          </a>
          {ui.footer.afterSource}
        </p>
      </div>
    </footer>
  );
}
