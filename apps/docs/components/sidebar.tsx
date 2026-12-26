import { getUi } from "@/lib/content/ui";
import type { Locale } from "@/lib/i18n";
import { DocsSidebarGroups, type SidebarGroup } from "./docs-sidebar-groups";

export function DocsSidebar({
  locale,
  groups,
  pathname,
}: {
  locale: Locale;
  groups: SidebarGroup[];
  pathname: string;
}) {
  const ui = getUi(locale);
  return (
    <aside
      aria-label={ui.sidebar.asideAria}
      className="hidden w-60 shrink-0 lg:block"
      data-pagefind-ignore
    >
      <nav
        aria-label={ui.sidebar.navAria}
        data-docs-sidebar-scroll=""
        className="bd-scroll sticky top-20 -mx-1 flex max-h-[calc(100dvh-6rem)] flex-col overflow-y-auto px-1 pb-8"
      >
        <DocsSidebarGroups groups={groups} pathname={pathname} persistScroll />
      </nav>
    </aside>
  );
}
