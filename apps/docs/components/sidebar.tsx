import { DocsSidebarGroups } from "./docs-sidebar-groups";

export function DocsSidebar() {
  return (
    <aside aria-label="文档导航" className="hidden w-56 shrink-0 lg:block" data-pagefind-ignore>
      <nav
        aria-label="文档"
        className="sticky top-20 flex max-h-[calc(100dvh-6rem)] flex-col gap-6 overflow-y-auto pr-1"
      >
        <DocsSidebarGroups />
      </nav>
    </aside>
  );
}
