import type { Metadata } from "next";
import { DocsShell } from "@/components/docs-shell";
import { AiPatternHubView } from "@/components/pages/ai-pattern-hub-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/patterns/ai");

export default function Page() {
  return (
    <DocsShell locale="zh-CN" path="/docs/patterns/ai">
      <AiPatternHubView locale="zh-CN" />
    </DocsShell>
  );
}
