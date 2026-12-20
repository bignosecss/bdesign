import { Badge, Button } from "@bignosecss/bdesign-react";
import Link from "next/link";
import { githubUrl, quickStartHref } from "@/lib/nav";
import { MobileMenu } from "./mobile-menu";
import { PrimaryNav } from "./primary-nav";
import { SearchDialog } from "./search-dialog";
import { ThemeToggle } from "./theme-toggle";
import { Wordmark } from "./wordmark";

/** Shared site header for the marketing and docs shells. */
export function SiteHeader({ version }: { version: string }) {
  return (
    <header
      className="sticky top-0 z-40 border-b border-border-default bg-surface-page"
      data-pagefind-ignore
    >
      <div className="mx-auto flex h-14 w-full max-w-[var(--spacing-page-max-width)] items-center gap-2 px-5">
        <Wordmark />
        <Link
          href="/docs/resources/changelog"
          aria-label={`版本 v${version} 更新日志`}
          className="hidden min-h-6 items-center rounded-full no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring sm:inline-flex"
        >
          <Badge tone="neutral" className="font-mono">
            v{version}
          </Badge>
        </Link>
        <PrimaryNav />
        <div className="ml-auto flex items-center gap-1.5">
          <SearchDialog />
          <ThemeToggle />
          <a
            href={githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub 仓库"
            className="md-state hidden size-10 shrink-0 items-center justify-center rounded-full text-content-primary transition-colors [--overlay-color:var(--content-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:inline-flex"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
              <path
                fill="currentColor"
                d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38l-.01-1.49c-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48l-.01 2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
              />
            </svg>
          </a>
          <Button asChild variant="tonal" size="sm" className="hidden lg:inline-flex">
            <Link href={quickStartHref}>快速开始</Link>
          </Button>
          <MobileMenu version={version} />
        </div>
      </div>
    </header>
  );
}
