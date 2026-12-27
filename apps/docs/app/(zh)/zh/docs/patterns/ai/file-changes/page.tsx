import type { Metadata } from "next";
import { DocsShell } from "@/components/docs-shell";
import { AiPatternView } from "@/components/pages/ai-pattern-view";
import { metadataForPage } from "@/lib/seo";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/patterns/ai/file-changes");

export default function Page() {
  return (
    <DocsShell locale="zh-CN" path="/docs/patterns/ai/file-changes">
      <AiPatternView locale="zh-CN" slug="file-changes" />
    </DocsShell>
  );
}
