import type { TocItem } from "@/lib/docs-nav";

/** Right-hand "本页目录" built from the route's section list; empty pages render nothing. */
export function TableOfContents({ items }: { items: TocItem[] }) {
  if (items.length === 0) return null;

  return (
    <aside aria-label="本页目录" className="hidden w-48 shrink-0 xl:block" data-pagefind-ignore>
      <nav
        aria-label="本页目录导航"
        className="sticky top-20 flex max-h-[calc(100dvh-6rem)] flex-col gap-2 overflow-y-auto pr-1"
      >
        <p className="text-label-sm text-content-tertiary">本页目录</p>
        <ul className="flex flex-col gap-1 border-l border-border-default">
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="-ml-px block border-l-2 border-transparent py-1 pl-3 text-body-sm text-content-secondary no-underline transition-colors hover:border-border-strong hover:text-content-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
