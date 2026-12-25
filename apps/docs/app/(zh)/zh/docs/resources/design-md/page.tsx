import type { Metadata } from "next";
import { DesignMdView } from "@/components/pages/resources-views";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/resources/design-md");

export default function Page() {
  return (
    <DocsShell locale="zh-CN" path="/docs/resources/design-md">
      <DesignMdView locale="zh-CN" />
    </DocsShell>
  );
}
