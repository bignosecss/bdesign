import { Text } from "@bignosecss/bdesign-react";
import Link from "next/link";
import { SearchDialog } from "./search-dialog";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border-default bg-surface-page">
      <div className="mx-auto flex h-14 w-full max-w-[var(--layout-page-max-width)] items-center justify-between gap-4 px-5">
        <Link href="/" className="no-underline">
          <Text as="span" size="label-md" className="font-bold">
            bdesign
          </Text>
        </Link>
        <nav aria-label="站点" className="flex items-center gap-2">
          <Link href="/docs/foundations/color" className="no-underline">
            <Text as="span" size="label-md" tone="secondary">
              基础
            </Text>
          </Link>
          <Link href="/docs/components" className="no-underline">
            <Text as="span" size="label-md" tone="secondary">
              组件
            </Text>
          </Link>
          <Link href="/docs/patterns/ai-chat" className="no-underline">
            <Text as="span" size="label-md" tone="secondary">
              模式
            </Text>
          </Link>
          <SearchDialog />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
