import { SiteHeader } from "@/components/site-header";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="content" className="mx-auto w-full max-w-[var(--layout-page-max-width)] px-5 py-6">
        {children}
      </main>
    </>
  );
}
