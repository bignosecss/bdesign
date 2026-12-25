import type { Metadata } from "next";
import { FoundationsIndexView } from "@/components/pages/foundations-index-view";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/foundations");

export default function Page() {
  return (
    <DocsShell locale="zh-CN" path="/docs/foundations">
      <FoundationsIndexView locale="zh-CN" />
    </DocsShell>
  );
}
