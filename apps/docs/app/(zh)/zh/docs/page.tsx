import type { Metadata } from "next";
import { DocsIntroView } from "@/components/pages/docs-intro-view";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs");

export default function Page() {
  return (
    <DocsShell locale="zh-CN" path="/docs">
      <DocsIntroView locale="zh-CN" />
    </DocsShell>
  );
}
