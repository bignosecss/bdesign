import type { Metadata } from "next";
import { ChangelogView } from "@/components/pages/resources-views";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/resources/changelog");

export default function Page() {
  return (
    <DocsShell locale="zh-CN" path="/docs/resources/changelog">
      <ChangelogView locale="zh-CN" />
    </DocsShell>
  );
}
