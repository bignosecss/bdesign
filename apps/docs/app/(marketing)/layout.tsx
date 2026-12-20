import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { releaseVersion } from "@/lib/release";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader version={releaseVersion} />
      <main
        id="content"
        tabIndex={-1}
        className="mx-auto w-full max-w-[var(--spacing-page-max-width)] px-5"
      >
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
