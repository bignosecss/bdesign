import type { Metadata } from "next";
import { ComponentsIndexView } from "@/components/pages/components-index-view";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/components");

export default function Page() {
  return (
    <DocsShell locale="zh-CN" path="/docs/components" wide>
      <ComponentsIndexView locale="zh-CN" />
    </DocsShell>
  );
}
