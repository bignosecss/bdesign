import { Text } from "@bignosecss/bdesign-react";
import Link from "next/link";
import { footerNav, githubUrl, licenseUrl } from "@/lib/nav";
import { Wordmark } from "./wordmark";

const linkClasses =
  "inline-flex min-h-6 w-fit items-center rounded-sm text-body-sm text-content-secondary no-underline transition-colors hover:text-content-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/** Shared footer: docs and resource links, project links, license and the dogfood note. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border-default bg-surface-page" data-pagefind-ignore>
      <div className="mx-auto flex w-full max-w-[var(--spacing-page-max-width)] flex-col gap-8 px-5 py-10 sm:flex-row sm:justify-between">
        <div className="flex max-w-xs flex-col gap-3">
          <Wordmark />
          <Text size="body-sm" tone="secondary">
            一套能自我验证的设计系统。DESIGN.md 是唯一事实源，文档站由 bdesign 自己构建。
          </Text>
        </div>
        <nav aria-label="页脚导航" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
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
            <p className="text-label-sm text-content-tertiary">项目</p>
            <ul className="flex flex-col gap-2">
              <li>
                <a href={githubUrl} target="_blank" rel="noreferrer" className={linkClasses}>
                  GitHub
                </a>
              </li>
              <li>
                <a href={licenseUrl} target="_blank" rel="noreferrer" className={linkClasses}>
                  MIT License
                </a>
              </li>
            </ul>
          </div>
        </nav>
      </div>
      <div className="border-t border-border-default">
        <div className="mx-auto flex w-full max-w-[var(--spacing-page-max-width)] flex-wrap items-center justify-between gap-2 px-5 py-4">
          <Text size="body-sm" tone="tertiary">
            built with bdesign
          </Text>
          <Text size="body-sm" tone="tertiary">
            MIT License
          </Text>
        </div>
      </div>
    </footer>
  );
}
