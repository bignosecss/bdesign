import { DocsSidebar } from "@/components/sidebar";
import { SiteHeader } from "@/components/site-header";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-[var(--layout-page-max-width)] gap-8 px-5 py-6">
        <DocsSidebar />
        <main id="content" className="min-w-0 flex-1 pb-16">
          {children}
        </main>
      </div>
    </>
  );
}
