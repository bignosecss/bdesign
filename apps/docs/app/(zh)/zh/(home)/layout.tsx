import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { releaseVersion } from "@/lib/release";

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader version={releaseVersion} locale="zh-CN" path="/" />
      <main id="content" tabIndex={-1} className="bd-display-scope w-full px-5">
        {children}
      </main>
      <SiteFooter locale="zh-CN" />
    </>
  );
}
